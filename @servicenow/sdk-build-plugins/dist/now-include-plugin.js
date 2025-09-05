"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NowIncludePlugin = exports.NowIncludeShape = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const call_expression_plugin_1 = require("./call-expression-plugin");
class NowIncludeShape extends sdk_build_core_1.CallExpressionShape {
    includedFile;
    constructor({ source, path, includedFile }) {
        super({ source, callee: 'Now.include', args: [path] });
        this.includedFile = includedFile;
    }
    getPath() {
        return this.getArgument(0).asString().getValue();
    }
    getAbsolutePath() {
        return this.getIncludedFile().getPath();
    }
    getRelativePathFrom(node) {
        return sdk_build_core_1.path.relative(sdk_build_core_1.path.dirname(node.getSourceFile().getFilePath()), this.getAbsolutePath());
    }
    getIncludedFile() {
        return this.includedFile;
    }
    getValue() {
        return this.getIncludedFile().getContent();
    }
    toString() {
        return sdk_build_core_1.Shape.from(this, this.getValue()).asString().withContentType('cdata');
    }
}
exports.NowIncludeShape = NowIncludeShape;
exports.NowIncludePlugin = sdk_build_core_1.Plugin.create({
    name: 'NowIncludePlugin',
    shapes: [
        {
            shape: sdk_build_core_1.CallExpressionShape,
            fileTypes: ['fluent'],
            toSubclass(callExpression, { diagnostics, project }) {
                if (callExpression.getCallee() !== 'Now.include') {
                    return { success: false };
                }
                const arg = callExpression.getArgument(0);
                if (!arg.isString()) {
                    diagnostics.error(arg, 'Now.include() must have a string argument');
                    return { success: false };
                }
                const path = arg.getValue();
                if (!/^\.\.?\/.*$/.test(path.trim()) && path.includes('/')) {
                    diagnostics.error(arg, 'Now.include() argument must be a relative path');
                    return { success: false };
                }
                const absolutePath = sdk_build_core_1.path.resolve(sdk_build_core_1.path.dirname(callExpression.getOriginalFilePath()), path);
                if (!project.isInRootDir(absolutePath)) {
                    diagnostics.error(arg, `Included file path is not within project: ${absolutePath}`);
                    return { success: false };
                }
                let includedFile;
                try {
                    includedFile = project.addFile(absolutePath, {
                        resolveDependencies: false,
                        excludeFromCompiler: true,
                    });
                }
                catch (e) {
                    diagnostics.error(arg, `Failed to include file. Reason: ${e instanceof Error ? e.message : e}`);
                    return { success: false };
                }
                return {
                    success: true,
                    value: new NowIncludeShape({ source: callExpression, path, includedFile }),
                };
            },
        },
        {
            shape: NowIncludeShape,
            async commit(shape, target, { transform, commit }) {
                const targetResult = await transform.toShape(target);
                if (!targetResult.success) {
                    return { success: false };
                }
                const { value: targetShape } = targetResult;
                if (targetShape.is(NowIncludeShape)) {
                    if (targetShape.getAbsolutePath() === shape.getAbsolutePath()) {
                        // It's already a Now.include() call pointing to the same file, so nothing to do
                        return { success: true };
                    }
                }
                else {
                    if (targetShape.equals(shape.getIncludedFile().getContent())) {
                        // It's not a Now.include() call, but it's equivalent to the content, so leave it (probably an inline string literal)
                        return { success: true };
                    }
                }
                await commit(shape, target, call_expression_plugin_1.CallExpressionPlugin);
                return { success: true };
            },
        },
        {
            shape: sdk_build_core_1.StringShape,
            async commit(shape, target, { transform }) {
                const targetResult = await transform.toShape(target);
                if (!targetResult.success) {
                    return { success: false };
                }
                const targetShape = targetResult.value.ifIdentifier()?.resolve() ?? targetResult.value;
                if (!targetShape.is(NowIncludeShape)) {
                    return { success: false };
                }
                const file = targetShape.getIncludedFile();
                if (!shape.equals(file.getContent())) {
                    file.setContent(shape.getValue());
                }
                return { success: true };
            },
        },
    ],
});
//# sourceMappingURL=now-include-plugin.js.map