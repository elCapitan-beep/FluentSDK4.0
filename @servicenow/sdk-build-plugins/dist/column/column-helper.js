"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_COLUMN_CALCULATION = exports.COLUMN_API_TO_TYPE = exports.COLUMN_TYPE_TO_API = void 0;
exports.addFieldsToColumn = addFieldsToColumn;
exports.getDefaultMaxLength = getDefaultMaxLength;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const db_1 = require("@servicenow/sdk-core/runtime/db");
exports.COLUMN_TYPE_TO_API = {
    string: db_1.StringColumn.name,
    boolean: db_1.BooleanColumn.name,
    choice: db_1.ChoiceColumn.name,
    conditions: db_1.ConditionsColumn.name,
    date: db_1.OtherDateColumn.name,
    calendar_date_time: db_1.CalendarDateTimeColumn.name,
    datetime: db_1.BasicDateTimeColumn.name,
    due_date: db_1.DueDateColumn.name,
    glide_date: db_1.DateColumn.name,
    glide_date_time: db_1.DateTimeColumn.name,
    integer_date: db_1.IntegerDateColumn.name,
    schedule_date_time: db_1.ScheduleDateTimeColumn.name,
    decimal: db_1.DecimalColumn.name,
    document_id: db_1.DocumentIdColumn.name,
    domain_id: db_1.DomainIdColumn.name,
    domain_path: db_1.DomainPathColumn.name,
    field_name: db_1.FieldNameColumn.name,
    integer: db_1.IntegerColumn.name,
    radio: db_1.RadioColumn.name,
    reference: db_1.ReferenceColumn.name,
    script: db_1.ScriptColumn.name,
    sys_class_name: db_1.SystemClassNameColumn.name,
    table_name: db_1.TableNameColumn.name,
    translated_field: db_1.TranslatedFieldColumn.name,
    translated_text: db_1.TranslatedTextColumn.name,
    user_roles: db_1.UserRolesColumn.name,
    version: db_1.VersionColumn.name,
    glide_list: db_1.ListColumn.name,
    image: db_1.BasicImageColumn.name,
};
exports.COLUMN_API_TO_TYPE = Object.fromEntries(Object.entries(exports.COLUMN_TYPE_TO_API).map(([key, value]) => [value, key]));
exports.DEFAULT_COLUMN_CALCULATION = `(function calculatedFieldValue(current) {

	// Add your code here
	return '';  // return the calculated value

})(current);`;
function addFieldsToColumn(fields, column) {
    const additionalFields = sdk_build_core_1.Shape.from(column, fields).asObject();
    return new sdk_build_core_1.CallExpressionShape({
        source: column.getSource(),
        callee: column.getCallee(),
        args: [column.getArgument(0).asObject().merge(additionalFields)],
    });
}
function getDefaultMaxLength(columnType) {
    switch (columnType) {
        case 'conditions':
        case 'glide_list':
            return 4000;
        case 'decimal':
            return 20;
        case 'domain_id':
        case 'document_id':
        case 'reference':
            return 32;
        case 'domain_path':
        case 'user_roles':
            return 255;
        case 'script':
            return 8000;
        case 'table_name':
        case 'field_name':
            return 80;
        default:
            /**
             * For types mentioned below it default to 40 on instance
             * boolean | integer | image | choice | radio | sys_class_name | translated_field | translated_text | version | glide_date | glide_date_time | calendar_date_time
             * datetime | due_date | integer_date | schedule_date_time | date | generic
             *
             * TODO::We need to request max_length from user for string column type because its mandatory on instance.
             */
            return 40;
    }
}
//# sourceMappingURL=column-helper.js.map