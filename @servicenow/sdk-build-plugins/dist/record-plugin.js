"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableOwnership = exports.RecordPlugin = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const sdk_build_core_2 = require("@servicenow/sdk-build-core");
const now_id_plugin_1 = require("./now-id-plugin");
const app_1 = require("@servicenow/sdk-core/runtime/app");
const service_portal_1 = require("@servicenow/sdk-core/runtime/service-portal");
const clientscript_1 = require("@servicenow/sdk-core/runtime/clientscript");
const sys_1 = require("@servicenow/sdk-core/runtime/sys");
const ui_1 = require("@servicenow/sdk-core/runtime/ui");
const db_1 = require("@servicenow/sdk-core/runtime/db");
const rest_1 = require("@servicenow/sdk-core/runtime/rest");
const ui_2 = require("@servicenow/sdk-core/runtime/ui");
exports.RecordPlugin = sdk_build_core_1.Plugin.create({
    name: 'RecordPlugin',
    records: {
        '*': {
            toShape(record) {
                return {
                    success: true,
                    value: new sdk_build_core_1.CallExpressionShape({
                        source: record,
                        callee: 'Record',
                        args: [
                            {
                                $id: now_id_plugin_1.NowIdShape.from(record),
                                table: record.getTable(),
                                data: record.transform(({ $ }) => Object.fromEntries(record
                                    .keys()
                                    .map((key) => [key, record.get(key).isString() ? $.def('') : $])) //to avoid writing empty string values to the code
                                ),
                            },
                        ],
                    }),
                };
            },
            toFile(record, { config }) {
                const recordBuilder = (0, sdk_build_core_2.unloadBuilder)(config);
                const table = record.getTable();
                const guid = record.getId().getValue();
                const builder = recordBuilder.record(record);
                record
                    .entries()
                    .sort(([a], [b]) => a.localeCompare(b)) // Sort keys to make outputs more deterministic
                    .forEach(([prop, shape]) => builder.field(prop, shape));
                return {
                    success: true,
                    value: {
                        name: `${table}_${guid}.xml`,
                        category: record.getInstallCategory(),
                        content: recordBuilder.end(),
                    },
                };
            },
        },
    },
    shapes: [
        {
            shape: sdk_build_core_1.CallExpressionShape,
            fileTypes: ['fluent'],
            toRecord(callExpression, { factory, diagnostics }) {
                if (callExpression.getCallee() !== 'Record') {
                    return { success: false };
                }
                const record = callExpression.getArgument(0).asObject();
                const table = record.get('table').asString().getValue();
                const tableOwningPlugin = exports.TableOwnership[table];
                if (tableOwningPlugin) {
                    diagnostics.hint(callExpression, `For a better experience, consider using the ${tableOwningPlugin} API`);
                }
                return {
                    success: true,
                    value: factory.createRecord({
                        source: callExpression,
                        table,
                        explicitId: record.get('$id'),
                        properties: record.get('data').asObject(),
                    }),
                };
            },
        },
    ],
    files: [
        {
            matcher: /\.xml$/,
            toRecord(file, { parser, logger }) {
                try {
                    const [first, ...rest] = parser.parsePayload(file);
                    if (!first) {
                        return { success: false };
                    }
                    return {
                        success: true,
                        value: first.with(...rest),
                    };
                }
                catch (e) {
                    logger.debug(e);
                    return { success: false };
                }
            },
        },
    ],
});
exports.TableOwnership = {
    sys_security_acl: app_1.Acl.name,
    sys_security_acl_role: app_1.Acl.name,
    sys_app_application: app_1.ApplicationMenu.name,
    sys_script: app_1.BusinessRule.name,
    sys_script_client: clientscript_1.ClientScript.name,
    sys_scope_privilege: app_1.CrossScopePrivilege.name,
    sys_ui_list_element: ui_1.List.name,
    sys_ui_list: ui_1.List.name,
    sys_properties: app_1.Property.name,
    sys_user_role: app_1.Role.name,
    sys_user_role_contains: app_1.Role.name,
    sys_script_include: sys_1.ScriptInclude.name,
    sp_widget: service_portal_1.SPWidget.name,
    m2m_sp_widget_dependency: service_portal_1.SPWidget.name,
    m2m_sp_ng_pro_sp_widget: service_portal_1.SPWidget.name,
    sp_ng_template: service_portal_1.SPWidget.name,
    sp_dependency: service_portal_1.SPWidgetDependency.name,
    m2m_sp_dependency_css_include: service_portal_1.SPWidgetDependency.name,
    m2m_sp_dependency_js_include: service_portal_1.SPWidgetDependency.name,
    sp_css_include: service_portal_1.CssInclude.name,
    sp_js_include: service_portal_1.JsInclude.name,
    sp_angular_provider: service_portal_1.SPAngularProvider.name,
    m2m_sp_ng_pro_sp_ng_pro: service_portal_1.SPAngularProvider.name,
    sys_atf_test: app_1.Test.name,
    sys_ws_header_map: rest_1.RestApi.name,
    sys_ws_query_parameter_map: rest_1.RestApi.name,
    sys_ws_definition: rest_1.RestApi.name,
    sys_ws_operation: rest_1.RestApi.name,
    sys_ws_version: rest_1.RestApi.name,
    sys_ws_header: rest_1.RestApi.name,
    sys_ws_query_parameter: rest_1.RestApi.name,
    sys_user_preference: app_1.UserPreference.name,
    sys_ui_page: ui_2.UiPage.name,
    sys_ui_action: ui_2.UiAction.name,
    sys_ui_action_role: ui_2.UiAction.name,
    sys_ui_action_view: ui_2.UiAction.name,
    sysevent_script_action: sys_1.ScriptAction.name,
    sys_db_object: db_1.Table.name,
    sys_dictionary: db_1.Table.name,
};
//# sourceMappingURL=record-plugin.js.map