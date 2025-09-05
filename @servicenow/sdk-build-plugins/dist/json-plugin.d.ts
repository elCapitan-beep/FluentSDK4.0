import { CallExpressionShape, type ObjectShape, Plugin, type Source, SourceFileShape } from '@servicenow/sdk-build-core';
export declare class JsonStringifyShape extends CallExpressionShape {
    constructor({ source, json }: {
        source: Source;
        json: NonNullable<object> | ObjectShape;
    });
    getJson(): ObjectShape;
    getValue(): string;
}
export declare class JsonFileShape extends SourceFileShape {
    private readonly json;
    constructor(file: SourceFileShape, json: ObjectShape);
    getJson(): ObjectShape;
}
export declare const JsonPlugin: Plugin;
