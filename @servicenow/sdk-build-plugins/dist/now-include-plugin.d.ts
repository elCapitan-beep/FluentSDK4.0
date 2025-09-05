import { type ts, CallExpressionShape, Plugin, type ProjectFile, type Source, StringShape } from '@servicenow/sdk-build-core';
export declare class NowIncludeShape extends CallExpressionShape {
    private readonly includedFile;
    constructor({ source, path, includedFile }: {
        source: Source;
        path: string;
        includedFile: ProjectFile;
    });
    getPath(): string;
    getAbsolutePath(): string;
    getRelativePathFrom(node: ts.Node): string;
    getIncludedFile(): ProjectFile;
    getValue(): string;
    toString(): StringShape;
}
export declare const NowIncludePlugin: Plugin;
