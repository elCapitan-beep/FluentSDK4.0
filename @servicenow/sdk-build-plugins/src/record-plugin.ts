import { CallExpressionShape, Plugin } from '@servicenow/sdk-build-core'
import { unloadBuilder } from '@servicenow/sdk-build-core'
import { NowIdShape } from './now-id-plugin'
import {
    Acl,
    ApplicationMenu,
    BusinessRule,
    CrossScopePrivilege,
    Property,
    Role,
    Test,
    UserPreference,
} from '@servicenow/sdk-core/runtime/app'
import {
    SPWidget,
    SPAngularProvider,
    SPWidgetDependency,
    CssInclude,
    JsInclude,
} from '@servicenow/sdk-core/runtime/service-portal'
import { ClientScript } from '@servicenow/sdk-core/runtime/clientscript'
import { ScriptAction, ScriptInclude } from '@servicenow/sdk-core/runtime/sys'
import { List } from '@servicenow/sdk-core/runtime/ui'
import { Table } from '@servicenow/sdk-core/runtime/db'
import { RestApi } from '@servicenow/sdk-core/runtime/rest'
import { UiAction, UiPage } from '@servicenow/sdk-core/runtime/ui'

export const RecordPlugin = Plugin.create({
    name: 'RecordPlugin',
    records: {
        '*': {
            toShape(record) {
                return {
                    success: true,
                    value: new CallExpressionShape({
                        source: record,
                        callee: 'Record',
                        args: [
                            {
                                $id: NowIdShape.from(record),
                                table: record.getTable(),
                                data: record.transform(
                                    ({ $ }) =>
                                        Object.fromEntries(
                                            record
                                                .keys()
                                                .map((key) => [key, record.get(key).isString() ? $.def('') : $])
                                        ) //to avoid writing empty string values to the code
                                ),
                            },
                        ],
                    }),
                }
            },
            toFile(record, { config }) {
                const recordBuilder = unloadBuilder(config)
                const table = record.getTable()
                const guid = record.getId().getValue()
                const builder = recordBuilder.record(record)

                record
                    .entries()
                    .sort(([a], [b]) => a.localeCompare(b)) // Sort keys to make outputs more deterministic
                    .forEach(([prop, shape]) => builder.field(prop, shape))

                return {
                    success: true,
                    value: {
                        name: `${table}_${guid}.xml`,
                        category: record.getInstallCategory(),
                        content: recordBuilder.end(),
                    },
                }
            },
        },
    },
    shapes: [
        {
            shape: CallExpressionShape,
            fileTypes: ['fluent'],
            toRecord(callExpression, { factory, diagnostics }) {
                if (callExpression.getCallee() !== 'Record') {
                    return { success: false }
                }

                const record = callExpression.getArgument(0).asObject()
                const table = record.get('table').asString().getValue()
                const tableOwningPlugin = TableOwnership[table]
                if (tableOwningPlugin) {
                    diagnostics.hint(
                        callExpression,
                        `For a better experience, consider using the ${tableOwningPlugin} API`
                    )
                }
                return {
                    success: true,
                    value: factory.createRecord({
                        source: callExpression,
                        table,
                        explicitId: record.get('$id'),
                        properties: record.get('data').asObject(),
                    }),
                }
            },
        },
    ],
    files: [
        {
            matcher: /\.xml$/,
            toRecord(file, { parser, logger }) {
                try {
                    const [first, ...rest] = parser.parsePayload(file)

                    if (!first) {
                        return { success: false }
                    }

                    return {
                        success: true,
                        value: first.with(...rest),
                    }
                } catch (e) {
                    logger.debug(e)
                    return { success: false }
                }
            },
        },
    ],
})

export const TableOwnership = {
    sys_security_acl: Acl.name,
    sys_security_acl_role: Acl.name,
    sys_app_application: ApplicationMenu.name,
    sys_script: BusinessRule.name,
    sys_script_client: ClientScript.name,
    sys_scope_privilege: CrossScopePrivilege.name,
    sys_ui_list_element: List.name,
    sys_ui_list: List.name,
    sys_properties: Property.name,
    sys_user_role: Role.name,
    sys_user_role_contains: Role.name,
    sys_script_include: ScriptInclude.name,
    sp_widget: SPWidget.name,
    m2m_sp_widget_dependency: SPWidget.name,
    m2m_sp_ng_pro_sp_widget: SPWidget.name,
    sp_ng_template: SPWidget.name,
    sp_dependency: SPWidgetDependency.name,
    m2m_sp_dependency_css_include: SPWidgetDependency.name,
    m2m_sp_dependency_js_include: SPWidgetDependency.name,
    sp_css_include: CssInclude.name,
    sp_js_include: JsInclude.name,
    sp_angular_provider: SPAngularProvider.name,
    m2m_sp_ng_pro_sp_ng_pro: SPAngularProvider.name,
    sys_atf_test: Test.name,
    sys_ws_header_map: RestApi.name,
    sys_ws_query_parameter_map: RestApi.name,
    sys_ws_definition: RestApi.name,
    sys_ws_operation: RestApi.name,
    sys_ws_version: RestApi.name,
    sys_ws_header: RestApi.name,
    sys_ws_query_parameter: RestApi.name,
    sys_user_preference: UserPreference.name,
    sys_ui_page: UiPage.name,
    sys_ui_action: UiAction.name,
    sys_ui_action_role: UiAction.name,
    sys_ui_action_view: UiAction.name,
    sysevent_script_action: ScriptAction.name,
    sys_db_object: Table.name,
    sys_dictionary: Table.name,
}
