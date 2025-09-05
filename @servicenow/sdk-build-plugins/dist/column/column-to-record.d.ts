import { type CallExpressionShape, type Diagnostics, type Factory } from '@servicenow/sdk-build-core';
export declare function getDocumentationRecords(callExpression: CallExpressionShape, aliasedKeys: globalThis.Record<string, string[]>, factory: Factory, diagnostics: Diagnostics, generateDefaultDoc?: boolean): import("@servicenow/sdk-build-core").Record[];
export declare function getChoiceRecords(callExpression: CallExpressionShape, aliasedKeys: globalThis.Record<string, string[]>, factory: Factory, diagnostics: Diagnostics): import("@servicenow/sdk-build-core").Record[];
