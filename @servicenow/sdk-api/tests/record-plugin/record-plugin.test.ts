import { readFile } from 'fs/promises'
import { createProject } from '../test-utils'
import { Project } from '../../src'
import { TableOwnership } from '@servicenow/sdk-build-plugins'

describe('Record Plugin', () => {
    describe('Fluent to XML', () => {
        test('ID can be a variable', async () => {
            const project = new Project()
            const id = project.registerExplicitId('test', '123')
            const file = project.addFile({
                path: 'test.now.ts',
                content: `import { Record } from '@servicenow/sdk/core'

const id = '123'
Record({
    $id: Now.ID[id],
    table: 'test',
    data: {}
})`,
            })

            const records = await file.getRecords()
            expect(records.query()).toHaveLength(1)
            expect(records.get('test', id)).toBeDefined()
        })

        test('Variables can be initialized with other variables', async () => {
            const project = new Project()
            const id = project.registerExplicitId('test', '123')
            const file = project.addFile({
                path: 'test.now.ts',
                content: `import { Record } from '@servicenow/sdk/core'

const originalValue = 'abc'
const aliasValue = originalValue

const originalData = { original: originalValue, alias: aliasValue }
const aliasData = originalData

Record({
    $id: Now.ID['123'],
    table: 'test',
    data: aliasData,
})`,
            })

            const records = await file.getRecords()
            expect(records.query()).toHaveLength(1)

            const record = records.get('test', id)
            expect(record).toBeDefined()
            expect(record.get('original').getValue()).toBe('abc')
            expect(record.get('alias').getValue()).toBe('abc')
        })
    })

    describe('XML to Fluent', () => {
        test('DEF0684312: Transforming record plugin should resolve mismatched types between column and the value, also cast values when possible', async () => {
            const project = createProject({
                rootDir: __dirname,
                config: {
                    fluentDir: 'create/fluent',
                    scope: 'x_snc_testapp',
                    scopeId: '9fea3d11d71321004f6a0eca5e61031d',
                },
            })

            const output = await project.transform('./update/xml/demo_record.xml')
            expect((await project.getDiagnostics()).map((d) => d.message)).toHaveLength(0)
            expect(output.changedFiles).toHaveLength(1)
            expect(output.changedFiles[0].getName()).toBe('demo_record.now.ts')
            const expected = await readFile(`${__dirname}/update/expected_record.now.ts`, 'utf8')
            expect(output.changedFiles[0].getContent().trim()).toEqual(expected.trim())
        })

        test('DEF0684312: Transforming record plugin should resolve type mismatches without incorrectly casting string values (like "true", "42") to their primitive types when the node type remains string', async () => {
            const project = createProject({
                rootDir: __dirname,
                config: {
                    fluentDir: 'create/fluent',
                    scope: 'x_snc_testapp',
                    scopeId: '9fea3d11d71321004f6a0eca5e61031d',
                },
            })

            const output = await project.transform('./update/xml/demo_record_primitives.xml')
            expect((await project.getDiagnostics()).map((d) => d.message)).toHaveLength(0)
            expect(output.changedFiles).toHaveLength(1)
            expect(output.changedFiles[0].getName()).toBe('demo_record_primitives.now.ts')
            const expected = await readFile(`${__dirname}/update/expected_record_primitives.now.ts`, 'utf8')
            expect(output.changedFiles[0].getContent().trim()).toEqual(expected.trim())
        })

        test("Deleted records don't generate code", async () => {
            const { changedFiles } = await new Project().transform([
                {
                    path: 'deleted1.xml',
                    content: `<?xml version="1.0" encoding="UTF-8"?>
<record_update sys_domain="global" table="test">
  <test action="DELETE">
    <sys_id>11111</sys_id>
  </test>
</record_update>`,
                },
                {
                    path: 'deleted2.xml',
                    content: `<?xml version="1.0" encoding="UTF-8"?>
<record_update sys_domain="global" table="test">
  <test action="delete_multiple">
    <sys_id>22222</sys_id>
  </test>
</record_update>`,
                },
            ])

            expect(changedFiles).toHaveLength(0)
        })
    })

    describe('diagnostics', () => {
        test(`should emit a diagnostic when the Record plugin is used on a table that's owned by another plugin`, async () => {
            const project = createProject()

            const scriptInclude = project.addFile({
                path: 'src/fluent/index.now.ts',
                content: `import { Record } from '@servicenow/sdk/core'
Record({
    $id: Now.ID['test'],
    table: 'sys_script_include',
    data: {
        name: 'MyUtil',
        script: '// script',
    },
})
`,
            })

            const diagnostics = (await scriptInclude.getDiagnostics()).map((d) => ({
                message: d.message,
                level: d.level,
            }))

            expect(diagnostics).toEqual([
                {
                    message: 'For a better experience, consider using the ScriptInclude API',
                    level: 4,
                },
            ])
        })

        test('DEF0725624: Should emit diagnostics when a type mismatch is detected with the user defined tables', async () => {
            const project = createProject()

            project.addFile({
                path: 'src/fluent/index.now.ts',
                content: `import { Record } from '@servicenow/sdk/core'
Record({
    $id: Now.ID['test'],
    table: 'x_test_userdefined',
    data: {
        name: 10,
    },
})
`,
            })

            project.addFile({
                path: 'src/fluent/table.now.ts',
                content: `import { Table, StringColumn } from '@servicenow/sdk/core'
export const x_test_userdefined = Table({
    name: 'x_test_userdefined',
    schema: {
        name: StringColumn({}),
    },
})
`,
            })

            const diagnostics = (await project.getDiagnostics()).map((d) => ({
                message: d.message,
                level: d.level,
            }))

            expect(diagnostics).toEqual([
                {
                    message: "Type 'number' is not assignable to type 'string'.",
                    level: 1,
                },
            ])
        })

        test('DEF0725624: Should emit diagnostics when mandatory fields are missing in Record API for table that inherits them from parent table', async () => {
            const project = createProject()

            project.addFile({
                path: 'src/fluent/index.now.ts',
                content: `import { Record } from '@servicenow/sdk/core'
Record({
    $id: Now.ID['test'],
    table: 'x_test_child',
    data: {
        //missing mandatory field grandparentname
    },
})
`,
            })

            project.addFile({
                path: 'src/fluent/table.now.ts',
                content: `import { Table, StringColumn } from '@servicenow/sdk/core'
export const x_test_grandparent = Table({
    name: 'x_test_grandparent',
    schema: {
        grandparentname: StringColumn({ mandatory : true }),
    },
})

export const x_test_parent = Table({
    name: 'x_test_parent',
    extends: 'x_test_grandparent',
    schema: {
        parentname: StringColumn({}),
    },
})

export const x_test_child = Table({
    name: 'x_test_child',
    extends: 'x_test_parent',
    schema: {
        childname: StringColumn({}),
    },
})
`,
            })

            const diagnostics = (await project.getDiagnostics()).map((d) => ({
                message: d.message,
                level: d.level,
            }))

            expect(diagnostics).toEqual([
                {
                    message: `Type '{}' is not assignable to type 'Data<"x_test_child"> & ExtraColumns'.`,
                    level: 1,
                },
            ])
        })
    })

    describe('table ownership', () => {
        test(`new plugins should add table ownership info or add an exception here if they don't want to own a table`, async () => {
            const project = new Project()

            const exceptions = new Set(['ServerModulePlugin', 'NowConfigPlugin', 'StaticContentPlugin'])
            const plugins = project
                .getPlugins()
                .toArray()
                .filter((p) => {
                    const tables = Array.from(p.getTables())
                    return (
                        tables.length > 0 &&
                        !exceptions.has(p.getName()) &&
                        !tables.some((t) => TableOwnership[t as keyof typeof TableOwnership])
                    )
                })
                .map((p) => p.getName())

            if (plugins.length > 0) {
                throw new Error(
                    `The following plugins either need to be added the TableOwnership object, or need an exception: ${plugins.join(', ')}`
                )
            }
        })
    })
})
