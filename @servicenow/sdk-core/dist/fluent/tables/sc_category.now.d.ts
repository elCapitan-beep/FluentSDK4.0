export declare const sc_category: {
    readonly name: "sc_category";
    readonly extends: "sys_metadata";
    readonly schema: {
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly description: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Description";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly entitlement_script: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Entitlement script";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "script_plain";
        }>;
        readonly header_icon: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Header icon";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly homepage_image: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Homepage image";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly homepage_renderer: import("../../db").Typed<string | import("../../db").Record<"sc_homepage_renderer"> | Now.Internal.ExplicitKey<"sc_homepage_renderer">, {
            readonly mandatory: true;
            readonly label: "Homepage renderer";
            readonly read_only: false;
            readonly active: true;
            readonly default: "47ebe8aa3742300054b6a3549dbe5dfa";
            readonly referenceTable: "sc_homepage_renderer";
        }>;
        readonly icon: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Icon";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly image: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Image";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "image";
        }>;
        readonly location: import("../../db").Typed<string | import("../../db").Record<"cmn_location"> | Now.Internal.ExplicitKey<"cmn_location">, {
            readonly mandatory: false;
            readonly label: "Location";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_location";
        }>;
        readonly mobile_hide_description: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide description (classic mobile browsing)";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly mobile_picture: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Classic Mobile Picture";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly mobile_subcategory_render_type: import("../../db").Typed<"list" | "card", {
            readonly mandatory: false;
            readonly label: "Mobile Subcategory Render Type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "list";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly card: {
                    readonly label: "Card";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly list: {
                    readonly label: "List";
                    readonly sequence: 0;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly module: import("../../db").Typed<string | import("../../db").Record<"sys_app_module"> | Now.Internal.ExplicitKey<"sys_app_module">, {
            readonly mandatory: false;
            readonly label: "Module link";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_app_module";
        }>;
        readonly order: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Order";
            readonly read_only: false;
            readonly active: true;
            readonly default: 0;
        }>;
        readonly parent: import("../../db").Typed<string | import("../../db").Record<"sc_category"> | Now.Internal.ExplicitKey<"sc_category">, {
            readonly mandatory: false;
            readonly label: "Parent";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sc_category";
        }>;
        readonly roles: import("../../db").Typed<(string | import("../../app").Role)[], {
            readonly mandatory: false;
            readonly label: "Roles";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly sc_catalog: import("../../db").Typed<string | import("../../db").Record<"sc_catalog"> | Now.Internal.ExplicitKey<"sc_catalog">, {
            readonly mandatory: false;
            readonly label: "Catalog";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript: new Category().getDefaultCatalogValue();";
            readonly referenceTable: "sc_catalog";
        }>;
        readonly sys_id: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Sys ID";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "GUID";
        }>;
        readonly title: import("../../db").Typed<string, {
            readonly mandatory: true;
            readonly label: "Title";
            readonly read_only: false;
            readonly active: true;
        }>;
    };
};
