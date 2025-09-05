import { Plugin, Shape, StringShape, type Source } from '@servicenow/sdk-build-core';
type GlueCodeMeta = {
    name: string;
    path: string;
    isDefault: boolean;
};
export declare class ModuleFunctionShape extends Shape {
    private readonly meta;
    constructor(source: Source, meta: GlueCodeMeta);
    toString(callExpressionProvider?: (functionName: string) => string, defaultParams?: string[]): StringShape;
    equals(other: Shape): boolean;
}
export declare const ServerModulePlugin: Plugin;
export {};
