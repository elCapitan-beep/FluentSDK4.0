"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unloadBuilder = unloadBuilder;
exports.recordXml = recordXml;
const plugins_1 = require("./plugins");
const xmlbuilder2_1 = require("xmlbuilder2");
function unloadBuilder({ scope, scopeId }) {
    const xml = (0, xmlbuilder2_1.create)({ version: '1.0' }).ele('record_update');
    const end = () => xml.end({ prettyPrint: true });
    // Root Builder
    return {
        xml,
        end,
        record: (record) => {
            const rec = recordXml(xml, record.getTable(), record.getId().getValue(), {
                attr: { action: record.getAction() },
            });
            rec.field('sys_scope', scopeId, { display_value: scope });
            // TODO: Add sys_update_name here too
            return rec;
        },
        createXML: (tableName, id, action = 'INSERT_OR_UPDATE') => {
            const rec = recordXml(xml, tableName, id, { attr: { action } });
            rec.addSysScope(scope, scopeId);
            return rec;
        },
    };
}
function recordXml(xml, tableName, id, options = {}) {
    const recordXml = xml.ele(tableName, options.attr || { action: 'INSERT_OR_UPDATE' });
    recordXml.ele('sys_id', undefined).txt(`${id}`);
    // Record Builder
    return {
        field(columnName, value, attributes = {}) {
            if (value instanceof plugins_1.ResolvableShape) {
                value = value.resolve();
            }
            if (value instanceof plugins_1.Record) {
                value = value.getId();
            }
            if (value instanceof plugins_1.RecordId) {
                attributes = { ...attributes, ...serializeKeys(value) };
            }
            const { stringValue, contentType } = value instanceof plugins_1.Shape
                ? value.toString().pipe((s) => ({ stringValue: s.getValue(), contentType: s.getContentType() }))
                : { stringValue: `${value ?? ''}`, contentType: 'plain' };
            /*
                &nbsp is not a predefined entity for XML, to overcome that the platform uses &amp;nbsp; in XMLs.
                When we transform XML that contains &amp;nbsp; that translates to `&nbsp;`.
                But when fluent generates the XML from source it creates XML with &nbsp; which makes the XML invalid since `nbsp` is not defined.

                So we are replacing &nbsp; with &amp;nbsp; to ensure the XML is valid.
            */
            const sanitizedValue = stringValue.replaceAll('&nbsp;', '&amp;nbsp;');
            const element = recordXml.ele(columnName, attributes);
            return contentType === 'plain'
                ? element.txt(sanitizedValue)
                : element.dat(plugins_1.StringShape.escapeCdataTags(sanitizedValue));
        },
        addSysScope(scope, scopeId) {
            return recordXml.ele('sys_scope', { display_value: scope }).txt(scopeId);
        },
    };
}
function serializeKeys(id) {
    const keys = id.getKeys();
    return keys
        ? Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, v instanceof plugins_1.RecordId ? v.getValue() : v]))
        : undefined;
}
//# sourceMappingURL=xml.js.map