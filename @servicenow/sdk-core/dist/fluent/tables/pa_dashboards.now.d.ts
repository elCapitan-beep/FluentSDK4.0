export declare const pa_dashboards: {
    readonly name: "pa_dashboards";
    readonly extends: "sys_metadata";
    readonly schema: {
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly breakdown_source: import("../../db").Typed<string | import("../../db").Record<"pa_dimensions"> | Now.Internal.ExplicitKey<"pa_dimensions">, {
            readonly mandatory: false;
            readonly label: "Breakdown source";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "pa_dimensions";
        }>;
        readonly color: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Color";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 7;
            readonly dropdown: "none";
        }>;
        readonly disable_multiple_element: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Disable multiple element selection";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly group: import("../../db").Typed<string | import("../../db").Record<"pa_dashboards_group"> | Now.Internal.ExplicitKey<"pa_dashboards_group">, {
            readonly mandatory: false;
            readonly label: "Group";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "pa_dashboards_group";
        }>;
        readonly groups: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Groups";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly is_breakdown: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Breakdown Source dashboard";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly managed_breakdown: import("../../db").Typed<string | import("../../db").Record<"pa_breakdowns"> | Now.Internal.ExplicitKey<"pa_breakdowns">, {
            readonly mandatory: false;
            readonly label: "Managed breakdown";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "pa_breakdowns";
        }>;
        readonly managed_publisher: import("../../db").Typed<string | import("../../db").Record<"sys_ui_hp_publisher"> | Now.Internal.ExplicitKey<"sys_ui_hp_publisher">, {
            readonly mandatory: false;
            readonly label: "Act as filter";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_ui_hp_publisher";
        }>;
        readonly name: import("../../db").Typed<string, {
            readonly mandatory: true;
            readonly label: "Name";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly no_bulk_migration: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Do not migrate in bulk";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly no_tabs: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "No tabs";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly notification_link_label: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Notification Link Label";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly notification_link_url: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Notification Link URL";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 256;
            readonly dropdown: "none";
        }>;
        readonly notification_text: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Notification Text";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly order: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Order";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly owner: import("../../db").Typed<string | import("../../db").Record<"sys_user"> | Now.Internal.ExplicitKey<"sys_user">, {
            readonly mandatory: true;
            readonly label: "Owner";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript:gs.getUserID();";
            readonly referenceTable: "sys_user";
        }>;
        readonly restrict_to_roles: import("../../db").Typed<(string | import("../../app").Role)[], {
            readonly mandatory: false;
            readonly label: "restrict_to_roles";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly role_override: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Visible by all roles";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly roles: import("../../db").Typed<(string | import("../../app").Role)[], {
            readonly mandatory: false;
            readonly label: "Requires Roles";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly should_migrate_permissions: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Should migrate permissions";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly sys_domain: import("../../db").Typed<import("../../db").Record<"domain"> | "global", {
            readonly mandatory: false;
            readonly label: "Domain";
            readonly read_only: true;
            readonly active: true;
            readonly default: "global";
        }>;
        readonly sys_domain_path: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Domain Path";
            readonly read_only: false;
            readonly active: true;
            readonly default: "/";
        }>;
        readonly sys_id: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Sys ID";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "GUID";
        }>;
        readonly sys_overrides: import("../../db").Typed<string | import("../../db").Record<"pa_dashboards"> | Now.Internal.ExplicitKey<"pa_dashboards">, {
            readonly mandatory: false;
            readonly label: "Overrides";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "pa_dashboards";
        }>;
        readonly users: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Users";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly visible_to: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Visible to";
            readonly read_only: false;
            readonly active: true;
            readonly default: 2;
        }>;
    };
};
