import {
    CallExpressionShape,
    Plugin,
    IdentifierShape,
    Record,
    StringShape,
    type ObjectShape,
    type Diagnostics,
} from '@servicenow/sdk-build-core'
import { create } from 'xmlbuilder2'
import { generateDeprecatedDiagnostics } from './utils'

const DEFAULT_VIEW = 'Default view'
const listElementAliases = {
    averageValue: ['average_value'],
    maxValue: ['max_value'],
    minValue: ['min_value'],
}

function generateListColumnProps(column: ObjectShape, index: number, diagnostics: Diagnostics) {
    const props = column
        .withAliasedKeys(listElementAliases)
        .transform(({ $ }) => ({
            element: $.from('element'),
            position: $.from('position').map((p) => (p.ifUndefined() ? index : p)),
            max_value: $.from('maxValue'),
            min_value: $.from('minValue'),
            average_value: $.from('averageValue'),
            sum: $,
        }))
        .properties()
    generateDeprecatedDiagnostics(column, diagnostics)
    return props
}

export const ListPlugin = Plugin.create({
    name: 'ListPlugin',
    records: {
        sys_ui_list: {
            coalesce: ['name', 'view', 'sys_domain', 'element', 'relationship', 'parent'],
            relationships: {
                sys_ui_list_element: {
                    via: 'list_id',
                    descendant: true,
                },
                sys_ui_view: {
                    via: 'view',
                    inverse: true,
                },
            },
            toShape(record, { descendants }) {
                return {
                    success: true,
                    value: new CallExpressionShape({
                        source: record,
                        callee: 'List',
                        args: [
                            record.transform(({ $ }) => ({
                                table: $.from('name').map((n) => n.ifString()?.getValue() ?? ''),
                                view: $.map((v) =>
                                    v.equals(DEFAULT_VIEW)
                                        ? new IdentifierShape({ source: record, name: 'default_view' })
                                        : (v.ifString() ?? v.toRecordId())
                                ),
                                parent: $.def(''),
                                relationship: $.def(''),
                                columns: $.val(
                                    descendants
                                        .query('sys_ui_list_element')
                                        .sort(
                                            (a, b) =>
                                                a.get('position').toNumber().getValue() -
                                                b.get('position').toNumber().getValue()
                                        )
                                        .map((element) => {
                                            const averageValue = element.get('average_value').equals('true')
                                            const maxValue = element.get('max_value').equals('true')
                                            const minValue = element.get('min_value').equals('true')
                                            const sum = element.get('sum').equals('true')

                                            if (!averageValue && !minValue && !maxValue && !sum) {
                                                // Element can be represented as a simple string because it does not have any special configuration
                                                return element.get('element')
                                            } else {
                                                // Element has special configuration, so we need to return an object
                                                return element
                                                    .transform(({ $ }) => ({
                                                        element: $.from('element'),
                                                        averageValue: $.val(averageValue || undefined),
                                                        maxValue: $.val(maxValue || undefined),
                                                        minValue: $.val(minValue || undefined),
                                                        sum: $.val(sum || undefined),
                                                    }))
                                                    .withAliasedKeys(listElementAliases)
                                            }
                                        })
                                ),
                            })),
                        ],
                    }),
                }
            },
            toFile(list, { config, descendants }) {
                if (!list.has('name')) {
                    // Probably generated from a deleted key
                    return { success: false }
                }

                const listName = list.get('name').asString().getValue()
                const xml = create().ele('record_update')
                const root = xml.ele('sys_ui_list', { table: listName })

                descendants.query('sys_ui_list_element').forEach((element) => {
                    const child = root.ele('sys_ui_list_element', { action: 'INSERT_OR_UPDATE' })
                    child.ele('sys_id').txt(element.getId().getValue())
                    child
                        .ele('list_id', { display_value: listName, ...list.getId().resolveKeys() })
                        .txt(list.getId().getValue())

                    for (const prop of ['element', 'position', 'min_value', 'max_value', 'average_value', 'sum']) {
                        element
                            .get(prop)
                            .ifDefined()
                            ?.toString()
                            .pipe((p) => child.ele(prop).txt(p.getValue()))
                    }
                })

                const child = root.ele('sys_ui_list', { action: 'INSERT_OR_UPDATE' })
                child.ele('sys_id').txt(list.getId().getValue())
                child.ele('sys_scope', { display_value: config.scope }).txt(config.scopeId)

                const view = list.get('view').toRecordId()
                child.ele('view', view.resolveKeys()).txt(view.getValue())

                const name = list.get('name')
                if (name.isDefined()) {
                    child.ele('name').txt(name.asString().getValue())
                }

                const parent = list.get('parent')
                if (parent.isDefined()) {
                    child.ele('parent').txt(parent.asString().getValue())
                }

                const relationship = list.get('relationship')
                if (relationship.isDefined()) {
                    child
                        .ele('relationship', relationship.ifRecord()?.getId().resolveKeys())
                        .txt(relationship.ifString()?.getValue() ?? relationship.asRecord().getId().getValue())
                }

                return {
                    success: true,
                    value: {
                        name: `sys_ui_list_${list.getId().getValue()}.xml`,
                        category: list.getInstallCategory(),
                        content: xml.end({ prettyPrint: true }),
                    },
                }
            },
        },
        sys_ui_list_element: {
            coalesce: ['list_id', 'element'],
        },
    },
    shapes: [
        {
            shape: CallExpressionShape,
            fileTypes: ['fluent'],
            async toRecord(callExpression, { factory, diagnostics }) {
                if (callExpression.getCallee() !== 'List') {
                    return { success: false }
                }

                const arg = callExpression.getArgument(0).asObject()
                const columns = arg.get('columns').ifArray()?.getElements() ?? []
                const list = factory.createRecord({
                    source: callExpression,
                    table: 'sys_ui_list',
                    explicitId: arg.get('$id'),
                    properties: arg.transform(({ $ }) => ({
                        name: $.from('table'),
                        view: $.map((v) =>
                            v.ifString()
                                ? factory.createReference({
                                      source: v,
                                      table: 'sys_ui_view',
                                      keys: {
                                          name: v,
                                      },
                                  })
                                : v
                        ),
                        parent: $,
                        relationship: $.map((v) => v.if([Record, StringShape])),
                        sys_domain: $.val('global'), // TODO: Domain support?
                    })),
                })

                return {
                    success: true,
                    value: list.with(
                        ...columns.map((column, index) =>
                            factory.createRecord({
                                source: callExpression,
                                table: 'sys_ui_list_element',
                                properties: {
                                    list_id: list,
                                    position: index,
                                    ...(column.isString()
                                        ? { element: column }
                                        : generateListColumnProps(column.asObject(), index, diagnostics)),
                                },
                            })
                        )
                    ),
                }
            },
        },
    ],
})
