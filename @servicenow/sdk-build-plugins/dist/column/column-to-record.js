"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDocumentationRecords = getDocumentationRecords;
exports.getChoiceRecords = getChoiceRecords;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const utils_1 = require("../utils");
const column_plugin_1 = require("../column-plugin");
function getDocumentationRecords(callExpression, aliasedKeys, factory, diagnostics, generateDefaultDoc = false) {
    const column = callExpression.getArgument(0).asObject();
    const documentation = column.get('label');
    const columnName = column.get('name');
    if (!documentation.if([sdk_build_core_1.ArrayShape, sdk_build_core_1.StringShape])) {
        return [
            factory.createRecord({
                source: callExpression,
                table: 'sys_documentation',
                properties: column.transform(({ $ }) => ({
                    name: $.from('table'),
                    element: $.val(columnName),
                    language: $.def('en'),
                    label: $.val(documentation.ifDefined() ?? columnName),
                    plural: $.val((0, column_plugin_1.generatePlural)(documentation.ifDefined()?.asString().getValue() ?? columnName.asString().getValue())),
                })),
            }),
        ];
    }
    if (documentation.ifArray()) {
        return (documentation
            .asArray()
            .getElements()
            .map((documentation) => {
            const docObject = documentation.asObject().withAliasedKeys(aliasedKeys);
            (0, utils_1.generateDeprecatedDiagnostics)(docObject, diagnostics);
            return factory.createRecord({
                source: callExpression,
                table: 'sys_documentation',
                properties: docObject.transform(({ $ }) => ({
                    name: $.val(column.get('table')),
                    element: $.val(column.get('name')),
                    language: $,
                    hint: $,
                    help: $,
                    label: $,
                    plural: $,
                    url: $,
                    url_target: $.from('urlTarget'),
                })),
            });
        }) ?? []);
    }
    if (!generateDefaultDoc) {
        return [];
    }
    return [
        factory.createRecord({
            source: callExpression,
            table: 'sys_documentation',
            properties: column.transform(({ $ }) => ({
                name: $.from('table'),
                element: $.val(columnName),
                language: $.def('en'),
                label: $.val(documentation.ifDefined() ?? columnName),
                plural: $.val((0, column_plugin_1.generatePlural)(documentation.ifDefined()?.asString().getValue() ?? columnName.asString().getValue())),
            })),
        }),
    ];
}
function getChoiceRecords(callExpression, aliasedKeys, factory, diagnostics) {
    const column = callExpression.getArgument(0).asObject();
    const choiceArg = column.has('choices') ? column.get('choices').asObject().withAliasedKeys(aliasedKeys) : undefined;
    if (!choiceArg) {
        return [];
    }
    return Object.keys(choiceArg.getValue()).map((choiceValue) => {
        // TODO Should have proper type here
        const choice = choiceArg.get(choiceValue);
        if (choice.isObject()) {
            (0, utils_1.generateDeprecatedDiagnostics)(choice.withAliasedKeys(aliasedKeys), diagnostics);
        }
        return factory.createRecord({
            source: callExpression,
            table: 'sys_choice',
            properties: choice.isString()
                ? {
                    name: column.get('table').asString().getValue(),
                    element: column.get('name').asString().getValue(),
                    label: choice,
                    value: choiceValue,
                }
                : choice.asObject().transform(({ $ }) => ({
                    name: $.val(column.get('table')),
                    element: $.val(column.get('name')),
                    label: $,
                    value: $.val(choiceValue),
                    sequence: $,
                    dependent_value: $.from('dependentValue'),
                    hint: $,
                    inactive: $.toBoolean().def(false),
                    inactive_on_update: $.from('inactiveOnUpdate').toBoolean().def(false),
                    language: $.def('en'),
                })),
        });
    });
}
//# sourceMappingURL=column-to-record.js.map