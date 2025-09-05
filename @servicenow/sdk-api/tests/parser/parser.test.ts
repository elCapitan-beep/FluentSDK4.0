import { Project } from '../../src'
import { path } from '@servicenow/sdk-build-core'

const { parser } = new Project({ rootDir: path.resolve(__dirname, 'project') }).getContext()
describe('Parser Test Suite', () => {
    test('parses the xml provided and returns record containing table and its data', () => {
        const records = parser.parsePayload({
            path: 'test.xml',
            content:
                '<?xml version="1.0" encoding="UTF-8"?><record_update table="test_table"><test_table action="INSERT_OR_UPDATE"><sys_id>valid_sys_id</sys_id></test_table></record_update>',
        })

        expect(records).toHaveLength(1)
        const [record] = records
        expect(record).toBeDefined()
        expect(record.getTable()).toEqual('test_table')
        expect(record.getAction()).toEqual('INSERT_OR_UPDATE')
        expect(record.getId().getValue()).toEqual('valid_sys_id')
        expect(record.keys()).toHaveLength(0)
    })

    test('parses the xml containing self closing tag with attributes', () => {
        const records = parser.parsePayload({
            path: 'test.xml',
            content: `<?xml version="1.0" encoding="UTF-8"?>
<record_update table="test_table">
    <test_table action="INSERT_OR_UPDATE">
        <sys_id>valid_sys_id</sys_id>
        <some_reference display_value=""/>
    </test_table>
</record_update>`,
        })

        expect(records).toHaveLength(1)
        const [record] = records
        expect(record).toBeDefined()
        expect(record.getTable()).toEqual('test_table')
        expect(record.getAction()).toEqual('INSERT_OR_UPDATE')
        expect(record.getId().getValue()).toEqual('valid_sys_id')
        expect(record.keys()).toHaveLength(1)
        expect(record.getValue()).toStrictEqual({
            some_reference: '', //some_reference retained to update the code.
        })
    })

    test('throws error if the xml content is invalid', () => {
        expect(() => parser.parsePayload({ path: 'test.xml', content: '<root><</root>' })).toThrow()
    })

    test('throws error if xml contains invalid action', () => {
        expect(() =>
            parser.parsePayload({
                path: 'test.xml',
                content:
                    '<?xml version="1.0" encoding="UTF-8"?><record_update table="test_table"><test_table action="invalid_action"><active>true</active></test_table></record_update>',
            })
        ).toThrow()
    })

    test('parses xml without table attribute', () => {
        const records = parser.parsePayload({
            path: 'test.xml',
            content: `<?xml version="1.0"?><record_update>
                <sys_security_acl action="INSERT_OR_UPDATE">
                    <sys_id>00ba7d2629da3010fa9b17ad90076147</sys_id>
                    <sys_scope display_value="x_test">x_test01234567890123456789012345</sys_scope>
                    <name>task.description</name>
                    <active>true</active>
                    <type>record</type>
                    <operation>write</operation>
                    <decision_type>allow</decision_type>
                    <description/>
                    <local_or_existing>Local</local_or_existing>
                    <admin_overrides>true</admin_overrides>
                    <advanced>true</advanced>
                    <condition>priority=2^active=true</condition>
                    <applies_to>active=true</applies_to>
                    <script><![CDATA[gs.info("Hello")]]></script>
                    <security_attribute/>
                </sys_security_acl>
            </record_update>`,
        })

        expect(records).toHaveLength(1)
        const [record] = records
        expect(record).toBeDefined()
        expect(record.getTable()).toBe('sys_security_acl')
        expect(record.getAction()).toBe('INSERT_OR_UPDATE')
        expect(record.getId().getValue()).toBe('00ba7d2629da3010fa9b17ad90076147')
        expect(record.getValue()).toStrictEqual({
            /* sys_id: Skipped because it's an ignored field */
            /* sys_scope: Skipped because it's an ignored field */
            name: 'task.description',
            active: 'true',
            type: 'record',
            operation: 'write',
            decision_type: 'allow',
            description: '', //description retained to update the code.
            local_or_existing: 'Local',
            admin_overrides: 'true',
            advanced: 'true',
            condition: 'priority=2^active=true',
            applies_to: 'active=true',
            script: 'gs.info("Hello")',
            security_attribute: '', //security_attribute retained to update the code.
        })
    })

    test('parses xml with multiple root records', () => {
        const records = parser.parsePayload({
            path: 'test.xml',
            content: `<?xml version="1.0"?><record_update>
                <test_one action="INSERT_OR_UPDATE">
                    <sys_id>11111</sys_id>
                    <sys_scope>12345</sys_scope>
                    <value>one</value>
                </test_one>
                <test_two action="DELETE">
                    <sys_id>22222</sys_id>
                    <sys_scope>12345</sys_scope>
                    <value>two</value>
                </test_two>
                <sys_metadata_delete action="INSERT_OR_UPDATE">
                    <sys_id>33333</sys_id>
                    <content>content</content>
                </sys_metadata_delete>
            </record_update>`,
        })

        expect(records).toHaveLength(2) // sys_metadata_delete is an ignored table, so we only expect the first two records
        const [first, second] = records
        expect(first).toBeDefined()
        expect(second).toBeDefined()

        expect(first.getTable()).toEqual('test_one')
        expect(first.getAction()).toEqual('INSERT_OR_UPDATE')
        expect(first.getValue()).toStrictEqual({
            /* sys_id: Skipped because it's an ignored field */
            /* sys_scope: Skipped because it's an ignored field */
            value: 'one',
        })

        expect(second.getTable()).toEqual('test_two')
        expect(second.getAction()).toEqual('DELETE')
        expect(second.getValue()).toStrictEqual({
            /* sys_id: Skipped because it's an ignored field */
            /* sys_scope: Skipped because it's an ignored field */
            value: 'two',
        })
    })

    test('can parse a complex conditions field', () => {
        const records = parser.parsePayload({
            path: 'test.xml',
            content: `<?xml version="1.0" encoding="UTF-8"?>
    <record_update sys_domain="global" table="sys_script">
    <sys_script action="INSERT_OR_UPDATE">
        <abort_action>false</abort_action>
        <access>package_private</access>
        <action_delete>true</action_delete>
        <action_insert>true</action_insert>
        <action_query>false</action_query>
        <action_update>true</action_update>
        <active>true</active>
        <add_message>false</add_message>
        <advanced>true</advanced>
        <change_fields>false</change_fields>
        <client_callable>false</client_callable>
        <collection>sn_aia_agent_tool_m2m</collection>
        <condition/>
        <description/>
        <execute_function>false</execute_function>
        <filter_condition table="sn_aia_agent_tool_m2m">agentVALCHANGES^ORactiveVALCHANGES^ORtoolVALCHANGES^ORagentVALCHANGES^ORagentISNOTEMPTY^ORtoolISNOTEMPTY^EQ<item endquery="false" field="agent" goto="false" newquery="false" operator="VALCHANGES" or="false" value=""/>
            <item endquery="false" field="active" goto="false" newquery="false" operator="VALCHANGES" or="true" value=""/>
            <item endquery="false" field="tool" goto="false" newquery="false" operator="VALCHANGES" or="true" value=""/>
            <item endquery="false" field="agent" goto="false" newquery="false" operator="VALCHANGES" or="true" value=""/>
            <item endquery="false" field="agent" goto="false" newquery="false" operator="ISNOTEMPTY" or="true" value=""/>
            <item endquery="false" field="tool" goto="false" newquery="false" operator="ISNOTEMPTY" or="true" value=""/>
            <item endquery="true" field="" goto="false" newquery="false" operator="=" or="false" value=""/>
        </filter_condition>
        <is_rest>false</is_rest>
        <message/>
        <name>Update agent proficiency on tool edit</name>
        <order>100</order>
        <priority>100</priority>
        <rest_method/>
        <rest_method_text/>
        <rest_service/>
        <rest_service_text/>
        <rest_variables/>
        <role_conditions/>
        <script><![CDATA[// script]]></script>
        <sys_class_name>sys_script</sys_class_name>
        <sys_created_by>admin</sys_created_by>
        <sys_created_on>2024-09-29 08:57:04</sys_created_on>
        <sys_domain>global</sys_domain>
        <sys_domain_path>/</sys_domain_path>
        <sys_id>1cf78efbc3b4de10e30996cb05013107</sys_id>
        <sys_mod_count>56</sys_mod_count>
        <sys_name>Update agent proficiency on tool edit</sys_name>
        <sys_overrides/>
        <sys_package display_value="Now Assist AI Agents" source="sn_aia">32808450431302106c3603295bb8f245</sys_package>
        <sys_policy/>
        <sys_scope display_value="Now Assist AI Agents">32808450431302106c3603295bb8f245</sys_scope>
        <sys_update_name>sys_script_1cf78efbc3b4de10e30996cb05013107</sys_update_name>
        <sys_updated_by>admin</sys_updated_by>
        <sys_updated_on>2024-12-20 07:30:39</sys_updated_on>
        <template/>
        <when>after</when>
    </sys_script>
</record_update>`,
        })

        expect(records).toHaveLength(1)
        const clientScriptRecord = records[0]

        expect(clientScriptRecord.getTable()).toBe('sys_script')
        expect(clientScriptRecord.properties()['filter_condition'].getValue()).toBe(
            'agentVALCHANGES^ORactiveVALCHANGES^ORtoolVALCHANGES^ORagentVALCHANGES^ORagentISNOTEMPTY^ORtoolISNOTEMPTY^EQ'
        )
    })

    test('can parse a choice fields in nested payload', () => {
        const records = parser.parsePayload({
            path: 'test.xml',
            content: `<?xml version="1.0" encoding="UTF-8"?>
    <record_update sys_domain="global" table="sys_hub_action_type_definition">
    <sys_hub_action_type_definition action="INSERT_OR_UPDATE">
        <access>public</access>
        <acls/>
        <action_status/>
        <action_template/>
        <active>true</active>
        <annotation/>
        <attributes>{labelCacheCleanUpExecuted=true}</attributes>
        <authored_on_release_version>27000</authored_on_release_version>
        <callable_by_client_api>false</callable_by_client_api>
        <category/>
        <compiler_build/>
        <copied_from/>
        <copied_from_name/>
        <description/>
        <flow_priority/>
        <ih_action>false</ih_action>
        <internal_name>br_action</internal_name>
        <label_cache>[{"name":"{{action.variable}}","label":"action➛variable","type":"action","ref":"","reference_display":"","base_type":"choice","parent_table_name":"","column_name":"","choices":[{"label":"Label1","value":"value1","order":1},{"label":"Label2","value":"value2","order":2},{"label":"Label3","value":"value3","order":3}],"attributes":{}}]</label_cache>
        <latest_snapshot/>
        <master_snapshot/>
        <master_snapshot_digest/>
        <name>BR Action</name>
        <natlang/>
        <outputs/>
        <pre_compiled>false</pre_compiled>
        <state>draft</state>
        <sys_class_name>sys_hub_action_type_definition</sys_class_name>
        <sys_created_by>admin</sys_created_by>
        <sys_created_on>2025-07-10 17:00:29</sys_created_on>
        <sys_domain>global</sys_domain>
        <sys_domain_path>/</sys_domain_path>
        <sys_id>2a1ad653b76222103c50a863ae11a9de</sys_id>
        <sys_mod_count>2</sys_mod_count>
        <sys_name>BR Action</sys_name>
        <sys_overrides/>
        <sys_package display_value="business-rule-app" source="x_1234_br">fc1b5713c3db3110d6489a038a40dd85</sys_package>
        <sys_policy/>
        <sys_scope display_value="business-rule-app">fc1b5713c3db3110d6489a038a40dd85</sys_scope>
        <sys_update_name>sys_hub_action_type_definition_2a1ad653b76222103c50a863ae11a9de</sys_update_name>
        <sys_updated_by>admin</sys_updated_by>
        <sys_updated_on>2025-07-10 17:00:51</sys_updated_on>
        <system_level>false</system_level>
        <type/>
    </sys_hub_action_type_definition>
    <sys_choice action="delete_multiple" query="name=var__m_sys_hub_action_input_2a1ad653b76222103c50a863ae11a9de^sys_idNOT IN7b2a9a53b76222103c50a863ae11a960,f32a9a53b76222103c50a863ae11a95f,f32a9a53b76222103c50a863ae11a961"/>
    <sys_choice field="variable" table="var__m_sys_hub_action_input_2a1ad653b76222103c50a863ae11a9de">
        <sys_choice action="INSERT_OR_UPDATE">
            <dependent_value/>
            <element>variable</element>
            <hint/>
            <inactive>false</inactive>
            <label>Label2</label>
            <language>en</language>
            <name>var__m_sys_hub_action_input_2a1ad653b76222103c50a863ae11a9de</name>
            <sequence>2</sequence>
            <synonyms/>
            <sys_created_by>admin</sys_created_by>
            <sys_created_on>2025-07-10 17:00:51</sys_created_on>
            <sys_domain>global</sys_domain>
            <sys_domain_path>/</sys_domain_path>
            <sys_id>7b2a9a53b76222103c50a863ae11a960</sys_id>
            <sys_mod_count>0</sys_mod_count>
            <sys_updated_by>admin</sys_updated_by>
            <sys_updated_on>2025-07-10 17:00:51</sys_updated_on>
            <value>value2</value>
        </sys_choice>
        <sys_choice action="INSERT_OR_UPDATE">
            <dependent_value/>
            <element>variable</element>
            <hint/>
            <inactive>false</inactive>
            <label>Label1</label>
            <language>en</language>
            <name>var__m_sys_hub_action_input_2a1ad653b76222103c50a863ae11a9de</name>
            <sequence>1</sequence>
            <synonyms/>
            <sys_created_by>admin</sys_created_by>
            <sys_created_on>2025-07-10 17:00:51</sys_created_on>
            <sys_domain>global</sys_domain>
            <sys_domain_path>/</sys_domain_path>
            <sys_id>f32a9a53b76222103c50a863ae11a95f</sys_id>
            <sys_mod_count>0</sys_mod_count>
            <sys_updated_by>admin</sys_updated_by>
            <sys_updated_on>2025-07-10 17:00:51</sys_updated_on>
            <value>value1</value>
        </sys_choice>
        <sys_choice action="INSERT_OR_UPDATE">
            <dependent_value/>
            <element>variable</element>
            <hint/>
            <inactive>false</inactive>
            <label>Label3</label>
            <language>en</language>
            <name>var__m_sys_hub_action_input_2a1ad653b76222103c50a863ae11a9de</name>
            <sequence>3</sequence>
            <synonyms/>
            <sys_created_by>admin</sys_created_by>
            <sys_created_on>2025-07-10 17:00:51</sys_created_on>
            <sys_domain>global</sys_domain>
            <sys_domain_path>/</sys_domain_path>
            <sys_id>f32a9a53b76222103c50a863ae11a961</sys_id>
            <sys_mod_count>0</sys_mod_count>
            <sys_updated_by>admin</sys_updated_by>
            <sys_updated_on>2025-07-10 17:00:51</sys_updated_on>
            <value>value3</value>
        </sys_choice>
    </sys_choice>
    <sys_choice action="delete_multiple" query="name=var__m_sys_hub_action_output_2a1ad653b76222103c50a863ae11a9de"/>
</record_update>`,
        })

        expect(records).toHaveLength(4)
        const [first, choiceRecord] = records

        expect(first.getTable()).toBe('sys_hub_action_type_definition')

        expect(choiceRecord.getTable()).toBe('sys_choice')
        expect(choiceRecord.properties()['name'].getValue()).toBe(
            'var__m_sys_hub_action_input_2a1ad653b76222103c50a863ae11a9de'
        )
    })
})
