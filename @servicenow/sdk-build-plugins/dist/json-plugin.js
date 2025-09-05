"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JsonPlugin = exports.JsonFileShape = exports.JsonStringifyShape = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
class JsonStringifyShape extends sdk_build_core_1.CallExpressionShape {
    constructor({ source, json }) {
        super({ source, callee: 'JSON.stringify', args: [json] });
    }
    getJson() {
        return this.getArgument(0).asObject();
    }
    getValue() {
        return JSON.stringify(this.getJson().getValue());
    }
}
exports.JsonStringifyShape = JsonStringifyShape;
class JsonFileShape extends sdk_build_core_1.SourceFileShape {
    json;
    constructor(file, json) {
        super({ file: file.getSource() });
        this.json = json;
    }
    getJson() {
        return this.json;
    }
}
exports.JsonFileShape = JsonFileShape;
exports.JsonPlugin = sdk_build_core_1.Plugin.create({
    name: 'JsonPlugin',
    shapes: [
        {
            shape: sdk_build_core_1.SourceFileShape,
            fileTypes: ['json'],
            toSubclass(file) {
                const rawContent = file.getContent().trim();
                const jsonContent = rawContent || '{}';
                let json;
                try {
                    json = sdk_build_core_1.Shape.from(file.getSource().getFirstDescendantByKind(sdk_build_core_1.ts.SyntaxKind.ObjectLiteralExpression) ?? file, sdk_build_core_1.JSON5.parse(jsonContent)).asObject('Expected JSON file content to be a JSON object');
                }
                catch (e) {
                    throw new Error(`Failed to parse JSON content from file (${file.getPath()})`, { cause: e });
                }
                return {
                    success: true,
                    value: new JsonFileShape(file, json),
                };
            },
        },
        {
            shape: sdk_build_core_1.CallExpressionShape,
            fileTypes: ['fluent'],
            toSubclass(callExpression, { diagnostics }) {
                if (callExpression.getCallee() !== 'JSON.stringify') {
                    return { success: false };
                }
                if (callExpression.getArguments().length > 1) {
                    diagnostics.error(callExpression.getArgument(1), 'Additional arguments to JSON.stringify are not supported');
                    return { success: false };
                }
                const arg = callExpression.getArgument(0);
                if (!arg.isObject() && !arg.is(JsonFileShape)) {
                    diagnostics.error(arg, 'Argument to JSON.stringify must be an object or an import from a JSON file');
                    return { success: false };
                }
                return {
                    success: true,
                    value: new JsonStringifyShape({
                        source: callExpression,
                        json: arg.if(JsonFileShape)?.getJson() ?? arg,
                    }),
                };
            },
        },
        {
            shape: sdk_build_core_1.StringShape,
            async commit(shape, target, { logger, transform, commit }) {
                const result = await transform.toShape(target);
                if (!result.success) {
                    return { success: false };
                }
                const { value: targetShape } = result;
                if (targetShape.is(JsonStringifyShape)) {
                    await commit(shape, targetShape.getJson().getOriginalNode());
                    return { success: true };
                }
                if (!targetShape.isObject() && !targetShape.is(JsonFileShape)) {
                    return { success: false };
                }
                let json;
                try {
                    json = sdk_build_core_1.Shape.from(shape, sdk_build_core_1.JSON5.parse(shape.getValue())).asObject();
                }
                catch (e) {
                    logger.info('Incoming string value could not be parsed as JSON and will overwrite the node');
                    return { success: false };
                }
                await commit(json, (targetShape.if(JsonFileShape)?.getJson() ?? targetShape).getOriginalNode());
                return { success: true };
            },
        },
    ],
});
//# sourceMappingURL=json-plugin.js.map