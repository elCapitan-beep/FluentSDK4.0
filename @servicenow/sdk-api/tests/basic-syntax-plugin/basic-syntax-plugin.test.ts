import {
    VariableStatementShape,
    TemplateExpressionShape,
    TemplateSpanShape,
    IdentifierShape,
    TaggedTemplateExpressionShape,
    CallExpressionShape,
    ArrayShape,
} from '@servicenow/sdk-build-core'
import { NowIncludeShape } from '@servicenow/sdk-build-plugins'
import { Project } from '../../src'

describe('Basic syntax plugins', () => {
    describe('VariableStatementShape', () => {
        test(`can transform into a VariableStatement node via commit`, async () => {
            const project = new Project()
            const file = project.addFile({ path: 'test.now.ts', content: '// code' })

            const { changedFiles } = await project.transform(
                new VariableStatementShape({
                    source: file.addStatement(),
                    isExported: true,
                    variableName: 'code',
                    initializer: new NowIncludeShape({
                        source: file.unwrap(),
                        path: './script.js',
                        includedFile: project.addFile({ path: 'script.js', content: '' }),
                    }),
                })
            )

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe("// code\nexport const code = Now.include('./script.js')\n")
        })
    })

    describe('CallExpressionShape', () => {
        test('can transform into a CallExpression node via commit', async () => {
            const project = new Project()
            const file = project.addFile({ path: 'test.now.ts', content: '' })

            const { changedFiles } = await project.transform([
                new VariableStatementShape({
                    source: file.addStatement(),
                    variableName: 'message',
                    initializer: 'hello',
                }),
                new CallExpressionShape({
                    source: file.addStatement(),
                    callee: 'myFunc',
                    args: [new IdentifierShape({ source: file.unwrap(), name: 'message' }), 123, true],
                }),
            ])

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe(`const message = 'hello'
myFunc(message, 123, true)
`)
        })

        test('can transform into a CallExpression node via commit with existing code', async () => {
            const project = new Project()
            project.addFile({
                path: 'lib.d.ts',
                content: `
                    declare module '@servicenow/sdk/core' {
                        export function myFunc(...args: any[]): any
                    }
                    `,
            })
            const file = project.addFile({
                path: 'test.now.ts',
                content: 'import { myFunc } from "@servicenow/sdk/core"',
            })

            const { changedFiles } = await project.transform([
                new VariableStatementShape({
                    source: file.addStatement(`const message = 'hello'`),
                    variableName: 'greeting',
                    initializer: 'hello',
                }),
                new CallExpressionShape({
                    source: file.addStatement(`myFunc(message, 123, true)`),
                    callee: 'myFunc',
                    args: [new IdentifierShape({ source: file.unwrap(), name: 'greeting' }), 123, true],
                }),
            ])

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe(`import { myFunc } from '@servicenow/sdk/core'
const greeting = 'hello'
myFunc(greeting, 123, true)
`)
        })
    })

    describe('ArrayShape', () => {
        test('can transform into an ArrayLiteralExpression node via commit', async () => {
            const project = new Project()
            const file = project.addFile({ path: 'test.now.ts', content: '' })

            const { changedFiles } = await project.transform([
                new VariableStatementShape({
                    source: file.addStatement(),
                    variableName: 'item',
                    initializer: 'a',
                }),
                new VariableStatementShape({
                    source: file.addStatement(),
                    variableName: 'myArray',
                    initializer: new ArrayShape({
                        source: file.unwrap(),
                        elements: [new IdentifierShape({ source: file.unwrap(), name: 'item' }), 1, false, { b: 2 }],
                    }),
                }),
            ])

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe(`const item = 'a'
const myArray = [
    item,
    1,
    false,
    {
        b: 2,
    },
]
`)
        })
        test('can transform into an ArrayLiteralExpression node via commit with existing code', async () => {
            const project = new Project()
            const file = project.addFile({ path: 'test.now.ts', content: '' })

            const { changedFiles } = await project.transform([
                new VariableStatementShape({
                    source: file.addStatement(`const item = 'a'`),
                    variableName: 'item',
                    initializer: 'a',
                }),
                new VariableStatementShape({
                    source: file.addStatement(`const myArray = []`),
                    variableName: 'myArray',
                    initializer: new ArrayShape({
                        source: file.unwrap(),
                        elements: [new IdentifierShape({ source: file.unwrap(), name: 'item' }), 1, false, { b: 2 }],
                    }),
                }),
            ])

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe(`const item = 'a'
const myArray = [
    item,
    1,
    false,
    {
        b: 2,
    },
]
`)
        })
    })

    describe('TemplateExpressionShape', () => {
        test(`transforms into a TemplateExpression node with a simple string span`, async () => {
            const project = new Project()
            const file = project.addFile({ path: 'test.now.ts', content: '' })

            const { changedFiles } = await project.transform([
                new VariableStatementShape({
                    source: file.addStatement(),
                    variableName: 'name',
                    initializer: 'Bob',
                }),
                new VariableStatementShape({
                    source: file.addStatement(),
                    isExported: true,
                    variableName: 'greeting',
                    initializer: new TemplateExpressionShape({
                        source: file.unwrap(),
                        literalText: 'Hello, ',
                        spans: [
                            new TemplateSpanShape({
                                source: file.unwrap(),
                                literalText: '!',
                                expression: new IdentifierShape({
                                    source: file.unwrap(),
                                    name: 'name',
                                }),
                            }),
                        ],
                    }),
                }),
            ])

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe("const name = 'Bob'\nexport const greeting = `Hello, ${name}!`\n")
        })

        test(`transforms into a TemplateExpression node with a complex object span`, async () => {
            const project = new Project()
            const file = project.addFile({ path: 'test.now.ts', content: '' })

            const { changedFiles } = await project.transform([
                new VariableStatementShape({
                    source: file.addStatement(),
                    variableName: 'user',
                    initializer: { name: 'Bob' },
                }),
                new VariableStatementShape({
                    source: file.addStatement(),
                    isExported: true,
                    variableName: 'greeting',
                    initializer: new TemplateExpressionShape({
                        source: file.unwrap(),
                        literalText: 'Hello, ',
                        spans: [
                            new TemplateSpanShape({
                                source: file.unwrap(),
                                literalText: '!',
                                expression: new IdentifierShape({
                                    source: file.unwrap(),
                                    name: 'user.name',
                                }),
                            }),
                        ],
                    }),
                }),
            ])

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe(`const user = {
    name: 'Bob',
}
export const greeting = \`Hello, \${user.name}!\`
`)
        })

        test(`can transform into a TaggedTemplateExpression node`, async () => {
            const project = new Project()
            const file = project.addFile({ path: 'index.now.ts', content: '' })

            const { changedFiles } = await project.transform(
                new TaggedTemplateExpressionShape({
                    source: file.addStatement(),
                    tag: 'script',
                    template: new TemplateExpressionShape({
                        source: file.unwrap(),
                        literalText: '// code',
                    }),
                })
            )

            expect(changedFiles).toHaveLength(1)
            expect(file).toStrictEqual(changedFiles[0])
            expect(file.getContent()).toBe('script`// code`\n')
        })

        test(`can toShape a TemplateExpression`, async () => {
            const project = new Project()
            const file = project.addFile({
                path: 'index.now.ts',
                content: `
const firstname = 'Bob'
const lastname = 'Barker'
const message = \`Hello, \${firstname} \${lastname}. How are you?\`
`,
            })

            const templateExpression = (await file.getShapes()).find((s) => s.is(TemplateExpressionShape))
            expect(templateExpression).toBeDefined()
            expect(templateExpression.getValue()).toBe('Hello, Bob Barker. How are you?')
            expect(templateExpression.getCode()).toBe('`Hello, ${firstname} ${lastname}. How are you?`')
        })

        test('can render different values than it originally had', async () => {
            const project = new Project()
            const file = project.addFile({
                path: 'index.now.ts',
                content: `
const greeting = 'Hello'
const name = 'Bob'
const message = \`\${greeting}, \${name}!\`
`,
            })

            const templateExpression = (await file.getShapes()).find((s) => s.is(TemplateExpressionShape))
            expect(templateExpression.getValue()).toBe('Hello, Bob!')
            expect(templateExpression.getValue({ 0: 'Howdy' })).toBe('Howdy, Bob!')
            expect(templateExpression.getValue({ 1: 'Sam' })).toBe('Hello, Sam!')
            expect(templateExpression.getValue((e) => e.toString().getValue().toUpperCase())).toBe('HELLO, BOB!')
            expect(
                templateExpression.getValue({
                    0: (e) => `_${e.getValue()}_`,
                    1: (e) => `__${e.getValue()}__`,
                })
            ).toBe('_Hello_, __Bob__!')
        })
    })
})
