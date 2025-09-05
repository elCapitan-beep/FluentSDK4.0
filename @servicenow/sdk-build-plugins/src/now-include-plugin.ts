import {
    type ts,
    path as pathModule,
    CallExpressionShape,
    Plugin,
    type ProjectFile,
    type Source,
    StringShape,
    Shape,
} from '@servicenow/sdk-build-core'
import { CallExpressionPlugin } from './call-expression-plugin'

export class NowIncludeShape extends CallExpressionShape {
    private readonly includedFile: ProjectFile

    constructor({ source, path, includedFile }: { source: Source; path: string; includedFile: ProjectFile }) {
        super({ source, callee: 'Now.include', args: [path] })
        this.includedFile = includedFile
    }

    getPath(): string {
        return this.getArgument(0).asString().getValue()
    }

    getAbsolutePath(): string {
        return this.getIncludedFile().getPath()
    }

    getRelativePathFrom(node: ts.Node): string {
        return pathModule.relative(pathModule.dirname(node.getSourceFile().getFilePath()), this.getAbsolutePath())
    }

    getIncludedFile(): ProjectFile {
        return this.includedFile
    }

    override getValue(): string {
        return this.getIncludedFile().getContent()
    }

    override toString(): StringShape {
        return Shape.from(this, this.getValue()).asString().withContentType('cdata')
    }
}

export const NowIncludePlugin = Plugin.create({
    name: 'NowIncludePlugin',
    shapes: [
        {
            shape: CallExpressionShape,
            fileTypes: ['fluent'],
            toSubclass(callExpression, { diagnostics, project }) {
                if (callExpression.getCallee() !== 'Now.include') {
                    return { success: false }
                }

                const arg = callExpression.getArgument(0)
                if (!arg.isString()) {
                    diagnostics.error(arg, 'Now.include() must have a string argument')
                    return { success: false }
                }

                const path = arg.getValue()

                if (!/^\.\.?\/.*$/.test(path.trim()) && path.includes('/')) {
                    diagnostics.error(arg, 'Now.include() argument must be a relative path')
                    return { success: false }
                }

                const absolutePath = pathModule.resolve(pathModule.dirname(callExpression.getOriginalFilePath()), path)
                if (!project.isInRootDir(absolutePath)) {
                    diagnostics.error(arg, `Included file path is not within project: ${absolutePath}`)
                    return { success: false }
                }

                let includedFile: ProjectFile
                try {
                    includedFile = project.addFile(absolutePath, {
                        resolveDependencies: false,
                        excludeFromCompiler: true,
                    })
                } catch (e) {
                    diagnostics.error(arg, `Failed to include file. Reason: ${e instanceof Error ? e.message : e}`)
                    return { success: false }
                }

                return {
                    success: true,
                    value: new NowIncludeShape({ source: callExpression, path, includedFile }),
                }
            },
        },
        {
            shape: NowIncludeShape,
            async commit(shape, target, { transform, commit }) {
                const targetResult = await transform.toShape(target)
                if (!targetResult.success) {
                    return { success: false }
                }

                const { value: targetShape } = targetResult
                if (targetShape.is(NowIncludeShape)) {
                    if (targetShape.getAbsolutePath() === shape.getAbsolutePath()) {
                        // It's already a Now.include() call pointing to the same file, so nothing to do
                        return { success: true }
                    }
                } else {
                    if (targetShape.equals(shape.getIncludedFile().getContent())) {
                        // It's not a Now.include() call, but it's equivalent to the content, so leave it (probably an inline string literal)
                        return { success: true }
                    }
                }

                await commit(shape, target, CallExpressionPlugin)
                return { success: true }
            },
        },
        {
            shape: StringShape,
            async commit(shape, target, { transform }) {
                const targetResult = await transform.toShape(target)
                if (!targetResult.success) {
                    return { success: false }
                }

                const targetShape = targetResult.value.ifIdentifier()?.resolve() ?? targetResult.value
                if (!targetShape.is(NowIncludeShape)) {
                    return { success: false }
                }

                const file = targetShape.getIncludedFile()
                if (!shape.equals(file.getContent())) {
                    file.setContent(shape.getValue())
                }

                return { success: true }
            },
        },
    ],
})
