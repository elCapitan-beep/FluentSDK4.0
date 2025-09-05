export declare const sys_user_group: {
    readonly name: "sys_user_group";
    readonly schema: {
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly cost_center: import("../../db").Typed<string | import("../../db").Record<"cmn_cost_center"> | Now.Internal.ExplicitKey<"cmn_cost_center">, {
            readonly mandatory: false;
            readonly label: "Cost center";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_cost_center";
        }>;
        readonly default_assignee: import("../../db").Typed<string | import("../../db").Record<"sys_user"> | Now.Internal.ExplicitKey<"sys_user">, {
            readonly mandatory: false;
            readonly label: "Default assignee";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_user";
        }>;
        readonly description: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Description";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 1000;
            readonly dropdown: "none";
        }>;
        readonly email: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Group email";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "email";
        }>;
        readonly exclude_manager: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Exclude manager";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly include_members: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Include members";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly manager: import("../../db").Typed<string | import("../../db").Record<"sys_user"> | Now.Internal.ExplicitKey<"sys_user">, {
            readonly mandatory: false;
            readonly label: "Manager";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_user";
        }>;
        readonly name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 80;
            readonly dropdown: "none";
        }>;
        readonly parent: import("../../db").Typed<string | import("../../db").Record<"sys_user_group"> | Now.Internal.ExplicitKey<"sys_user_group">, {
            readonly mandatory: false;
            readonly label: "Parent";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_user_group";
        }>;
        readonly roles: import("../../db").Typed<(string | import("../../app").Role)[], {
            readonly mandatory: false;
            readonly label: "Roles";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly source: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Source";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 255;
            readonly dropdown: "none";
        }>;
        readonly sys_created_by: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Created by";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly sys_created_on: import("../../db").Typed<`${number}-${number}-${number} ${number}:${number}:${number}`, {
            readonly mandatory: false;
            readonly label: "Created";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly sys_id: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Sys ID";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "GUID";
        }>;
        readonly sys_mod_count: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Updates";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly sys_updated_by: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Updated by";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly sys_updated_on: import("../../db").Typed<`${number}-${number}-${number} ${number}:${number}:${number}`, {
            readonly mandatory: false;
            readonly label: "Updated";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly type: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Type";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
    };
};
