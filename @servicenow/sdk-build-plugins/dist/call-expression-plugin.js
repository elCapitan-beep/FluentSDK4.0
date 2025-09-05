"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CallExpressionPlugin = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const db_1 = require("@servicenow/sdk-core/runtime/db");
const utils_1 = require("./utils");
exports.CallExpressionPlugin = sdk_build_core_1.Plugin.create({
    name: 'CallExpressionPlugin',
    nodes: [
        {
            node: 'CallExpression',
            fileTypes: ['fluent'],
            entryPoint: true,
            async toShape(node, { transform }) {
                const args = [];
                for (const arg of node.getArguments()) {
                    const result = await transform.toShape(arg);
                    if (!result.success) {
                        return { success: false };
                    }
                    args.push(result.value);
                }
                return {
                    success: true,
                    value: new sdk_build_core_1.CallExpressionShape({
                        source: node,
                        callee: (0, utils_1.getCallExpressionName)(node),
                        args,
                    }),
                };
            },
        },
    ],
    shapes: [
        {
            shape: sdk_build_core_1.CallExpressionShape,
            async commit(shape, target, { commit, compiler }) {
                if (target.isKind(sdk_build_core_1.ts.SyntaxKind.ExpressionStatement)) {
                    target = target.getExpression();
                }
                if (!sdk_build_core_1.ts.Node.isCallExpression(target)) {
                    target.replaceWithText(shape.getCode());
                    return { success: true };
                }
                const callee = target.getExpression();
                if (callee.getText() !== shape.getCallee()) {
                    callee.replaceWithText(shape.getCallee());
                }
                // Trim any excess arguments
                const targetArguments = target.getArguments();
                const shapeArguments = shape.getArguments(false);
                const excess = targetArguments.length - shapeArguments.length;
                for (let i = 1; i <= excess; i++) {
                    target.removeArgument(targetArguments.length - i);
                }
                // Commit existing arguments after trimming
                for (const [i, targetElement] of target.getArguments().entries()) {
                    await commit(shape.getArgument(i, false), targetElement);
                }
                // Add new arguments all at once
                const argumentsToAdd = shapeArguments.slice(target.getArguments().length).map((e) => e.getCode());
                if (argumentsToAdd.length > 0) {
                    target.addArguments(argumentsToAdd);
                }
                if (shape.getCallee() === db_1.Record.name) {
                    fixCallExpressionArgTypes(compiler, target);
                }
                return { success: true };
            },
        },
    ],
});
function fixCallExpressionArgTypes(compiler, node) {
    if (node.wasForgotten()) {
        return;
    }
    node.getSourceFile().fixMissingImports();
    const signature = compiler.getTypeChecker().getResolvedSignature(node);
    if (!signature) {
        return;
    }
    signature.getParameters().forEach((param, idx) => {
        const argType = param.getTypeAtLocation(node);
        const argNode = node.getArguments()[idx]?.asKind(sdk_build_core_1.ts.SyntaxKind.ObjectLiteralExpression);
        if (!argType || !argNode) {
            return;
        }
        fixCallExpressionArgType(node, argNode, argType);
    });
}
function fixCallExpressionArgType(node, argNode, argType) {
    if (argNode.getType().isObject()) {
        const objectLiteral = argNode.isKind(sdk_build_core_1.ts.SyntaxKind.ObjectLiteralExpression)
            ? argNode
            : argNode.getInitializerIfKind(sdk_build_core_1.ts.SyntaxKind.ObjectLiteralExpression);
        argType.getApparentProperties().forEach((prop) => {
            const propNode = objectLiteral?.getProperty(prop.getName())?.asKind(sdk_build_core_1.ts.SyntaxKind.PropertyAssignment);
            if (!propNode) {
                return;
            }
            fixCallExpressionArgType(node, propNode, prop.getTypeAtLocation(node));
        });
    }
    else if (argNode.isKind(sdk_build_core_1.ts.SyntaxKind.PropertyAssignment)) {
        const nodeType = argNode.getType();
        if (nodeType.isAssignableTo(argType) ||
            canAssignString(argNode, argType) ||
            canCastAndAssignBoolean(argNode, argType) ||
            canCastAndAssignNumber(argNode, argType)) {
            return;
        }
        // cast 'as any' for other types
        const argValue = argNode.getInitializer()?.getText();
        argNode.setInitializer(`${argValue} as any`);
    }
}
function canCastAndAssignBoolean(argNode, argType) {
    const booleanTypes = getBooleanTypes(argType);
    const booleanValue = getBooleanValue(argNode);
    if (booleanValue && booleanTypes.length > 0) {
        const isAssignable = booleanTypes.some((type) => {
            return ((type.isBoolean() && (booleanValue === 'true' || booleanValue === 'false')) ||
                type.getText() === booleanValue);
        });
        if (isAssignable) {
            argNode.setInitializer(`${booleanValue}`);
            return true;
        }
    }
    return false;
}
function canCastAndAssignNumber(argNode, argType) {
    const numberTypes = getNumberTypes(argType);
    const numberValue = getNumberValue(argNode);
    if (numberValue && numberTypes.length > 0) {
        const isAssignable = numberTypes.some((type) => {
            return type.isNumber() || `${type.getLiteralValue()}` === numberValue;
        });
        if (isAssignable) {
            argNode.setInitializer(`${numberValue}`);
            return true;
        }
    }
    return false;
}
function canAssignString(argNode, argType) {
    const stringTypes = getStringTypes(argType);
    const stringValue = getStringValue(argNode);
    return stringTypes.some((type) => {
        return type.isString() || type.getLiteralValue() === stringValue;
    });
}
function getBooleanValue(argNode) {
    return argNode.getInitializerIfKind(sdk_build_core_1.ts.SyntaxKind.StringLiteral)?.getLiteralValue();
}
function getBooleanTypes(argType) {
    const type = argType.isUnion() ? argType.getUnionTypes() : [argType];
    return type.filter((type) => type.isBoolean() || type.isBooleanLiteral());
}
function getNumberValue(argNode) {
    const numStrVal = argNode.getInitializerIfKind(sdk_build_core_1.ts.SyntaxKind.StringLiteral)?.getLiteralValue();
    return numStrVal && !isNaN(Number(numStrVal)) ? `${numStrVal}` : undefined;
}
function getNumberTypes(argType) {
    const type = argType.isUnion() ? argType.getUnionTypes() : [argType];
    return type.filter((type) => type.isNumber() || type.isNumberLiteral());
}
function getStringValue(argNode) {
    return argNode.getInitializerIfKind(sdk_build_core_1.ts.SyntaxKind.StringLiteral)?.getLiteralValue();
}
function getStringTypes(argType) {
    const type = argType.isUnion() ? argType.getUnionTypes() : [argType];
    return type.filter((type) => type.isString() || type.isStringLiteral());
}
//# sourceMappingURL=call-expression-plugin.js.map