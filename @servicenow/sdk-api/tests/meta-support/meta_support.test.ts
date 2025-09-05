import { path } from '@servicenow/sdk-build-core'
import { Project } from '../../src'

describe('$meta support', () => {
    test('Writes metadata to update folder by default', async () => {
        const project = new Project({ rootDir: path.resolve(__dirname, 'app') })
        expect(await project.getDiagnostics()).toHaveLength(0)

        const output = (await project.getOutput()).map((f) =>
            path.relative(project.resolvePath(project.getConfig().appOutputDir), f.path)
        )

        const expectedOutput = [
            'scope/sys_app_11111111111111111111111111111111.xml',
            'dictionary/x_meta_demo.xml',
            'update/sys_module_77c2324fbf3e411d8ebf16ebbac3d98f.xml',
            'update/sys_module_77c2324fbf3e411d8ebf16ebbac12345.xml',
            'update/sys_ui_list_08a561b548b545e39d87cf84c3c3336c.xml',
            'update/sys_user_role_d828761722b44b65b0667ce769bfb065.xml',
            'update/sys_security_acl_55ac0d07b5f145e7a468e3dbb8fced2c.xml',
            'update/sys_security_acl_role_e33854c492b64320a5ab01d3ee7e9aa2.xml',
            'update/sys_app_category_ec5310a658594bed9d0ff00da3d83b53.xml',
            'update/sys_app_application_52f492d8046e48279aa660d38db06fdc.xml',
            'update/sys_user_preference_60854325ca804219baef7eb180f9d7ff.xml',
            'update/sys_scope_privilege_abf0aeb947fe4fcc9247b13f0f165f95.xml',
            'update/sys_script_503c45f163834333b9bde54ceb3ed385.xml',
            'update/sys_script_client_40d145bffd224a09f6c60a7676d985e6.xml',
            'update/sys_properties_de635082113f4d2c92ea802f76baf07f.xml',
            'unload.demo/sys_ui_list_aad52b5190234921b3738acd883b0b7e.xml',
            'unload.demo/sys_user_role_6973d86e07c44a1481f0b91cc7b29149.xml',
            'unload.demo/sys_security_acl_b01cab92b88c4e9c90a6d06f64da8055.xml',
            'unload.demo/sys_security_acl_role_482580aaa7f34d32b99b21d59aa3649e.xml',
            'unload.demo/sys_app_category_9f88de38e56c43e8bcddde0b2e9adab5.xml',
            'unload.demo/sys_app_application_c962aa190a2f43d9a051026f9429202e.xml',
            'unload.demo/sys_user_preference_64bbead3e67448e6830a7fb336551a0f.xml',
            'unload.demo/sys_scope_privilege_c1137e8f07be46008352a1cc9f602e8d.xml',
            'unload.demo/sys_script_e9d924ec215849e98479542691c144ab.xml',
            'unload.demo/sys_script_client_9021f7f6e9174ceb827034bf2b0b1406.xml',
            'unload.demo/sys_properties_0cd7bf4e17ad452b9f3db93a36cae613.xml',
            'unload/sys_user_role_d6360f521bed45d6a25ed2baa3a64ac3.xml',
            'unload/sys_security_acl_76f9d60e03ad4ff1b119b5b149a9d3af.xml',
            'unload/sys_security_acl_role_f4f54c0cbd524a41875fd7f1194bf9b8.xml',
            'author_elective_update/sys_dictionary_24ec18a57dff4394a40ecca7b36a591e.xml',
            'author_elective_update/sys_dictionary_5a1155018c8c4e8c84699458fbc05571.xml',
            'author_elective_update/sys_dictionary_937b44009788480d93d52a9cc2c78158.xml',
            'author_elective_update/sys_db_object_bbb64921542446c7a315a4d293c599ae.xml',
        ]

        expect(output).toHaveLength(expectedOutput.length)
        expect(output).toEqual(expect.arrayContaining(expectedOutput))
    })

    test('Updates to businessrule shouldnt replace $meta property', async () => {
        const project = new Project({ rootDir: path.resolve(__dirname, 'app') })
        project.addFile({
            path: 'index.now.ts',
            content: `
                     import { BusinessRule } from '@servicenow/sdk/core'

BusinessRule({
    $id: Now.ID['d3c202d92e434edab6cd70e54654204e'],
    name: 'TestBR',
    table: 'incident',
    description: 'cool description',
    script: 'function some(){}',
    when: 'before',
    action: [],
    $meta: {
        installMethod: 'first install',
    }
})`,
        })

        const { changedFiles: files } = await project.transform({
            path: 'business_rule.xml',
            content: `
<?xml version="1.0"?>
<record_update>
  <sys_script action="INSERT_OR_UPDATE">
    <sys_id>d3c202d92e434edab6cd70e54654204e</sys_id>
    <sys_scope display_value="x_example_app">2f8400eb07426110f736e28f69d3017a</sys_scope>
    <abort_action>false</abort_action>
    <access>package_private</access>
    <action_delete>false</action_delete>
    <action_insert>false</action_insert>
    <action_query>false</action_query>
    <action_update>false</action_update>
    <active>true</active>
    <add_message>false</add_message>
    <advanced>true</advanced>
    <change_fields>false</change_fields>
    <client_callable>false</client_callable>
    <collection>incident</collection>
    <condition/>
    <description>cool description</description>
    <execute_function>false</execute_function>
    <filter_condition/>
    <is_rest>true</is_rest>
    <message/>
    <name>TestBR</name>
    <order>100</order>
    <priority>100</priority>
    <rest_method/>
    <rest_method_text/>
    <rest_service/>
    <rest_service_text/>
    <rest_variables/>
    <role_conditions/>
    <script><![CDATA[function some(){}]]></script>
    <sys_policy/>
    <template/>
    <when>before</when>
  </sys_script>
</record_update>
`,
        })

        const brFile1 = files.find((f) => f.getPath().endsWith('index.now.ts'))
        expect(brFile1?.getContent()).toBe(`import { BusinessRule } from '@servicenow/sdk/core'

BusinessRule({
    $id: Now.ID['d3c202d92e434edab6cd70e54654204e'],
    name: 'TestBR',
    table: 'incident',
    description: 'cool description',
    script: 'function some(){}',
    when: 'before',
    action: [],
    $meta: {
        installMethod: 'first install',
    },
    rest: {
        webService: true,
    },
})
`)
    })

    test('Updates to record shouldnt replace $meta property', async () => {
        const project = new Project({ rootDir: path.resolve(__dirname, 'app') })
        project.addFile({
            path: 'index.now.ts',
            content: `import { Record } from '@servicenow/sdk/core'

Record({
    $id: '5fad4bc845e04ba9b72156c409ed877a',
    table: 'sys_ux_app_route',
    data: {
        app_config: '65d8a2df53112110a40fddeeff7b1240',
        name: 'name',
        description: 'description',
        interoperable: 'false',
        route_type: 'route',
    },
    $meta: {
        installMethod: 'demo',
    },
})`,
        })

        const { changedFiles: files } = await project.transform({
            path: 'sys_ux_app_route.xml',
            content: `
<?xml version="1.0"?>
<record_update>
  <sys_ux_app_route action="INSERT_OR_UPDATE">
    <sys_id>5fad4bc845e04ba9b72156c409ed877a</sys_id>
    <sys_scope display_value="x_example_app">2f8400eb07426110f736e28f69d3017a</sys_scope>
    <app_config>65d8a2df53112110a40fddeeff7b1240</app_config>
    <description>description</description>
    <interoperable>false</interoperable>
    <name>name</name>
    <route_type>route updated</route_type>
  </sys_ux_app_route>
</record_update>
`,
        })

        const routeFile = files.find((f) => f.getPath().endsWith('index.now.ts'))
        expect(routeFile?.getContent()).toBe(`import { Record } from '@servicenow/sdk/core'

Record({
    $id: '5fad4bc845e04ba9b72156c409ed877a',
    table: 'sys_ux_app_route',
    data: {
        app_config: '65d8a2df53112110a40fddeeff7b1240',
        name: 'name',
        description: 'description',
        interoperable: 'false',
        route_type: 'route updated',
    },
    $meta: {
        installMethod: 'demo',
    },
})
`)
    })
})
