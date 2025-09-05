import { path, Plugin, CallExpressionShape, type Result, type Shape, GUID } from '@servicenow/sdk-build-core'
import { Project } from '../../src'
import type { File } from '../../src'
import * as fs from 'fs'
import { createProject } from '../test-utils'
import * as os from 'os'
import type { FileSystem } from '@servicenow/sdk-build-core'
import memfs from 'memfs'

describe('transform', () => {
    test(`can transform bad reference values without throwing`, async () => {
        const xml = {
            path: 'changes.xml',
            content: `
    <?xml version="1.0" encoding="UTF-8"?>
    <record_update sys_domain="global" table="sys_app_application">
        <sys_app_application action="INSERT_OR_UPDATE">
            <active>true</active>
            <category display_value="">Bad Reference Value</category>
            <device_type>browser</device_type>
            <order>100</order>
            <roles>sn_imt_checkin.checkin_admin,sn_imt_checkin.checkin_reader</roles>
            <sys_class_name>sys_app_application</sys_class_name>
            <sys_id>4faea290dbe304104168f6c5ae9619c4</sys_id>
            <title>Emergency Outreach</title>
        </sys_app_application>
    </record_update>
            `,
        }
        const project = new Project({
            packageJson: { name: 'test', version: '1.0.0' },
            config: { scope: 'x_test', scopeId: '12345' },
        })

        const { changedFiles: files } = await project.transform(xml)
        expect((await files[0].getDiagnostics()).map((d) => d.message)).toHaveLength(0)

        const sourceCode = files[0]?.getContent()
        expect(sourceCode).toContain(`category: 'Bad Reference Value'`)
    })

    test('preserves imported constants if they match what would they have been replaced with', async () => {
        const project = new Project({
            packageJson: { name: 'test', version: '1.0.0' },
            config: { scope: 'x_test', scopeId: '12345' },
        })

        project.addFile({
            path: path.join('src', 'server', 'constants.ts'),
            content: `export const SCRIPT_NAME = 'Test'`,
        })
        project.addFile({
            path: path.join('src', 'fluent', 'index.now.ts'),
            content: `
import { Record } from '@servicenow/sdk/core'
import { SCRIPT_NAME } from '../server/constants'

Record({
    $id: 'dd832d9b8bec70dd3593dbb5e6fb3b4b',
    table: 'sys_script_include',
    data: {
        name: SCRIPT_NAME,
        active: true,
        script: '// Test',
    }
})`,
        })

        const result = await project.transform({
            path: 'sys_script_include_dd832d9b8bec70dd3593dbb5e6fb3b4b.xml',
            content: `
<?xml version="1.0" encoding="UTF-8"?>
<record_update sys_domain="global" table="sys_script_include">
    <sys_script_include action="INSERT_OR_UPDATE">
        <access>public</access>
        <active>true</active>
        <api_name>x_test.Test</api_name>
        <caller_access/>
        <client_callable>true</client_callable>
        <description/>
        <mobile_callable>false</mobile_callable>
        <name>Test</name>
        <sandbox_callable>true</sandbox_callable>
        <script>// Test</script>
        <sys_class_name>sys_script_include</sys_class_name>
        <sys_id>dd832d9b8bec70dd3593dbb5e6fb3b4b</sys_id>
        <sys_mod_count>31</sys_mod_count>
        <sys_name>Test</sys_name>
        <sys_policy/>
    </sys_script_include>
</record_update>`,
        })

        const fluentFile = result.changedFiles.find((file) => file.getName() === 'index.now.ts')
        expect(fluentFile?.getContent()).toContain(`name: SCRIPT_NAME,`)
    })

    test(`overwrites imported constants if they DON'T match the new value from XML`, async () => {
        const project = new Project({
            packageJson: { name: 'test', version: '1.0.0' },
            config: { scope: 'x_test', scopeId: '12345' },
        })

        project.addFile({
            path: path.join('src', 'server', 'constants.ts'),
            content: `export const SCRIPT_NAME = 'Test'`,
        })
        project.addFile({
            path: path.join('src', 'fluent', 'index.now.ts'),
            content: `
import { Record } from '@servicenow/sdk/core'
import { SCRIPT_NAME } from '../server/constants'

Record({
    $id: 'dd832d9b8bec70dd3593dbb5e6fb3b4b',
    table: 'sys_script_include',
    data: {
        name: SCRIPT_NAME,
        active: true,
        script: '// Test',
    }
})`,
        })

        const result = await project.transform({
            path: 'sys_script_include_dd832d9b8bec70dd3593dbb5e6fb3b4b.xml',
            content: `
<?xml version="1.0" encoding="UTF-8"?>
<record_update sys_domain="global" table="sys_script_include">
    <sys_script_include action="INSERT_OR_UPDATE">
        <access>public</access>
        <active>true</active>
        <api_name>x_test.Test</api_name>
        <caller_access/>
        <client_callable>true</client_callable>
        <description/>
        <mobile_callable>false</mobile_callable>
        <name>UpdatedName</name>
        <sandbox_callable>true</sandbox_callable>
        <script>// Test</script>
        <sys_class_name>sys_script_include</sys_class_name>
        <sys_id>dd832d9b8bec70dd3593dbb5e6fb3b4b</sys_id>
        <sys_mod_count>31</sys_mod_count>
        <sys_name>Test</sys_name>
        <sys_policy/>
    </sys_script_include>
</record_update>`,
        })

        const fluentFile = result.changedFiles.find((file) => file.getName() === 'index.now.ts')

        expect(fluentFile?.getContent()).toContain(`name: 'UpdatedName',`)
    })

    test('preserves non-guid $id name on transform', async () => {
        const project = createProject()

        const id = project.registerExplicitId('sys_script_include', 'my_script_include')
        project.addFile({
            path: 'script.now.ts',
            content: `
import { ScriptInclude } from '@servicenow/sdk/core'

ScriptInclude({
    $id: 'my_script_include',
    name: 'MyScriptInclude',
    script: '// script',
})
            `,
        })

        const { changedFiles: files } = await project.transform({
            path: 'script.xml',
            content: `<?xml version="1.0"?>
<record_update>
    <sys_script_include action="INSERT_OR_UPDATE">
        <sys_id>${id}</sys_id>
        <sys_scope display_value="x_test">11111111111111111111111111111111</sys_scope>
        <access>package_private</access>
        <active>true</active>
        <api_name>x_test.MyScriptInclude</api_name>
        <caller_access/>
        <client_callable>false</client_callable>
        <description/>
        <mobile_callable>false</mobile_callable>
        <name>MyScriptInclude</name>
        <sandbox_callable>false</sandbox_callable>
        <script><![CDATA[// script [updated]]]></script>
    </sys_script_include>
</record_update>`,
        })

        const transformed = files[0].getContent()
        expect(transformed).toContain(`$id: 'my_script_include',`)
        expect(transformed).toContain(`script: '// script [updated]',`)
    })

    test('transform updates existing aliased keys if present or writes the latest key to the code', async () => {
        const project = createProject()
        project.addPlugin(
            Plugin.create({
                name: 'AliasedKeyTestPlugin',
                records: {
                    alias_key_test_record: {
                        coalesce: ['id'],
                        toShape(record) {
                            return {
                                success: true,
                                value: new CallExpressionShape({
                                    source: record,
                                    callee: 'AliasKeyTestRecord',
                                    args: [
                                        record
                                            .transform(({ $ }) => ({
                                                id: $,
                                                shortDescription: $.from('short_description'),
                                                longDescription: $.from('long_description'),
                                            }))
                                            .withAliasedKeys({
                                                shortDescription: ['short_description', 'shortest_description'],
                                                longDescription: ['long_description', 'longest_description'],
                                            }),
                                    ],
                                }),
                            }
                        },
                    },
                },
                shapes: [
                    {
                        shape: CallExpressionShape,
                        fileTypes: ['fluent'],
                        toRecord(callExpression, { factory }) {
                            if (callExpression.getCallee() !== 'AliasKeyTestRecord') {
                                return { success: false }
                            }
                            const arg = callExpression
                                .getArgument(0)
                                .asObject()
                                .withAliasedKeys({
                                    shortDescription: ['short_description', 'shortest_description'],
                                    longDescription: ['long_description', 'longest_description'],
                                })
                            return {
                                success: true,
                                value: factory.createRecord({
                                    source: callExpression,
                                    table: 'alias_key_test_record',
                                    properties: arg.transform(({ $ }) => ({
                                        id: $,
                                        short_description: $.from('shortDescription'),
                                        long_description: $.from('longDescription'),
                                    })),
                                }),
                            }
                        },
                    },
                ],
            })
        )

        project.addFile({
            path: 'lib.d.ts',
            content: `
        declare module '@servicenow/sdk/core' {
            export function AliasKeyTestRecord(...args: any[]): any
        }
        `,
        })
        project.addFile({
            path: 'test.now.ts',
            content: `import { AliasKeyTestRecord } from '@servicenow/sdk/core'

AliasKeyTestRecord({
    id: '1',
    short_description: 'short_description',
    long_description: 'long_description'
})

AliasKeyTestRecord({
    id: '2',
    shortDescription: 'short_description',
})

AliasKeyTestRecord({
    id: '3',
    shortest_description: 'short_description',
    longest_description: 'long_description'
})
`,
        })

        const firstRecordId = project.registerCoalesceId('alias_key_test_record', { id: '1' })
        const secondRecordId = project.registerCoalesceId('alias_key_test_record', { id: '2' })
        const thirdRecordId = project.registerCoalesceId('alias_key_test_record', { id: '3' })

        const output = await project.transform({
            path: 'test.xml',
            content: `
<?xml version="1.0" encoding="UTF-8"?>
<unload>
    <alias_key_test_record action="INSERT_OR_UPDATE">
        <sys_id>${firstRecordId}</sys_id>
        <id>1</id>
        <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
        <short_description>short_description_updated</short_description>
        <long_description>long_description_updated</long_description>
    </alias_key_test_record>
    <alias_key_test_record action="INSERT_OR_UPDATE">
        <sys_id>${secondRecordId}</sys_id>
        <id>2</id>
        <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
        <short_description>short_description_updated</short_description>
        <long_description>long_description_updated</long_description>
    </alias_key_test_record>
    <alias_key_test_record action="INSERT_OR_UPDATE">
        <sys_id>${thirdRecordId}</sys_id>
        <id>3</id>
        <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
        <short_description>short_description_updated</short_description>
        <long_description>long_description_updated</long_description>
    </alias_key_test_record>
</unload>
`,
        })

        expect(output.changedFiles).toHaveLength(1)
        expect(output.changedFiles[0].getContent()).toBe(`import { AliasKeyTestRecord } from '@servicenow/sdk/core'

AliasKeyTestRecord({
    id: '1',
    shortDescription: 'short_description_updated',
    longDescription: 'long_description_updated',
})

AliasKeyTestRecord({
    id: '2',
    shortDescription: 'short_description_updated',
    longDescription: 'long_description_updated',
})

AliasKeyTestRecord({
    id: '3',
    shortDescription: 'short_description_updated',
    longDescription: 'long_description_updated',
})
`)
    })

    test('transform descendants using recordToShape and a particular plugin', async () => {
        const project = createProject()

        const childPlugin = Plugin.create({
            name: 'ChildTestPlugin',
            records: {
                child_test_record: {
                    coalesce: ['id'],
                    toShape(record) {
                        return {
                            success: true,
                            value: new CallExpressionShape({
                                source: record,
                                callee: 'ChildTestRecord',
                                args: [
                                    record.transform(({ $ }) => ({
                                        id: $,
                                        shortDescription: $.from('short_description'),
                                        longDescription: $.from('long_description'),
                                    })),
                                ],
                            }),
                        }
                    },
                },
            },
            shapes: [
                {
                    shape: CallExpressionShape,
                    fileTypes: ['fluent'],
                    toRecord(callExpression, { factory }) {
                        if (callExpression.getCallee() !== 'ChildTestRecord') {
                            return { success: false }
                        }
                        const arg = callExpression.getArgument(0).asObject()
                        return {
                            success: true,
                            value: factory.createRecord({
                                source: callExpression,
                                table: 'child_test_record',
                                properties: arg.transform(({ $ }) => ({
                                    id: $,
                                    short_description: $.from('shortDescription'),
                                    long_description: $.from('longDescription'),
                                })),
                            }),
                        }
                    },
                },
            ],
        })

        project.addPlugin(
            Plugin.create({
                name: 'ParentTestPlugin',
                records: {
                    parent_test_record: {
                        relationships: {
                            child_test_record: {
                                via: 'child',
                                inverse: true,
                                descendant: true,
                            },
                        },
                        coalesce: ['id'],
                        async toShape(record, { database, descendants, transform }) {
                            const childRecord = descendants.query('child_test_record')[0]

                            let child: Result<Shape> = { success: false }
                            if (childRecord) {
                                child = await transform.recordToShape(childRecord, database, childPlugin)
                            }

                            return {
                                success: true,
                                value: new CallExpressionShape({
                                    source: record,
                                    callee: 'ParentTestRecord',
                                    args: [
                                        record.transform(({ $ }) => ({
                                            id: $,
                                            shortDescription: $.from('short_description'),
                                            longDescription: $.from('long_description'),
                                            child: child.success ? $.val(child.value) : $.val(undefined),
                                        })),
                                    ],
                                }),
                            }
                        },
                    },
                },
                shapes: [
                    {
                        shape: CallExpressionShape,
                        fileTypes: ['fluent'],
                        toRecord(callExpression, { factory }) {
                            if (callExpression.getCallee() !== 'ParentTestRecord') {
                                return { success: false }
                            }
                            const arg = callExpression.getArgument(0).asObject()
                            return {
                                success: true,
                                value: factory.createRecord({
                                    source: callExpression,
                                    table: 'parent_test_record',
                                    properties: arg.transform(({ $ }) => ({
                                        id: $,
                                        short_description: $.from('shortDescription'),
                                        long_description: $.from('longDescription'),
                                        child: $.from('child'),
                                    })),
                                }),
                            }
                        },
                    },
                ],
            })
        )
        project.addPlugin(childPlugin)

        project.addFile({
            path: 'lib.d.ts',
            content: `
        declare module '@servicenow/sdk/core' {
            export function ParentTestRecord(...args: any[]): any
            export function ChildTestRecord(...args: any[]): any
        }
        `,
        })
        project.addFile({
            path: 'test.now.ts',
            content: `import { ParentTestRecord, ChildTestRecord } from '@servicenow/sdk/core'

ParentTestRecord({
    id: '1',
    shortDescription: 'short_description',
    longDescription: 'long_description',
    child: ChildTestRecord({
        id: '1',
        shortDescription: 'short_description',
        longDescription: 'long_description',
    }),
})

ParentTestRecord({
    id: '2',
    shortDescription: 'short_description',
    longDescription: 'long_description',
})
`,
        })

        const firstParentRecordId = project.registerCoalesceId('parent_test_record', { id: '1' })
        const firstChildRecordId = project.registerCoalesceId('child_test_record', { id: '1' })
        const secondParentRecordId = project.registerCoalesceId('parent_test_record', { id: '2' })
        const secondChildRecordId = project.registerCoalesceId('child_test_record', { id: '2' })

        const output = await project.transform({
            path: 'test.xml',
            content: `
<?xml version="1.0" encoding="UTF-8"?>
<unload>
    <parent_test_record action="INSERT_OR_UPDATE">
        <sys_id>${firstParentRecordId}</sys_id>
        <id>1</id>
        <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
        <short_description>short_description_updated</short_description>
        <long_description>long_description_updated</long_description>
        <child>${firstChildRecordId}</child>
    </parent_test_record>
    <parent_test_record action="INSERT_OR_UPDATE">
        <sys_id>${secondParentRecordId}</sys_id>
        <id>2</id>
        <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
        <short_description>short_description_updated</short_description>
        <long_description>long_description_updated</long_description>
        <child>${secondChildRecordId}</child>
    </parent_test_record>
    <child_test_record action="INSERT_OR_UPDATE">
        <sys_id>${firstChildRecordId}</sys_id>
        <id>1</id>
        <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
        <short_description>short_description_updated</short_description>
        <long_description>long_description_updated</long_description>
    </child_test_record>
    <child_test_record action="INSERT_OR_UPDATE">
        <sys_id>${secondChildRecordId}</sys_id>
        <id>2</id>
        <sys_scope display_value="x_test">aaaa1111bbbb2222cccc3333dddd4444</sys_scope>
        <short_description>short_description_updated</short_description>
        <long_description>long_description_updated</long_description>
    </child_test_record>
</unload>
`,
        })

        expect(output.changedFiles).toHaveLength(1)
        expect(
            output.changedFiles[0].getContent()
        ).toBe(`import { ParentTestRecord, ChildTestRecord } from '@servicenow/sdk/core'

ParentTestRecord({
    id: '1',
    shortDescription: 'short_description_updated',
    longDescription: 'long_description_updated',
    child: ChildTestRecord({
        id: '1',
        shortDescription: 'short_description_updated',
        longDescription: 'long_description_updated',
    }),
})

ParentTestRecord({
    id: '2',
    shortDescription: 'short_description_updated',
    longDescription: 'long_description_updated',
    child: ChildTestRecord({
        id: '2',
        shortDescription: 'short_description_updated',
        longDescription: 'long_description_updated',
    }),
})
`)
    })
    test('DEF0706755: m2m keys are registered during transform', async () => {
        const project = createProject({ rootDir: path.resolve(__dirname, 'm2m-keys', 'app') })
        project.registerExplicitId('sys_module', 'package_json', '392a4eda54b24c9dbff45776e2fc113f')
        const transformedXMLpath = path.resolve(__dirname, 'm2m-keys', 'incoming')
        const tmpDir = path.join(os.tmpdir(), '.test/metadata', GUID())
        fs.mkdirSync(tmpDir, { recursive: true })
        const tranformInput = ['sys_security_acl_role.manager.xml', 'sys_security_acl.xml'].map((file) => {
            fs.copyFileSync(path.join(transformedXMLpath, file), path.join(tmpDir, file))
            return path.join(tmpDir, file)
        })
        const result = await project.transform(tranformInput)
        expect(result.changedFiles).toHaveLength(1)
        const sourceFiles = result.changedFiles.map((file) => file.getName())
        expect(sourceFiles).toContain('sys_security_acl.now.ts')

        expect(project.getKeys().getValue()).toMatchObject({
            explicit: {
                package_json: {
                    table: 'sys_module',
                    id: '392a4eda54b24c9dbff45776e2fc113f',
                },
            },
            composite: [
                {
                    table: 'sys_security_acl_role',
                    id: 'fcbab92629da3010fa9b17ad90076173',
                    key: {
                        sys_security_acl: '00ba7d2629da3010fa9b17ad90076147',
                        sys_user_role: {
                            id: '94b09dc0a0511010fa9bea2b5d23b208',
                            key: {
                                name: 'x_test.manager',
                            },
                        },
                    },
                },
            ],
        })
    })
})

describe('transform command create', () => {
    let project: Project
    beforeEach(() => {
        project = new Project({
            rootDir: path.join(__dirname, 'parent'),
            packageJson: { name: 'example-app', version: '1.0.0' },
            config: { scope: 'x_example_app', scopeId: '2f8400eb07426110f736e28f69d3017a' },
        })
    })
    test(`transform individual file`, async () => {
        const transformedXMLpath = path.resolve(
            __dirname,
            'parent',
            'incoming',
            'update',
            'sys_script_aa65002f07426110f736e28f69d300f4.xml'
        )
        const result = await project.transform(transformedXMLpath)
        expect(result.changedFiles).toHaveLength(1)
        const sourceFile = result.changedFiles[0]
        expect(sourceFile.getName()).toBe('sys_script_aa65002f07426110f736e28f69d300f4.now.ts')
        expect(sourceFile.getPath()).toMatch(
            'transform/parent/src/fluent/generated/sys_script_aa65002f07426110f736e28f69d300f4.now.ts'
        )
        expect(sourceFile.getContent()).toBe(`import { BusinessRule } from '@servicenow/sdk/core'

BusinessRule({
    $id: Now.ID['aa65002f07426110f736e28f69d300f4'],
    name: 'ToDo Changes',
    table: 'x_example_app_to_do',
    when: 'before',
    action: ['update', 'delete', 'insert'],
    script: \`const {todoBR} = require('./src/business-rules/ToDo.js');
            (function executeRule(current, previous /*null when async*/) {
                todoBR("testing js modules")

})(current, previous);\`,
})
`)

        const dirCreated = fs.existsSync(path.resolve(__dirname, 'parent', 'src', 'generated'))
        expect(dirCreated).toBeFalsy()
    })

    test(`transform directory`, async () => {
        const transformedXMLpath = path.resolve(__dirname, 'parent', 'incoming')
        const result = await project.transform(transformedXMLpath)
        expect(result.changedFiles).toHaveLength(5)
        const sourceFiles = result.changedFiles.map((file) => file.getName())
        expect(sourceFiles).toContain('x_example_app_to_do.now.ts')
        expect(sourceFiles).toContain('x_example_app_other.now.ts')
        expect(sourceFiles).toContain('sys_user_role_26dbf144a45d4816b359b7835649bf15.now.ts')
        expect(sourceFiles).toContain('sys_script_aa65002f07426110f736e28f69d300f4.now.ts')
        expect(sourceFiles).toContain('sys_ws_definition_3bca2f9fa73f40688da01349e99a3f4f.now.ts')

        const todoTableFile = result.changedFiles.find((file) => file.getName() === 'x_example_app_to_do.now.ts')
        expect(todoTableFile).toBeDefined()
        expect(
            todoTableFile!.getContent()
        ).toEqual(`import { Table, DateTimeColumn, GenericColumn, StringColumn } from '@servicenow/sdk/core'

export const x_example_app_to_do = Table({
    actions: ['read', 'update', 'create'],
    allowClientScripts: true,
    allowNewFields: true,
    allowUiActions: true,
    allowWebServiceAccess: true,
    label: 'To-Do',
    licensingConfig: {
        licenseModel: 'fulfiller',
    },
    name: 'x_example_app_to_do',
    schema: {
        deadline: DateTimeColumn({
            label: [
                {
                    hint: 'hint text',
                    label: 'Deadline',
                    plural: 'Deadlines',
                    language: 'en',
                },
            ],
        }),
        status: GenericColumn({
            columnType: 'string_full_utf8',
            label: 'Status',
            maxLength: 10,
        }),
        task: StringColumn({
            label: 'Task',
            maxLength: 120,
        }),
    },
})
`)
        const otherTableFile = result.changedFiles.find((file) => file.getName() === 'x_example_app_other.now.ts')
        expect(otherTableFile).toBeDefined()
        expect(otherTableFile!.getContent()).toMatch(`import { Table, DateTimeColumn } from '@servicenow/sdk/core'

export const x_example_app_other = Table({
    actions: ['read', 'update', 'create'],
    allowClientScripts: true,
    allowNewFields: true,
    allowUiActions: true,
    allowWebServiceAccess: true,
    label: 'To-Do',
    name: 'x_example_app_other',
    schema: {
        deadline: DateTimeColumn({}),
    },
})
`)
    })

    test(`transform all metadata`, async () => {
        const transformedXMLpath = path.resolve(__dirname, 'parent', 'incoming')
        const result = await project.transform(transformedXMLpath)
        expect(result.changedFiles).toHaveLength(5)
        const sourceFiles = result.changedFiles.map((file) => file.getName())
        expect(sourceFiles).toContain('x_example_app_to_do.now.ts')
        expect(sourceFiles).toContain('x_example_app_other.now.ts')

        expect(sourceFiles).toContain('sys_user_role_26dbf144a45d4816b359b7835649bf15.now.ts')
        expect(sourceFiles).toContain('sys_script_aa65002f07426110f736e28f69d300f4.now.ts')
        expect(sourceFiles).toContain('sys_ws_definition_3bca2f9fa73f40688da01349e99a3f4f.now.ts')

        const tableFile = result.changedFiles.find((file) => file.getName() === 'x_example_app_other.now.ts')
        expect(tableFile)
        expect(tableFile!.getContent()).toMatch(`import { Table, DateTimeColumn } from '@servicenow/sdk/core'

export const x_example_app_other = Table({
    actions: ['read', 'update', 'create'],
    allowClientScripts: true,
    allowNewFields: true,
    allowUiActions: true,
    allowWebServiceAccess: true,
    label: 'To-Do',
    name: 'x_example_app_other',
    schema: {
        deadline: DateTimeColumn({}),
    },
})
`)
    })

    test(`transform to record when parent missing`, async () => {
        const transformedXMLpath = path.resolve(
            __dirname,
            'noparent',
            'incoming',
            'update',
            'sys_user_role_contains.xml'
        )
        project = new Project({
            rootDir: path.join(__dirname, 'noparent'),
            packageJson: { name: 'example-app', version: '1.0.0' },
            config: { scope: 'x_example_app', scopeId: '2f8400eb07426110f736e28f69d3017a' },
        })
        const result = await project.transform(transformedXMLpath)
        expect(result.changedFiles).toHaveLength(1)
        const sourceFile = result.changedFiles[0]
        expect(sourceFile.getName()).toBe('sys_user_role_contains.now.ts')
        expect(sourceFile.getPath()).toMatch('transform/noparent/src/fluent/generated/sys_user_role_contains.now.ts')
        expect(sourceFile.getContent()).toBe(`import { Record } from '@servicenow/sdk/core'

Record({
    $id: Now.ID['6697d84535821010fa9bea026bec883a'],
    table: 'sys_user_role_contains',
    data: {
        contains: 'x_test.manager',
        role: 'x_test.admin',
    },
})
`)
    })

    test(`transform single file update existing metadata`, async () => {
        const transformedXMLpath = path.resolve(
            __dirname,
            'noparent',
            'incoming',
            'update',
            'sys_script_aa65002f07426110f736e28f69d30022.xml'
        )
        project = new Project({
            rootDir: path.join(__dirname, 'noparent'),
            packageJson: { name: 'example-app', version: '1.0.0' },
            config: { scope: 'x_example_app', scopeId: '2f8400eb07426110f736e28f69d3017a' },
        })
        const result = await project.transform(transformedXMLpath)
        const sourceFile = result.changedFiles[0]
        expect(sourceFile.getName()).toBe('myscript.now.ts')
        expect(sourceFile.getPath()).toMatch('transform/noparent/src/fluent/myscript.now.ts')
        expect(sourceFile.getContent()).toBe(`import { BusinessRule } from '@servicenow/sdk/core'

export const myrule = BusinessRule({
    $id: 'aa65002f07426110f736e28f69d30022',
    action: ['update', 'delete', 'insert'],
    script: "gs.info('changed')",
    table: 'x_example_app_to_do',
    name: 'Test',
    order: 100,
    when: 'after',
    active: true,
})
`)
    })

    // FIXME: The path ./dsl-error/metadata doesn't exist...
    test.skip(`Error on diagnostic in existing DSL before transform`, async () => {
        const transformedXMLpath = path.resolve(__dirname, 'dsl-error', 'metadata')
        project = new Project({
            rootDir: path.join(__dirname, 'dsl-error'),
            packageJson: { name: 'example-app', version: '1.0.0' },
            config: { scope: 'x_example_app', scopeId: '2f8400eb07426110f736e28f69d3017a' },
        })

        await expect(project.transform(transformedXMLpath)).rejects.toThrow(`Property 'when' is missing in type`)
    })

    test(`transform does code fixes after code transformation`, async () => {
        const transformedXMLpath = path.resolve(
            __dirname,
            'delete',
            'sys_script_include_aa65002f07426110f736e28f69d300f4.xml'
        )
        project.addFile({
            path: 'src/fluent/index.now.ts',
            content: `import { Record, Role } from '@servicenow/sdk/core'

Record({
    $id: 'aa65002f07426110f736e28f69d300f4',
    table: 'sys_script_include',
    data: {},
})

Role({
    $id: 'aa65002f07426110f736e28f69d300f5',
    name: 'x_example_app.role',
})
`,
        })
        const result = await project.transform(transformedXMLpath)
        expect(result.changedFiles).toHaveLength(1)
        const sourceFile = result.changedFiles[0]
        expect(sourceFile.getName()).toBe('index.now.ts')
        expect(sourceFile.getContent()).toBe(`import { Role } from '@servicenow/sdk/core'
Role({
    $id: 'aa65002f07426110f736e28f69d300f5',
    name: 'x_example_app.role',
})
`)
        const dirCreated = fs.existsSync(path.resolve(__dirname, 'parent', 'src', 'generated'))
        expect(dirCreated).toBeFalsy()
    })
})

describe('transform respects now_config ignoreTransformTableList property', () => {
    test(`transform directory ignores transforming xml files corresponding to ignoreTransformTableList tables`, async () => {
        const project = new Project({
            rootDir: path.join(__dirname, 'atf'),
            packageJson: { name: 'atf-app', version: '1.0.0' },
            config: {
                scope: 'x_snc_atfapp',
                scopeId: '2eb1cd1151a02610f8776b2714f02047',
                ignoreTransformTableList: ['sys_atf_test', 'sys_atf_step', 'sys_variable_value'],
            },
        })

        const transformedXMLpath = path.resolve(__dirname, 'atf', 'incoming', 'update')
        const result = await project.transform(transformedXMLpath)
        expect(result.changedFiles).toHaveLength(1)
        const sourceFiles = result.changedFiles.map((file) => file.getName())
        expect(sourceFiles).toContain('sys_script_aa65002f07426110f736e28f69d300f4.now.ts')
    })

    test(`DEF0656050: Preserve the ignored files if requested during transform`, async () => {
        const vol = new memfs.Volume()
        const mfs = memfs.createFsFromVolume(vol)

        const project = new Project({
            fileSystem: mfs as FileSystem,
            rootDir: '/',
            config: {
                scope: 'x_test',
                scopeId: Array(32).fill('1').join(''),
                ignoreTransformTableList: ['sys_user_role'],
            },
        })

        const transformedXMLpath: File[] = [
            {
                path: '/temp/update/sys_script.xml',
                content: `<?xml version="1.0" encoding="UTF-8"?><record_update sys_domain="global" table="sys_script">
    <sys_script action="INSERT_OR_UPDATE">
        <abort_action>false</abort_action>
        <access/>
        <action_delete>false</action_delete>
        <action_insert>false</action_insert>
        <action_query>false</action_query>
        <action_update>true</action_update>
        <active>true</active>
        <add_message>true</add_message>
        <advanced>false</advanced>
        <change_fields>false</change_fields>
        <client_callable>false</client_callable>
        <collection>bad_table_2</collection>
        <condition/>
        <description/>
        <execute_function>false</execute_function>
        <filter_condition/>
        <is_rest>false</is_rest>
        <message><![CDATA[<p>message</p>]]></message>
        <name>Non Script BR</name>
        <order>100</order>
        <priority/>
        <rest_method/>
        <rest_method_text/>
        <rest_service/>
        <rest_service_text/>
        <rest_variables/>
        <role_conditions>admin, other</role_conditions>
        <script/>
        <sys_class_name>sys_script</sys_class_name>
        <sys_created_by>maint</sys_created_by>
        <sys_created_on>2024-01-25 20:14:39</sys_created_on>
        <sys_domain>global</sys_domain>
        <sys_domain_path>/</sys_domain_path>
        <sys_id>0eaa957fcb158f718c62c57c4e03363e</sys_id>
        <sys_mod_count>1</sys_mod_count>
        <sys_name>Non Script BR</sys_name>
        <sys_overrides/>
        <sys_package display_value="business-rule-app" source="x_1234_br">fc1b5713c3db3110d6489a038a40dd85</sys_package>
        <sys_policy/>
        <sys_scope display_value="business-rule-app">fc1b5713c3db3110d6489a038a40dd85</sys_scope>
        <sys_update_name>sys_script_0eaa957fcb158f718c62c57c4e03363e</sys_update_name>
        <sys_updated_by>admin</sys_updated_by>
        <sys_updated_on>2024-01-25 20:22:06</sys_updated_on>
        <template/>
        <when>after</when>
    </sys_script>
    <sys_translated_text action="delete_multiple" query="documentkey=0eaa957fcb158f718c62c57c4e03363e"/>
</record_update>
`,
            },
            {
                path: '/temp/update/sys_user_role.xml',
                content: `<?xml version="1.0" encoding="UTF-8"?><record_update table="sys_user_role">
    <sys_user_role action="INSERT_OR_UPDATE">
        <assignable_by/>
        <can_delegate>true</can_delegate>
        <description/>
        <elevated_privilege>false</elevated_privilege>
        <grantable>true</grantable>
        <includes_roles/>
        <name>sn_example.user</name>
        <requires_subscription>-1</requires_subscription>
        <scoped_admin>false</scoped_admin>
        <suffix>user</suffix>
        <sys_class_name>sys_user_role</sys_class_name>
        <sys_created_by>maint</sys_created_by>
        <sys_created_on>2023-07-26 00:16:08</sys_created_on>
        <sys_id>3a7b6c415310311011d5ddeeff7b1247</sys_id>
        <sys_mod_count>0</sys_mod_count>
        <sys_name>sn_example.user</sys_name>
        <sys_package display_value="Example" source="sn_example">8d0b20815310311011d5ddeeff7b1242</sys_package>
        <sys_policy/>
        <sys_scope display_value="Example">8d0b20815310311011d5ddeeff7b1242</sys_scope>
        <sys_update_name>sys_user_role_3a7b6c415310311011d5ddeeff7b1247</sys_update_name>
        <sys_updated_by>maint</sys_updated_by>
        <sys_updated_on>2023-07-26 00:16:08</sys_updated_on>
    </sys_user_role>
</record_update>
`,
            },
        ]
        const result = await project.transform(transformedXMLpath)
        expect(result.changedFiles).toHaveLength(1)
        const sourceFiles = result.changedFiles.map((file) => file.getName())
        expect(sourceFiles).toContain('sys_script.now.ts')
        project.save()
        expect(mfs.existsSync('/metadata/update/sys_user_role.xml')).toBeTruthy()
    })
})
