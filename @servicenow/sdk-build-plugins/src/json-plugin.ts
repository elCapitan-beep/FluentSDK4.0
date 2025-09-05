import {
    ts,
    JSON5,
    CallExpressionShape,
    type ObjectShape,
    Plugin,
    Shape,
    type Source,
    SourceFileShape,
    StringShape,
} from '@servicenow/sdk-build-core'

export class JsonStringifyShape extends CallExpressionShape {
    constructor({ source, json }: { source: Source; json: NonNullable<object> | ObjectShape }) {
        super({ source, callee: 'JSON.stringify', args: [json] })
    }

    getJson(): ObjectShape {
        return this.getArgument(0).asObject()
    }

    override getValue(): string {
        return JSON.stringify(this.getJson().getValue())
    }
}

export class JsonFileShape extends SourceFileShape {
    private readonly json: ObjectShape

    constructor(file: SourceFileShape, json: ObjectShape) {
        super({ file: file.getSource() })
        this.json = json
    }

    getJson(): ObjectShape {
        return this.json
    }
}

export const JsonPlugin = Plugin.create({
    name: 'JsonPlugin',
    shapes: [
        {
            shape: SourceFileShape,
            fileTypes: ['json'],
            toSubclass(file) {
                const rawContent = file.getContent().trim()
                const jsonContent = rawContent || '{}'

                let json: ObjectShape
                try {
                    json = Shape.from(
                        file.getSource().getFirstDescendantByKind(ts.SyntaxKind.ObjectLiteralExpression) ?? file,
                        JSON5.parse(jsonContent)
                    ).asObject('Expected JSON file content to be a JSON object')
                } catch (e) {
                    throw new Error(`Failed to parse JSON content from file (${file.getPath()})`, { cause: e })
                }

                return {
                    success: true,
                    value: new JsonFileShape(file, json),
                }
            },
        },
        {
            shape: CallExpressionShape,
            fileTypes: ['fluent'],
            toSubclass(callExpression, { diagnostics }) {
                if (callExpression.getCallee() !== 'JSON.stringify') {
                    return { success: false }
                }

                if (callExpression.getArguments().length > 1) {
                    diagnostics.error(
                        callExpression.getArgument(1),
                        'Additional arguments to JSON.stringify are not supported'
                    )
                    return { success: false }
                }

                const arg = callExpression.getArgument(0)
                if (!arg.isObject() && !arg.is(JsonFileShape)) {
                    diagnostics.error(arg, 'Argument to JSON.stringify must be an object or an import from a JSON file')
                    return { success: false }
                }

                return {
                    success: true,
                    value: new JsonStringifyShape({
                        source: callExpression,
                        json: arg.if(JsonFileShape)?.getJson() ?? arg,
                    }),
                }
            },
        },
        {
            shape: StringShape,
            async commit(shape, target, { logger, transform, commit }) {
                const result = await transform.toShape(target)
                if (!result.success) {
                    return { success: false }
                }

                const { value: targetShape } = result
                if (targetShape.is(JsonStringifyShape)) {
                    await commit(shape, targetShape.getJson().getOriginalNode())
                    return { success: true }
                }

                if (!targetShape.isObject() && !targetShape.is(JsonFileShape)) {
                    return { success: false }
                }

                let json: ObjectShape
                try {
                    json = Shape.from(shape, JSON5.parse(shape.getValue())).asObject()
                } catch (e) {
                    logger.info('Incoming string value could not be parsed as JSON and will overwrite the node')
                    return { success: false }
                }

                await commit(json, (targetShape.if(JsonFileShape)?.getJson() ?? targetShape).getOriginalNode())
                return { success: true }
            },
        },
    ],
})
