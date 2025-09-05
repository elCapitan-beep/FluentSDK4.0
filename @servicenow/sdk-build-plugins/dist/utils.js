"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INVALID_XML_CHARACTERS = void 0;
exports.toReference = toReference;
exports.reverseObject = reverseObject;
exports.noThrow = noThrow;
exports.applyPathMappings = applyPathMappings;
exports.getCallExpressionName = getCallExpressionName;
exports.generateDeprecatedDiagnostics = generateDeprecatedDiagnostics;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
function toReference(shape) {
    return shape.ifRecord()?.getId() ?? shape.ifString()?.getValue() ?? '';
}
/**
 * Reverses an object, swapping keys and values. **reverseObject** should only be used
 * where the key/values are all known ahead of time and the values are unique.
 * @example
 * reverseObject({ a: 'foo', b: 'bar' }) // { foo: 'a', bar: 'b' }
 */
function reverseObject(obj) {
    const reversed = {};
    for (const key in obj) {
        const value = obj[key];
        if (typeof value === 'string') {
            reversed[value] = key;
        }
    }
    return reversed;
}
function noThrow(action) {
    try {
        return action();
    }
    catch (error) {
        return error;
    }
}
/**
 * Regex taken from: https://github.com/oozcitak/xmlbuilder-js/blob/b20136cd1591d0f17ab2f184053c7150150428b2/src/XMLStringifier.coffee#L119C15-L119C127
 */
exports.INVALID_XML_CHARACTERS = 
// biome-ignore lint/suspicious/noControlCharactersInRegex: This is intentional
/[\0-\x08\x0B\f\x0E-\x1F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/g;
function applyPathMappings(path, mappings) {
    if (!mappings) {
        return path;
    }
    // TODO: Naive implementation for now that just supports simple patterns. We can explore supporting more complex patterns later.
    for (const [source, target] of Object.entries(mappings)) {
        const match = path.match(`${source.replace(/\./, '\\.').replace(/\*+/, '(.*)')}$`)?.[1];
        if (match !== undefined) {
            return target.replace(/\*+/, match);
        }
    }
    return path;
}
function getCallExpressionName(node) {
    const expression = node.getExpression();
    if (sdk_build_core_1.ts.Node.isIdentifier(expression) || sdk_build_core_1.ts.Node.isPropertyAccessExpression(expression)) {
        return expression.getText();
    }
    throw `CallExpression does not have a name: ${expression.getText()}`;
}
function generateDeprecatedDiagnostics(object, diagnostics) {
    Object.keys(object.getAliasedKeys()).forEach((key) => {
        const alias = object.findAliasUsed(key);
        if (alias) {
            diagnostics.hint(object.get(key), `The property '${alias}' is deprecated, use '${key}' instead.`);
        }
    });
}
//# sourceMappingURL=utils.js.map