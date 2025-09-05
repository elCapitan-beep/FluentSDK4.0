export declare const sys_hub_flow_base: {
    readonly name: "sys_hub_flow_base";
    readonly extends: "sys_hub_flow_block";
    readonly schema: {
        readonly access: import("../../db").Typed<"public" | "package_private", {
            readonly mandatory: true;
            readonly label: "Accessible From";
            readonly read_only: false;
            readonly active: true;
            readonly default: "public";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly public: {
                    readonly label: "All application scopes";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly package_private: {
                    readonly label: "This application scope only";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly acls: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "ACLs";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: true;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly annotation: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Annotation";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly attributes: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Attributes";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 4000;
            readonly dropdown: "none";
        }>;
        readonly authored_on_release_version: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Authored on release version";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly callable_by_client_api: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Callable by Client API";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly category: import("../../db").Typed<string | import("../../db").Record<"sys_hub_category"> | Now.Internal.ExplicitKey<"sys_hub_category">, {
            readonly mandatory: false;
            readonly label: "Category";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_hub_category";
        }>;
        readonly copied_from: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Copied from";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 32;
            readonly dropdown: "none";
        }>;
        readonly copied_from_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Copied from name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 32;
            readonly dropdown: "none";
        }>;
        readonly description: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Description";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 4000;
            readonly dropdown: "none";
        }>;
        readonly flow_priority: import("../../db").Typed<"LOW" | "MEDIUM" | "HIGH", {
            readonly mandatory: false;
            readonly label: "Flow Priority";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly LOW: {
                    readonly label: "Low";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly MEDIUM: {
                    readonly label: "Medium";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly HIGH: {
                    readonly label: "High";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly internal_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Internal name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 255;
            readonly dropdown: "none";
        }>;
        readonly natlang: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Natural Language Title";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 4000;
            readonly dropdown: "none";
        }>;
        readonly outputs: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Outputs";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_var";
        }>;
        readonly remote_trigger_id: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Remote trigger ID";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 32;
            readonly dropdown: "none";
        }>;
        readonly run_as: import("../../db").Typed<"user" | "system", {
            readonly mandatory: false;
            readonly label: "Run As";
            readonly read_only: false;
            readonly active: true;
            readonly default: "user";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly system: {
                    readonly label: "System user";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly user: {
                    readonly label: "User who initiates the session";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly run_with_roles: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Run flow with roles";
            readonly read_only: true;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly sc_callable: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Sc callable";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly status: import("../../db").Typed<"published" | "draft", {
            readonly mandatory: true;
            readonly label: "Status";
            readonly read_only: false;
            readonly active: true;
            readonly default: "draft";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly draft: {
                    readonly label: "Draft";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly published: {
                    readonly label: "Published";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly sys_id: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Sys ID";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "GUID";
        }>;
        readonly type: import("../../db").Typed<"template" | "flow" | "subflow", {
            readonly mandatory: true;
            readonly label: "Flow Type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "flow";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly flow: {
                    readonly label: "Flow";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly subflow: {
                    readonly label: "SubFlow";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly template: {
                    readonly label: "Template";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly version: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Version";
            readonly read_only: false;
            readonly active: true;
            readonly default: "1";
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
    };
};
