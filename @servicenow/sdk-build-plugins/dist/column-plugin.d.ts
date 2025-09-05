import { CallExpressionShape, Plugin, type Record } from '@servicenow/sdk-build-core';
export declare const ColumnPlugin: Plugin;
export declare function columnToCallExpression(column: Record, related: {
    choices: Record[];
    documentation: Record[];
}): CallExpressionShape;
export declare function generatePlural(label: string): string | undefined;
export declare function isDefaultDocumentation(columnName: string, documentation: Record[]): boolean;
