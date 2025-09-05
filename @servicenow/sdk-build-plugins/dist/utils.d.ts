import { ts, type Shape, type ObjectShape, type Diagnostics } from '@servicenow/sdk-build-core';
export declare function toReference(shape: Shape): string | import("@servicenow/sdk-build-core").RecordId;
/**
 * Reverses an object, swapping keys and values. **reverseObject** should only be used
 * where the key/values are all known ahead of time and the values are unique.
 * @example
 * reverseObject({ a: 'foo', b: 'bar' }) // { foo: 'a', bar: 'b' }
 */
export declare function reverseObject<K extends string, V extends string>(obj: Record<K, V>): Record<V, K>;
export declare function noThrow<T>(action: () => T): T | Error;
/**
 * Regex taken from: https://github.com/oozcitak/xmlbuilder-js/blob/b20136cd1591d0f17ab2f184053c7150150428b2/src/XMLStringifier.coffee#L119C15-L119C127
 */
export declare const INVALID_XML_CHARACTERS: RegExp;
export declare function applyPathMappings(path: string, mappings: Record<string, string>): string;
export declare function getCallExpressionName(node: ts.CallExpression): string;
export declare function generateDeprecatedDiagnostics(object: ObjectShape, diagnostics: Diagnostics): void;
