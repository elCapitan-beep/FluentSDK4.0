import type { FullSchema, Record, SystemColumns, TableName } from '../db';
import type { Role } from '../app';
declare const AclRecordTypes: {
    ux_data_broker: string;
    ux_page: string;
    ux_route: string;
    pd_action: string;
    record: string;
};
export declare const AclNamedTypes: {
    client_callable_flow_object: string;
    client_callable_script_include: string;
    graphql: string;
    processor: string;
    rest_endpoint: string;
    ui_page: string;
};
export declare const AclTypes: {
    client_callable_flow_object: string;
    client_callable_script_include: string;
    graphql: string;
    processor: string;
    rest_endpoint: string;
    ui_page: string;
    ux_data_broker: string;
    ux_page: string;
    ux_route: string;
    pd_action: string;
    record: string;
};
export declare const AclOperations: {
    execute: string;
    create: string;
    read: string;
    write: string;
    delete: string;
    conditional_table_query_range: string;
    data_fabric: string;
    query_match: string;
    query_range: string;
    edit_task_relations: string;
    edit_ci_relations: string;
    save_as_template: string;
    add_to_list: string;
    report_on: string;
    list_edit: string;
    report_view: string;
    personalize_choices: string;
};
export declare const AclAttributes: {
    user_is_authenticated: string;
    has_admin_role: string;
};
type adminOverrides = {
    /** @deprecated Whether users with admin role automatically pass the permissions check for this ACL rule */
    admin_overrides?: boolean;
    adminOverrides?: never;
} | {
    /** Whether users with admin role automatically pass the permissions check for this ACL rule */
    adminOverrides?: boolean;
    admin_overrides?: never;
};
type localOrExisting = {
    /** @deprecated Type of security attribute: 'Local' for condition-based or 'Existing' to reference an attribute */
    local_or_existing?: 'Local' | 'Existing';
    localOrExisting?: never;
} | {
    /** Type of security attribute: 'Local' for condition-based or 'Existing' to reference an attribute */
    localOrExisting?: 'Local' | 'Existing';
    local_or_existing?: never;
};
type decisionType = {
    /** @deprecated Whether the ACL should allow or deny access */
    decision_type?: 'allow' | 'deny';
    decisionType?: never;
} | {
    /** Whether the ACL should allow or deny access */
    decisionType?: 'allow' | 'deny';
    decision_type?: never;
};
type securityAttribute = {
    /** @deprecated Pre-defined conditions or security attributes to use for access control */
    security_attribute?: keyof typeof AclAttributes | (string & {}) | Record<'sys_security_attribute'>;
    securityAttribute?: never;
} | {
    /** Pre-defined conditions or security attributes to use for access control */
    securityAttribute?: keyof typeof AclAttributes | (string & {}) | Record<'sys_security_attribute'>;
    security_attribute?: never;
};
type AclBase = {
    /** Whether the ACL rule is enabled or not */
    active?: boolean;
    /** The operation this ACL rule secures */
    operation: keyof typeof AclOperations | (string & {});
    /** Script that defines the permissions required to access the object */
    script?: ((current: any, ...dependencies: any[]) => boolean) | string;
    /** Description of the object or permissions this ACL rule secures */
    description?: string;
    /** Filter query specifying fields and values that must be true for access */
    condition?: string;
    /** Array of roles that have access to the object */
    roles?: (string | Role)[];
} & localOrExisting & decisionType & securityAttribute & adminOverrides;
type appliesTo = {
    /** @deprecated Additional filter to specify which records this ACL applies to */
    applies_to?: string;
    appliesTo?: never;
} | {
    /** Additional filter to specify which records this ACL applies to */
    appliesTo?: string;
    applies_to?: never;
};
type TableAcl<T extends TableName> = AclBase & {
    /** Type of the record being secured */
    type: keyof typeof AclRecordTypes | (string & {});
    /** The table this ACL rule applies to */
    table: T;
    /** Optional field within the table to secure, or '*' for all fields */
    field?: keyof FullSchema<T> | SystemColumns | '*';
} & appliesTo;
type NamedAcl = AclBase & {
    /** Type of the named resource being secured */
    type: keyof typeof AclNamedTypes | (string & {});
    /** Name of the resource being secured */
    name: string;
};
type Acl<T extends TableName> = Now.Internal.WithID<(NamedAcl | TableAcl<T>) & Now.Internal.Meta>;
/**
 * Creates an Access Control List (ACL) record that secure parts of an application (`sys_security_acl`).
 *
 * @see https://docs.servicenow.com/csh?topicname=acl-api-now-ts.html&version=latest
 *
 * @param config - an object containing the following properties:
 *   * **$id** - unique id for the record, typically using `Now.ID["value"]`
 *   * **operation** - the operation this ACL rule secure
 *   * **active**? - whether the ACL is enabled
 *   * **admin_overrides**? - indicates whether users with the admin role automatically pass the permissions check for this ACL rule
 *   * **condition**? - a filter query that specifies the fields and values that must be true for users to access the object
 *   * **decision_type**? - whether the ACL should allow or deny access
 *   * **description**? - description of the object or permissions this ACL rule secures
 *   * **local_or_existing**? - if `"Local"`: A security attribute based on the
 *     condition property that is saved only for the ACL it is created in\
 *     if `"Exisiting"`: An existing security attribute to reference in the `security_attribute` property
 *   * **roles**? - `Role` objects or sys_ids of roles that a user must have to access the object
 *   * **script**? - a function or inline script preceded by a `script` tagged
 *     template literal. The script should define the permissions required to access the object
 *   * **security_attribute**? - pre-defined conditions to use. For example, whether a user is impersonating another user
 */
export declare function Acl<const T extends TableName>(config: Acl<T>): Acl<T>;
export {};
