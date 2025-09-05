"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessRule = BusinessRule;
/**
 * Creates a Business Rule: logic that runs when database records are queried, updated,
 * inserted, or deleted (`sys_script`).
 *
 * @see https://docs.servicenow.com/csh?topicname=business-rule-api-now-ts.html&version=latest
 *
 * @param config - an object containing the following properties:
 *   * **$id** - unique id for the record, typically using `Now.ID["value"]`
 *   * **name** - name of the business rule
 *   * **table** - which table the business rule runs on
 *   * **when** - when the business rule should be run relative to database transaction
 *   * **abortAction**? - whether to abort the current database transaction
 *   * **action**? - which database transactions trigger this business rule
 *   * **active**? - whether the business rule is enabled
 *   * **addMessage**? - whether to show a message when the business rule is run
 *   * **condition**? - script-based conditional statement to control whether the business rule should run
 *   * **description**? - description of the business rule
 *   * **filterCondition**? - condition-builder conditions to control whether the business rule should run
 *   * **message**? - message to show when `add_message` is `true`
 *   * **order**? - sequence in which multiple business rules should operate, from lowest to highest
 *   * **roleConditions**? - roles that the users modifying the database must have for the business rule to run
 *   * **script**? - Import a server side script from a js module or use define in a script template tag (script`inlineFunction()`). Can accept current and previous GlideRecords as arguments
 *   * **setFieldValue**? - sets values for fields in the selected table
 *   * **priority**? - sets priority value for async rules
 *   * **protectionPolicy**? - the policy determines whether someone can view or edit the business rule after the application is installed on their instance
 */
function BusinessRule(config) {
    return config;
}
//# sourceMappingURL=BusinessRule.js.map