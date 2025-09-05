export declare const sys_declarative_action_assignment: {
    readonly name: "sys_declarative_action_assignment";
    readonly extends: "sys_metadata";
    readonly schema: {
        readonly action: import("../../db").Typed<string | import("../../db").Record<"sys_declarative_action_definition"> | Now.Internal.ExplicitKey<"sys_declarative_action_definition">, {
            readonly mandatory: false;
            readonly label: "Action";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_declarative_action_definition";
        }>;
        readonly action_attributes: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Component Attributes";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "simple_name_values";
        }>;
        readonly action_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Action name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly action_payload: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Action Payload";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 65535;
            readonly dropdown: "none";
        }>;
        readonly action_type: import("../../db").Typed<"type" | "field", {
            readonly choices: {
                readonly type: {
                    readonly label: "Field type";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly field: {
                    readonly label: "Specific field";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
            readonly dropdown: "dropdown_without_none";
            readonly mandatory: false;
            readonly label: "Decorator applies to";
            readonly read_only: false;
            readonly active: true;
            readonly default: "type";
        }>;
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly button_type: import("../../db").Typed<"primary" | "secondary" | "secondary-positive" | "tertiary" | "secondary-negative" | "primary-positive" | "primary-negative", {
            readonly choices: {
                readonly secondary: {
                    readonly label: "Secondary";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'secondary-positive': {
                    readonly label: "Secondary Positive";
                    readonly sequence: 6;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly tertiary: {
                    readonly label: "Tertiary";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'secondary-negative': {
                    readonly label: "Secondary Negative";
                    readonly sequence: 7;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'primary-positive': {
                    readonly label: "Primary Positive";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly primary: {
                    readonly label: "Primary";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'primary-negative': {
                    readonly label: "Primary Negative";
                    readonly sequence: 5;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
            readonly dropdown: "dropdown_without_none";
            readonly mandatory: false;
            readonly label: "Button type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "primary";
        }>;
        readonly client_action: import("../../db").Typed<string | import("../../db").Record<"sys_declarative_action_payload_definition"> | Now.Internal.ExplicitKey<"sys_declarative_action_payload_definition">, {
            readonly mandatory: false;
            readonly label: "Specify client action";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_declarative_action_payload_definition";
        }>;
        readonly client_conditions: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Client Conditions";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "simple_name_values";
        }>;
        readonly client_conditions_on_fields: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Client Conditions on Fields";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly client_script: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Client Script";
            readonly read_only: false;
            readonly active: true;
            readonly default: "function onClick() { }";
            readonly column_type: "script_plain";
        }>;
        readonly confirmation_message: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Confirmation Message";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly confirmation_required: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Confirmation Required";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly create_access: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Requires create access";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly declarative_action_render_mode: import("../../db").Typed<string | import("../../db").Record<"sys_declarative_action_render_mode"> | Now.Internal.ExplicitKey<"sys_declarative_action_render_mode">, {
            readonly mandatory: false;
            readonly label: "Render Mode";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_declarative_action_render_mode";
        }>;
        readonly declarative_action_type: import("../../db").Typed<"client_script" | "dispatch_action" | "server_script" | "uxf_client_action" | "action_component", {
            readonly choices: {
                readonly dispatch_action: {
                    readonly label: "Client Action";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly client_script: {
                    readonly label: "Client Script";
                    readonly sequence: 5;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly server_script: {
                    readonly label: "Server Script";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly uxf_client_action: {
                    readonly label: "UXF Client Action";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly action_component: {
                    readonly label: "UI Component";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
            readonly dropdown: "dropdown_without_none";
            readonly mandatory: false;
            readonly label: "Implemented as";
            readonly read_only: false;
            readonly active: true;
            readonly default: "server_script";
        }>;
        readonly delete_access: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Requires delete access";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly dependency: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Dependency";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 255;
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
        readonly design_icon: import("../../db").Typed<string | import("../../db").Record<"st_sys_design_system_icon"> | Now.Internal.ExplicitKey<"st_sys_design_system_icon">, {
            readonly mandatory: false;
            readonly label: "Icon";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "st_sys_design_system_icon";
        }>;
        readonly dynamic_record_condition: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Dynamic Record Conditions";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly dynamic_script_condition: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Dynamic Script Condition";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "condition_string";
        }>;
        readonly enable_dynamic_evaluation: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Enable Dynamic Evaluation";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly enable_for_all_experiences: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Enable for all Configurable Experiences";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly enabled: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Enabled";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly experience_restricted: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Experience Restricted";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly field_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Field Name";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly field_type: import("../../db").Typed<"string" | "glide_date_time" | "price" | "integer" | "password" | "email" | "ph_number" | "glide_list" | "reference" | "domain_id" | "float" | "phone_number_e164" | "document_id" | "glide_date" | "decimal", {
            readonly choices: {
                readonly domain_id: {
                    readonly label: "Domain ID";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly email: {
                    readonly label: "Email";
                    readonly sequence: 5;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly ph_number: {
                    readonly label: "Phone Number";
                    readonly sequence: 9;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly float: {
                    readonly label: "Floating point number";
                    readonly sequence: 6;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly phone_number_e164: {
                    readonly label: "Phone Number (E164)";
                    readonly sequence: 10;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly document_id: {
                    readonly label: "Document ID";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly glide_date: {
                    readonly label: "Date";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly price: {
                    readonly label: "Price";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly glide_list: {
                    readonly label: "List";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly integer: {
                    readonly label: "Integer";
                    readonly sequence: 7;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly reference: {
                    readonly label: "Reference";
                    readonly sequence: 11;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly glide_date_time: {
                    readonly label: "Date/Time";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly password: {
                    readonly label: "Password (1-way encrypted)";
                    readonly sequence: 8;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly string: {
                    readonly label: "String";
                    readonly sequence: 12;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly decimal: {
                    readonly label: "Decimal";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
            readonly dropdown: "dropdown_without_none";
            readonly mandatory: false;
            readonly label: "Field type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "glide_date";
        }>;
        readonly form_fields_required: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Form Fields Required";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly form_position: import("../../db").Typed<"action_bar" | "related_item" | "contexual_sidebar", {
            readonly mandatory: false;
            readonly label: "Form position";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly action_bar: {
                    readonly label: "Action Bar";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly related_item: {
                    readonly label: "Related Item";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly contexual_sidebar: {
                    readonly label: "Contextual Side Bar";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly group: import("../../db").Typed<string | import("../../db").Record<"sys_declarative_action_group"> | Now.Internal.ExplicitKey<"sys_declarative_action_group">, {
            readonly mandatory: false;
            readonly label: "Group";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_declarative_action_group";
        }>;
        readonly group_by: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Group By";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly icon: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Icon";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly label: import("../../db").Typed<string, {
            readonly mandatory: true;
            readonly label: "Action label";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly model: import("../../db").Typed<string | import("../../db").Record<"sys_declarative_action_model_definition"> | Now.Internal.ExplicitKey<"sys_declarative_action_model_definition">, {
            readonly mandatory: true;
            readonly label: "Action Model";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_declarative_action_model_definition";
        }>;
        readonly model_conditions: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Client Conditions";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly model_field_required: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Model Fields required";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly order: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Order";
            readonly read_only: false;
            readonly active: true;
            readonly default: "0";
            readonly column_type: "order_index";
        }>;
        readonly payload_map: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Payload Map";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "template_value";
        }>;
        readonly read_access: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Requires read access";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly record_conditions: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Record Conditions";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly record_selection_required: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Record Selection Required";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly required_roles: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Required Roles";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly required_translations: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Required translations";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "json_translations";
        }>;
        readonly required_user_role_names: import("../../db").Typed<(string | import("../../app").Role)[], {
            readonly mandatory: false;
            readonly label: "Required user role names";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly requires_value: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Requires Value";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly script_condition: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Script Condition";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "condition_string";
        }>;
        readonly scripted_client_condition: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Scripted Client Condition";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "condition_string";
        }>;
        readonly server_script: import("../../db").Typed<string | import("../../db").ScriptModule<Function>, {
            readonly mandatory: false;
            readonly label: "Server Script";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly specificity: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Specificity";
            readonly read_only: true;
            readonly active: true;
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
        readonly sys_overrides: import("../../db").Typed<string | import("../../db").Record<"sys_declarative_action_assignment"> | Now.Internal.ExplicitKey<"sys_declarative_action_assignment">, {
            readonly mandatory: false;
            readonly label: "Overrides";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_declarative_action_assignment";
        }>;
        readonly table: import("../../db").Typed<keyof Now.Internal.Tables, {
            readonly mandatory: true;
            readonly label: "Table";
            readonly read_only: false;
            readonly active: true;
            readonly default: "global";
        }>;
        readonly tooltip: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Tooltip";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly ui_component: import("../../db").Typed<string | import("../../db").Record<"sys_ux_lib_component"> | Now.Internal.ExplicitKey<"sys_ux_lib_component">, {
            readonly mandatory: false;
            readonly label: "Specify UI component";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_ux_lib_component";
        }>;
        readonly view: import("../../db").Typed<string | import("../../db").Record<"sys_ui_view"> | Now.Internal.ExplicitKey<"sys_ui_view">, {
            readonly mandatory: false;
            readonly label: "View";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_ui_view";
        }>;
        readonly workspace: import("../../db").Typed<string | import("../../db").Record<"sys_aw_master_config"> | Now.Internal.ExplicitKey<"sys_aw_master_config">, {
            readonly mandatory: false;
            readonly label: "Workspace";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_aw_master_config";
        }>;
        readonly write_access: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Requires write access";
            readonly read_only: false;
            readonly active: true;
        }>;
    };
};
