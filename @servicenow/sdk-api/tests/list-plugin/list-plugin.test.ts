import { createProject, validateDiagnostic, xml } from '../test-utils'
import { Project } from '../../src'
import { GUID, path, ts } from '@servicenow/sdk-build-core'

const SCOPE = 'x_list_test'
const project = createProject({ config: { scope: SCOPE, scopeId: '11111111111111111111111111111111' } })

describe('List plugin', () => {
    describe('Diagnostics', () => {
        test('hint diagnostic created when there is use of snake case in List', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })
            project.addFile({
                path: 'index.now.ts',
                content: `import { default_view, List } from '@servicenow/sdk/core'

List({
    view: default_view,
    table: 'task',
    columns: [
        'state',
        { element: 'active', minValue: true, maxValue: false, average_value: true },
    ],
})`,
            })
            const diagnostics = await project.getDiagnostics()
            expect(diagnostics).toHaveLength(1)
            validateDiagnostic(
                diagnostics,
                ts.SyntaxKind.TrueKeyword,
                `The property 'average_value' is deprecated, use 'averageValue' instead.`
            )
        })
    })

    describe('Fluent to XML', () => {
        function fileNameOf(p: string): string {
            return p.substring(p.lastIndexOf('/') + 1)
        }

        test('simple list', async () => {
            const file = project.addFile({
                path: 'list.now.ts',
                content: `import { default_view, List } from '@servicenow/sdk/core'

List({
    view: default_view,
    table: 'task',
    columns: ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'],
})
`,
            })

            const listId = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: 'Default view',
                sys_domain: 'global',

                // Intentionally using a mix of nullish values to make sure they're handled the same
                parent: '',
                relationship: undefined,
                element: null,
            })

            const elementIds = Object.fromEntries(
                ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'].map(
                    (element) => [
                        element,
                        project.registerCoalesceId('sys_ui_list_element', { list_id: listId, element }),
                    ]
                )
            )

            expect(await project.getDiagnostics()).toHaveLength(0)

            const output = await file.getOutput()
            const listOutput = output.find((f) => f.path.endsWith(`sys_ui_list_${listId}.xml`))

            expect(listOutput).toBeDefined()
            expect(listOutput.content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">${Object.entries(elementIds)
      .map(
          ([element, id], idx) => xml`\n    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${id}</sys_id>
      <list_id display_value="task" name="task" view="Default view" sys_domain="global" element="NULL" relationship="NULL" parent="NULL">${listId}</list_id>
      <element>${element}</element>
      <position>${idx}</position>
    </sys_ui_list_element>`
      )
      .join('')}
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="NULL">Default view</view>
      <name>task</name>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)
        })

        test('Deprecated $id is allowed', async () => {
            const file = project.addFile({
                path: 'list.now.ts',
                content: `import { default_view, List } from '@servicenow/sdk/core'

List({
    $id: '12345',
    view: default_view,
    table: 'task',
    columns: ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'],
})
`,
            })

            const diagnostics = await file.getDiagnostics()
            expect(diagnostics.map((d) => d.message)).toHaveLength(0)
        })

        test('elements can specify optional properties', async () => {
            const file = project.addFile({
                path: 'list.now.ts',
                content: `import { default_view, List } from '@servicenow/sdk/core'

List({
    view: default_view,
    table: 'task',
    columns: [
        'state',
        { element: 'active', minValue: true, maxValue: false, averageValue: true },
    ],
})
`,
            })

            const listId = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: 'Default view',
                sys_domain: 'global',
                parent: '',
                relationship: '',
                element: '',
            })

            const stateId = project.registerCoalesceId('sys_ui_list_element', { list_id: listId, element: 'state' })
            const activeId = project.registerCoalesceId('sys_ui_list_element', { list_id: listId, element: 'active' })

            expect(await project.getDiagnostics()).toHaveLength(0)
            const output = await file.getOutput()

            expect(fileNameOf(output[0].path)).toBe(`sys_ui_list_${listId}.xml`)
            expect(output[0].content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">
    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${stateId}</sys_id>
      <list_id display_value="task" name="task" view="Default view" sys_domain="global" element="NULL" relationship="NULL" parent="NULL">${listId}</list_id>
      <element>state</element>
      <position>0</position>
    </sys_ui_list_element>
    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${activeId}</sys_id>
      <list_id display_value="task" name="task" view="Default view" sys_domain="global" element="NULL" relationship="NULL" parent="NULL">${listId}</list_id>
      <element>active</element>
      <position>1</position>
      <min_value>true</min_value>
      <max_value>false</max_value>
      <average_value>true</average_value>
    </sys_ui_list_element>
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="NULL">Default view</view>
      <name>task</name>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)
        })

        test('create xml from list with custom view', async () => {
            const viewId = 'fff008fa6f520dd523495ea808c9efe3'
            const file = project.addFile({
                path: 'list.now.ts',
                content: `
import { List } from '@servicenow/sdk/core'
import { Record } from '@servicenow/sdk/core'

// @fluent-ignore to avoid the "We recommend using the List API" diagnostic
const llama_task_view_1 = Record({
    table: 'sys_ui_view',
    $id: '${viewId}',
    data: {
        name: 'llama_task_view_1',
        title: 'llama_task_view_1',
    },
})

List({
    view: llama_task_view_1,
    table: 'task',
    columns: ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'],
})
`,
            })

            project.registerCoalesceId('sys_ui_view', { name: 'llama_task_view_1' }, viewId)
            const listId = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: viewId,
                sys_domain: 'global',
                parent: '',
                relationship: '',
                element: '',
            })

            const elementIds = Object.fromEntries(
                ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'].map(
                    (element) => [
                        element,
                        project.registerCoalesceId('sys_ui_list_element', { list_id: listId, element }),
                    ]
                )
            )

            expect((await project.getDiagnostics()).map((d) => d.message)).toHaveLength(0)
            const output = await file.getOutput()
            expect(output).toHaveLength(2)

            const listRecord = output.find((f) => f.path.endsWith(`sys_ui_list_${listId}.xml`))
            expect(listRecord).toBeDefined()
            expect(listRecord.content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">${Object.entries(elementIds)
      .map(
          ([element, id], idx) => xml`\n    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${id}</sys_id>
      <list_id display_value="task" name="task" view="${viewId}" sys_domain="global" element="NULL" relationship="NULL" parent="NULL">${listId}</list_id>
      <element>${element}</element>
      <position>${idx}</position>
    </sys_ui_list_element>`
      )
      .join('')}
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="llama_task_view_1">${viewId}</view>
      <name>task</name>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)
        })

        test('create xml from list with custom view name', async () => {
            const viewId = 'fff008fa6f520dd523495ea808c9efe4'
            const file = project.addFile({
                path: 'list.now.ts',
                content: `
import { List } from '@servicenow/sdk/core'
import { Record } from '@servicenow/sdk/core'

// @fluent-ignore to avoid the "We recommend using the List API" diagnostic
Record({
    table: 'sys_ui_view',
    $id: '${viewId}',
    data: {
        name: 'llama_task_view_2',
        title: 'llama_task_view_2',
    },
})

List({
    view: 'llama_task_view_2',
    table: 'task',
    columns: ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'],
})
`,
            })

            project.registerCoalesceId('sys_ui_view', { name: 'llama_task_view_2' }, viewId)
            const listId = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: viewId,
                sys_domain: 'global',
                parent: '',
                relationship: '',
                element: '',
            })

            const elementIds = Object.fromEntries(
                ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'].map(
                    (element) => [
                        element,
                        project.registerCoalesceId('sys_ui_list_element', { list_id: listId, element }),
                    ]
                )
            )

            expect((await project.getDiagnostics()).map((d) => d.message)).toHaveLength(0)
            const output = await file.getOutput()
            expect(output).toHaveLength(2)

            const listRecord = output.find((f) => f.path.endsWith(`sys_ui_list_${listId}.xml`))
            expect(listRecord).toBeDefined()
            expect(listRecord.content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">${Object.entries(elementIds)
      .map(
          ([element, id], idx) => xml`\n    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${id}</sys_id>
      <list_id display_value="task" name="task" view="${viewId}" sys_domain="global" element="NULL" relationship="NULL" parent="NULL">${listId}</list_id>
      <element>${element}</element>
      <position>${idx}</position>
    </sys_ui_list_element>`
      )
      .join('')}
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="llama_task_view_2">${viewId}</view>
      <name>task</name>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)
        })

        test('create xml from list for related list', async () => {
            const relationshipId = project.registerExplicitId('sys_relationship', 'task-type')
            const file = project.addFile({
                path: 'list.now.ts',
                content: `
import { default_view, List, Record } from '@servicenow/sdk/core'

export const taskType = Record({
    $id: Now.ID['task-type'],
    table: 'sys_relationship',
    data: {
        advanced: false,
        basic_apply_to: 'x_example_app_cs_table',
        basic_query_from: 'x_example_app_to_do',
        name: 'Tasks',
        simple_reference: false,
        sys_name: 'Tasks',
        query_with: "current.addQuery('type', parent.task)",
    },
})

List({
    view: default_view,
    table: 'task',
    columns: ['comments'],
    parent: 'incident',
    relationship: taskType,
})

List({
    view: default_view,
    table: 'task',
    columns: ['comments'],
})

List({
    view: default_view,
    table: 'task',
    columns: ['comments'],
    relationship: taskType,
})

List({
    view: default_view,
    table: 'task',
    columns: ['comments'],
    parent: 'incident',
})
`,
            })

            const listId1 = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: 'Default view',
                sys_domain: 'global',
                parent: 'incident',
                relationship: relationshipId,
                element: '',
            })

            const listId2 = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: 'Default view',
                sys_domain: 'global',
                parent: '',
                relationship: '',
                element: '',
            })

            const listId3 = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: 'Default view',
                sys_domain: 'global',
                parent: '',
                relationship: relationshipId,
                element: '',
            })

            const listId4 = project.registerCoalesceId('sys_ui_list', {
                name: 'task',
                view: 'Default view',
                sys_domain: 'global',
                parent: 'incident',
                relationship: '',
                element: '',
            })

            const commentsId1 = project.registerCoalesceId('sys_ui_list_element', {
                list_id: listId1,
                element: 'comments',
            })

            const commentsId2 = project.registerCoalesceId('sys_ui_list_element', {
                list_id: listId2,
                element: 'comments',
            })

            const commentsId3 = project.registerCoalesceId('sys_ui_list_element', {
                list_id: listId3,
                element: 'comments',
            })

            const commentsId4 = project.registerCoalesceId('sys_ui_list_element', {
                list_id: listId4,
                element: 'comments',
            })

            expect(await project.getDiagnostics()).toHaveLength(0)
            const output = await file.getOutput()
            expect(output).toHaveLength(5)

            const listRecord1 = output.find((f) => f.path.endsWith(`sys_ui_list_${listId1}.xml`))
            expect(listRecord1).toBeDefined()
            expect(listRecord1.content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">
    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${commentsId1}</sys_id>
      <list_id display_value="task" name="task" view="Default view" sys_domain="global" element="NULL" relationship="${relationshipId}" parent="incident">${listId1}</list_id>
      <element>comments</element>
      <position>0</position>
    </sys_ui_list_element>
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId1}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="NULL">Default view</view>
      <name>task</name>
      <parent>incident</parent>
      <relationship>${relationshipId}</relationship>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)

            const listRecord2 = output.find((f) => f.path.endsWith(`sys_ui_list_${listId2}.xml`))
            expect(listRecord2).toBeDefined()
            expect(listRecord2.content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">
    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${commentsId2}</sys_id>
      <list_id display_value="task" name="task" view="Default view" sys_domain="global" element="NULL" relationship="NULL" parent="NULL">${listId2}</list_id>
      <element>comments</element>
      <position>0</position>
    </sys_ui_list_element>
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId2}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="NULL">Default view</view>
      <name>task</name>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)

            const listRecord3 = output.find((f) => f.path.endsWith(`sys_ui_list_${listId3}.xml`))
            expect(listRecord3).toBeDefined()
            expect(listRecord3.content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">
    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${commentsId3}</sys_id>
      <list_id display_value="task" name="task" view="Default view" sys_domain="global" element="NULL" relationship="${relationshipId}" parent="NULL">${listId3}</list_id>
      <element>comments</element>
      <position>0</position>
    </sys_ui_list_element>
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId3}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="NULL">Default view</view>
      <name>task</name>
      <relationship>${relationshipId}</relationship>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)

            const listRecord4 = output.find((f) => f.path.endsWith(`sys_ui_list_${listId4}.xml`))
            expect(listRecord4).toBeDefined()
            expect(listRecord4.content).toEqual(xml`<?xml version="1.0"?>
<record_update>
  <sys_ui_list table="task">
    <sys_ui_list_element action="INSERT_OR_UPDATE">
      <sys_id>${commentsId4}</sys_id>
      <list_id display_value="task" name="task" view="Default view" sys_domain="global" element="NULL" relationship="NULL" parent="incident">${listId4}</list_id>
      <element>comments</element>
      <position>0</position>
    </sys_ui_list_element>
    <sys_ui_list action="INSERT_OR_UPDATE">
      <sys_id>${listId4}</sys_id>
      <sys_scope display_value="x_list_test">11111111111111111111111111111111</sys_scope>
      <view name="NULL">Default view</view>
      <name>task</name>
      <parent>incident</parent>
    </sys_ui_list>
  </sys_ui_list>
</record_update>`)
        })
    })

    describe('XML to Fluent', () => {
        test('basic', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })

            const { changedFiles } = await project.transform('list-basic.xml')
            expect(changedFiles).toHaveLength(1)
            const newFile = changedFiles[0]
            expect(newFile).toBeDefined()
            expect(newFile.getPath()).toBe(path.join(project.getRootDir(), 'src', 'generated', 'list-basic.now.ts'))
            expect(newFile.getContent()).toBe(`import { List, default_view } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: default_view,
    columns: ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'],
})
`)
        })

        test('basic-with-properties', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })

            project.addFile({
                path: 'list.now.ts',
                content: `import { default_view, List } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: default_view,
    columns: [
        { element: 'state' },
        { element: 'active' },
        'assigned_to.active', 'activity_due', 'work_start', 'work_end'
    ],
})
`,
            })

            const { changedFiles } = await project.transform('list-basic.xml')
            expect(changedFiles).toHaveLength(1)
            const newFile = changedFiles[0]
            expect(newFile).toBeDefined()
            expect(newFile.getPath()).toBe(path.join(project.getRootDir(), 'list.now.ts'))
            expect(newFile.getContent()).toBe(`import { default_view, List } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: default_view,
    columns: ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'],
})
`)
        })

        test('element-with-optional-fields', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })

            const { changedFiles } = await project.transform('list-element-optional-fields.xml')
            expect(changedFiles).toHaveLength(1)
            const newFile = changedFiles[0]
            expect(newFile).toBeDefined()
            expect(newFile.getPath()).toBe(
                path.join(project.getRootDir(), 'src', 'generated', 'list-element-optional-fields.now.ts')
            )
            expect(newFile.getContent()).toBe(`import { List, default_view } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: default_view,
    columns: [
        {
            element: 'state',
            averageValue: true,
            maxValue: true,
            minValue: true,
            sum: true,
        },
    ],
})
`)
        })

        test('create with parent', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })

            const { changedFiles } = await project.transform('list-parent.xml')
            expect(changedFiles).toHaveLength(1)
            const newFile = changedFiles[0]
            expect(newFile).toBeDefined()
            expect(newFile.getPath()).toBe(path.join(project.getRootDir(), 'src', 'generated', 'list-parent.now.ts'))
            expect(newFile.getContent()).toBe(`import { List, default_view } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: default_view,
    parent: 'incident',
    columns: ['comments'],
})
`)
        })

        test('create with relationship', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })

            const { changedFiles } = await project.transform(['list-relationship.xml', 'sys_relationship.xml'])
            expect(changedFiles).toHaveLength(2)
            // Second file is the relationship; we'll ignore it in this test
            const newFile = changedFiles[0]
            expect(newFile).toBeDefined()
            expect(newFile.getPath()).toBe(
                path.join(project.getRootDir(), 'src', 'generated', 'list-relationship.now.ts')
            )
            expect(newFile.getContent()).toBe(`import { List, default_view } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: default_view,
    relationship: '617b3e2fa3a77110a6251d6ee31e6172',
    columns: ['comments'],
})
`)
        })

        test('create with parent and relationship', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })

            const { changedFiles } = await project.transform(['list-parent-relationship.xml', 'sys_relationship.xml'])
            expect(changedFiles).toHaveLength(2)
            // Second file is the relationship; we'll ignore it in this test
            const newFile = changedFiles[0]
            expect(newFile).toBeDefined()
            expect(newFile.getPath()).toBe(
                path.join(project.getRootDir(), 'src', 'generated', 'list-parent-relationship.now.ts')
            )
            expect(newFile.getContent()).toBe(`import { List, default_view } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: default_view,
    parent: 'incident',
    relationship: '617b3e2fa3a77110a6251d6ee31e6172',
    columns: ['comments'],
})
`)
        })

        test('create with new view and list', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })

            const { changedFiles } = await project.transform(['list-with-other-view.xml', 'sys_ui_view.xml'])
            expect(changedFiles).toHaveLength(2)
            // Second file is the view; we'll ignore it in this test
            const newFile = changedFiles.find((f) => f.getPath().endsWith('list-with-other-view.now.ts'))
            expect(newFile).toBeDefined()
            expect(newFile.getPath()).toBe(
                path.join(project.getRootDir(), 'src', 'generated', 'list-with-other-view.now.ts')
            )
            expect(newFile.getContent()).toBe(`import { List } from '@servicenow/sdk/core'

List({
    table: 'task',
    view: 'llama_task_view_1',
    columns: ['state', 'active', 'assigned_to.active', 'activity_due', 'work_start', 'work_end', 'comments'],
})
`)
        })

        test('delete', async () => {
            const project = new Project({ rootDir: path.resolve(__dirname, 'project') })
            const listFile = project.addFile({
                path: 'list.now.ts',
                content: `
import { Record } from '@servicenow/sdk/core'
import { List } from '@servicenow/sdk/core'

const llama_task_view_2 = Record({
    table: 'sys_ui_view',
    $id: '837e9baa0965b49fe68ec64318e92205',
    data: {
        name: 'llama_task_view_2',
        title: 'llama_task_view_2',
    },
})

List({
    table: 'task',
    view: llama_task_view_2,
    columns: ['number', 'active', 'activity_due', 'approval', 'approval_set', 'assigned_to'],
})
`,
            })

            const { changedFiles } = await project.transform('list-delete.xml')
            expect(changedFiles).toHaveLength(1)
            expect(changedFiles[0].getPath()).toBe(listFile.getPath())
            expect(changedFiles[0].getContent()).toBe(`import { Record } from '@servicenow/sdk/core'

Record({
    table: 'sys_ui_view',
    $id: '837e9baa0965b49fe68ec64318e92205',
    data: {
        name: 'llama_task_view_2',
        title: 'llama_task_view_2',
    },
})
`)
        })
    })

    test('Old explicit keys should be migrated to coalesce keys', async () => {
        const project = new Project()
        const listId = GUID()

        project.getFile('src/fluent/generated/keys.ts').setContent(`import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    'abc': {
                        table: 'sys_ui_list'
                        id: '${listId}'
                    }
                }
            }
        }
    }
}`)

        project.addFile({
            path: 'src/fluent/list.now.ts',
            content: `import { List } from '@servicenow/sdk/core'

List({
    $id: Now.ID['abc'],
    table: 'task',
    view: 'itom',
    columns: []
})`,
        })

        await project.getRecords()
        const keys = project.getKeys().getValue()
        expect(keys.explicit['abc']).toBeFalsy()
        expect(keys.composite).toHaveLength(1)
        expect(keys.composite[0]).toMatchObject({
            table: 'sys_ui_list',
            id: listId,
            key: {
                name: 'task',
                view: { key: { name: 'itom' } },
                sys_domain: 'global',
                element: 'NULL',
                relationship: 'NULL',
                parent: 'NULL',
            },
        })
    })
})
