import { type Action, Record } from './plugins';
import type { XMLBuilder } from 'xmlbuilder2/lib/interfaces';
export declare function unloadBuilder({ scope, scopeId }: {
    scope: string;
    scopeId: string;
}): {
    xml: XMLBuilder;
    end: () => string;
    record: (record: Record) => {
        field(columnName: string, value: unknown, attributes?: globalThis.Record<string, string>): XMLBuilder;
        addSysScope(scope: string, scopeId: string): XMLBuilder;
    };
    createXML: (tableName: string, id: string | number, action?: Action) => {
        field(columnName: string, value: unknown, attributes?: globalThis.Record<string, string>): XMLBuilder;
        addSysScope(scope: string, scopeId: string): XMLBuilder;
    };
};
export declare function recordXml(xml: XMLBuilder, tableName: string, id: string | number, options?: {
    attr?: globalThis.Record<string, string>;
    excludeScopeElement?: boolean;
}): {
    field(columnName: string, value: unknown, attributes?: globalThis.Record<string, string>): XMLBuilder;
    addSysScope(scope: string, scopeId: string): XMLBuilder;
};
