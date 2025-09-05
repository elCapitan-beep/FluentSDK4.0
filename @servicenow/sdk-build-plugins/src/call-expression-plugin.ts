import { ts, Plugin, CallExpressionShape, type Shape, type Compiler } from '@servicenow/sdk-build-core'
import { Record } from '@servicenow/sdk-core/runtime/db'
import { getCallExpressionName } from './utils'

export const CallExpressionPlugin = Plugin.create({
    name: 'CallExpressionPlugin',
    nodes: [
        {
            node: 'CallExpression',
            fileTypes: ['fluent'],
            entryPoint: true,
            async toShape(node, { transform }) {
                const args: Shape[] = []
                for (const arg of node.getArguments()) {
                    const result = await transform.toShape(arg)
                    if (!result.success) {
                        return { success: false }
                    }

                    args.push(result.value)
                }

                return {
                    success: true,
                    value: new CallExpressionShape({
                        source: node,
                        callee: getCallExpressionName(node),
                        args,
                    }),
                }
            },
        },
    ],
    shapes: [
        {
            shape: CallExpressionShape,
            async commit(shape, target, { commit, compiler }) {
                if (target.isKind(ts.SyntaxKind.ExpressionStatement)) {
                    target = target.getExpression()
                }

                if (!ts.Node.isCallExpression(target)) {
                    target.replaceWithText(shape.getCode())
                    return { success: true }
                }

                const callee = target.getExpression()
                if (callee.getText() !== shape.getCallee()) {
                    callee.replaceWithText(shape.getCallee())
                }

                // Trim any excess arguments
                const targetArguments = target.getArguments()
                const shapeArguments = shape.getArguments(false)
                const excess = targetArguments.length - shapeArguments.length
                for (let i = 1; i <= excess; i++) {
                    target.removeArgument(targetArguments.length - i)
                }

                // Commit existing arguments after trimming
                for (const [i, targetElement] of target.getArguments().entries()) {
                    await commit(shape.getArgument(i, false), targetElement)
                }

                // Add new arguments all at once
                const argumentsToAdd = shapeArguments.slice(target.getArguments().length).map((e) => e.getCode())
                if (argumentsToAdd.length > 0) {
                    target.addArguments(argumentsToAdd)
                }

                if (shape.getCallee() === Record.name) {
                    fixCallExpressionArgTypes(compiler, target)
                }

                return { success: true }
            },
        },
    ],
})

function fixCallExpressionArgTypes(compiler: Compiler, node: ts.CallExpression) {
    if (node.wasForgotten()) {
        return
    }

    node.getSourceFile().fixMissingImports()
    const signature = compiler.getTypeChecker().getResolvedSignature(node)
    if (!signature) {
        return
    }

    signature.getParameters().forEach((param, idx) => {
        const argType = param.getTypeAtLocation(node)
        const argNode = node.getArguments()[idx]?.asKind(ts.SyntaxKind.ObjectLiteralExpression)
        if (!argType || !argNode) {
            return
        }
        fixCallExpressionArgType(node, argNode, argType)
    })
}

function fixCallExpressionArgType(
    node: ts.CallExpression,
    argNode: ts.ObjectLiteralExpression | ts.PropertyAssignment,
    argType: ts.Type
) {
    if (argNode.getType().isObject()) {
        const objectLiteral = argNode.isKind(ts.SyntaxKind.ObjectLiteralExpression)
            ? argNode
            : argNode.getInitializerIfKind(ts.SyntaxKind.ObjectLiteralExpression)
        argType.getApparentProperties().forEach((prop) => {
            const propNode = objectLiteral?.getProperty(prop.getName())?.asKind(ts.SyntaxKind.PropertyAssignment)
            if (!propNode) {
                return
            }
            fixCallExpressionArgType(node, propNode, prop.getTypeAtLocation(node))
        })
    } else if (argNode.isKind(ts.SyntaxKind.PropertyAssignment)) {
        const nodeType = argNode.getType()
        if (
            nodeType.isAssignableTo(argType) ||
            canAssignString(argNode, argType) ||
            canCastAndAssignBoolean(argNode, argType) ||
            canCastAndAssignNumber(argNode, argType)
        ) {
            return
        }

        // cast 'as any' for other types
        const argValue = argNode.getInitializer()?.getText()
        argNode.setInitializer(`${argValue} as any`)
    }
}

function canCastAndAssignBoolean(argNode: ts.PropertyAssignment, argType: ts.Type): boolean {
    const booleanTypes = getBooleanTypes(argType)
    const booleanValue = getBooleanValue(argNode)
    if (booleanValue && booleanTypes.length > 0) {
        const isAssignable = booleanTypes.some((type) => {
            return (
                (type.isBoolean() && (booleanValue === 'true' || booleanValue === 'false')) ||
                type.getText() === booleanValue
            )
        })
        if (isAssignable) {
            argNode.setInitializer(`${booleanValue}`)
            return true
        }
    }
    return false
}

function canCastAndAssignNumber(argNode: ts.PropertyAssignment, argType: ts.Type): boolean {
    const numberTypes = getNumberTypes(argType)
    const numberValue = getNumberValue(argNode)
    if (numberValue && numberTypes.length > 0) {
        const isAssignable = numberTypes.some((type) => {
            return type.isNumber() || `${type.getLiteralValue()}` === numberValue
        })
        if (isAssignable) {
            argNode.setInitializer(`${numberValue}`)
            return true
        }
    }
    return false
}

function canAssignString(argNode: ts.PropertyAssignment, argType: ts.Type): boolean {
    const stringTypes = getStringTypes(argType)
    const stringValue = getStringValue(argNode)
    return stringTypes.some((type) => {
        return type.isString() || type.getLiteralValue() === stringValue
    })
}

function getBooleanValue(argNode: ts.PropertyAssignment): string | undefined {
    return argNode.getInitializerIfKind(ts.SyntaxKind.StringLiteral)?.getLiteralValue()
}

function getBooleanTypes(argType: ts.Type) {
    const type = argType.isUnion() ? argType.getUnionTypes() : [argType]
    return type.filter((type) => type.isBoolean() || type.isBooleanLiteral())
}

function getNumberValue(argNode: ts.PropertyAssignment): string | undefined {
    const numStrVal = argNode.getInitializerIfKind(ts.SyntaxKind.StringLiteral)?.getLiteralValue()
    return numStrVal && !isNaN(Number(numStrVal)) ? `${numStrVal}` : undefined
}

function getNumberTypes(argType: ts.Type) {
    const type = argType.isUnion() ? argType.getUnionTypes() : [argType]
    return type.filter((type) => type.isNumber() || type.isNumberLiteral())
}

function getStringValue(argNode: ts.PropertyAssignment): string | undefined {
    return argNode.getInitializerIfKind(ts.SyntaxKind.StringLiteral)?.getLiteralValue()
}

function getStringTypes(argType: ts.Type) {
    const type = argType.isUnion() ? argType.getUnionTypes() : [argType]
    return type.filter((type) => type.isString() || type.isStringLiteral())
}
