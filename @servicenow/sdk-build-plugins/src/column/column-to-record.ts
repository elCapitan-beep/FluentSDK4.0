import {
    ArrayShape,
    type CallExpressionShape,
    type Diagnostics,
    type Factory,
    StringShape,
} from '@servicenow/sdk-build-core'
import { generateDeprecatedDiagnostics } from '../utils'
import { generatePlural } from '../column-plugin'

export function getDocumentationRecords(
    callExpression: CallExpressionShape,
    aliasedKeys: globalThis.Record<string, string[]>,
    factory: Factory,
    diagnostics: Diagnostics,
    generateDefaultDoc: boolean = false
) {
    const column = callExpression.getArgument(0).asObject()
    const documentation = column.get('label')
    const columnName = column.get('name')
    if (!documentation.if([ArrayShape, StringShape])) {
        return [
            factory.createRecord({
                source: callExpression,
                table: 'sys_documentation',
                properties: column.transform(({ $ }) => ({
                    name: $.from('table'),
                    element: $.val(columnName),
                    language: $.def('en'),
                    label: $.val(documentation.ifDefined() ?? columnName),
                    plural: $.val(
                        generatePlural(
                            documentation.ifDefined()?.asString().getValue() ?? columnName.asString().getValue()
                        )
                    ),
                })),
            }),
        ]
    }

    if (documentation.ifArray()) {
        return (
            documentation
                .asArray()
                .getElements()
                .map((documentation) => {
                    const docObject = documentation.asObject().withAliasedKeys(aliasedKeys)
                    generateDeprecatedDiagnostics(docObject, diagnostics)
                    return factory.createRecord({
                        source: callExpression,
                        table: 'sys_documentation',
                        properties: docObject.transform(({ $ }) => ({
                            name: $.val(column.get('table')),
                            element: $.val(column.get('name')),
                            language: $,
                            hint: $,
                            help: $,
                            label: $,
                            plural: $,
                            url: $,
                            url_target: $.from('urlTarget'),
                        })),
                    })
                }) ?? []
        )
    }

    if (!generateDefaultDoc) {
        return []
    }

    return [
        factory.createRecord({
            source: callExpression,
            table: 'sys_documentation',
            properties: column.transform(({ $ }) => ({
                name: $.from('table'),
                element: $.val(columnName),
                language: $.def('en'),
                label: $.val(documentation.ifDefined() ?? columnName),
                plural: $.val(
                    generatePlural(documentation.ifDefined()?.asString().getValue() ?? columnName.asString().getValue())
                ),
            })),
        }),
    ]
}

export function getChoiceRecords(
    callExpression: CallExpressionShape,
    aliasedKeys: globalThis.Record<string, string[]>,
    factory: Factory,
    diagnostics: Diagnostics
) {
    const column = callExpression.getArgument(0).asObject()
    const choiceArg = column.has('choices') ? column.get('choices').asObject().withAliasedKeys(aliasedKeys) : undefined
    if (!choiceArg) {
        return []
    }

    return Object.keys(choiceArg.getValue()).map((choiceValue) => {
        // TODO Should have proper type here
        const choice = choiceArg.get(choiceValue)
        if (choice.isObject()) {
            generateDeprecatedDiagnostics(choice.withAliasedKeys(aliasedKeys), diagnostics)
        }
        return factory.createRecord({
            source: callExpression,
            table: 'sys_choice',
            properties: choice.isString()
                ? {
                      name: column.get('table').asString().getValue(),
                      element: column.get('name').asString().getValue(),
                      label: choice,
                      value: choiceValue,
                  }
                : choice.asObject().transform(({ $ }) => ({
                      name: $.val(column.get('table')),
                      element: $.val(column.get('name')),
                      label: $,
                      value: $.val(choiceValue),
                      sequence: $,
                      dependent_value: $.from('dependentValue'),
                      hint: $,
                      inactive: $.toBoolean().def(false),
                      inactive_on_update: $.from('inactiveOnUpdate').toBoolean().def(false),
                      language: $.def('en'),
                  })),
        })
    })
}
