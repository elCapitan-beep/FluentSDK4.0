import { type Action, Record, RecordId, ResolvableShape, Shape, StringShape } from './plugins'
import { create } from 'xmlbuilder2'
import type { XMLBuilder } from 'xmlbuilder2/lib/interfaces'

export function unloadBuilder({ scope, scopeId }: { scope: string; scopeId: string }) {
    const xml = create({ version: '1.0' }).ele('record_update')
    const end = () => xml.end({ prettyPrint: true })

    // Root Builder
    return {
        xml,
        end,
        record: (record: Record) => {
            const rec = recordXml(xml, record.getTable(), record.getId().getValue(), {
                attr: { action: record.getAction() },
            })
            rec.field('sys_scope', scopeId, { display_value: scope })
            // TODO: Add sys_update_name here too
            return rec
        },
        createXML: (tableName: string, id: string | number, action: Action = 'INSERT_OR_UPDATE') => {
            const rec = recordXml(xml, tableName, id, { attr: { action } })
            rec.addSysScope(scope, scopeId)
            return rec
        },
    }
}

export function recordXml(
    xml: XMLBuilder,
    tableName: string,
    id: string | number,
    options: {
        attr?: globalThis.Record<string, string>
        excludeScopeElement?: boolean
    } = {}
) {
    const recordXml = xml.ele(tableName, options.attr || { action: 'INSERT_OR_UPDATE' })
    recordXml.ele('sys_id', undefined).txt(`${id}`)

    // Record Builder
    return {
        field(columnName: string, value: unknown, attributes: globalThis.Record<string, string> = {}) {
            if (value instanceof ResolvableShape) {
                value = value.resolve()
            }

            if (value instanceof Record) {
                value = value.getId()
            }

            if (value instanceof RecordId) {
                attributes = { ...attributes, ...serializeKeys(value) }
            }

            const { stringValue, contentType } =
                value instanceof Shape
                    ? value.toString().pipe((s) => ({ stringValue: s.getValue(), contentType: s.getContentType() }))
                    : { stringValue: `${value ?? ''}`, contentType: 'plain' }

            /*
                &nbsp is not a predefined entity for XML, to overcome that the platform uses &amp;nbsp; in XMLs.
                When we transform XML that contains &amp;nbsp; that translates to `&nbsp;`.
                But when fluent generates the XML from source it creates XML with &nbsp; which makes the XML invalid since `nbsp` is not defined.

                So we are replacing &nbsp; with &amp;nbsp; to ensure the XML is valid.
            */
            const sanitizedValue = stringValue.replaceAll('&nbsp;', '&amp;nbsp;')

            const element = recordXml.ele(columnName, attributes)
            return contentType === 'plain'
                ? element.txt(sanitizedValue)
                : element.dat(StringShape.escapeCdataTags(sanitizedValue))
        },
        addSysScope(scope: string, scopeId: string) {
            return recordXml.ele('sys_scope', { display_value: scope }).txt(scopeId)
        },
    }
}

function serializeKeys(id: RecordId): globalThis.Record<string, string> | undefined {
    const keys = id.getKeys()
    return keys
        ? Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, v instanceof RecordId ? v.getValue() : v]))
        : undefined
}
