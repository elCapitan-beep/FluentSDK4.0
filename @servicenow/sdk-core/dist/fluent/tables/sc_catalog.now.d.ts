export declare const sc_catalog: {
    readonly name: "sc_catalog";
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
        readonly desktop_continue_shopping: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "'Continue Shopping' page";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 3000;
            readonly dropdown: "none";
        }>;
        readonly desktop_home_page: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "'Catalog Home' Page";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 3000;
            readonly dropdown: "none";
        }>;
        readonly desktop_image: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Desktop image";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly editors: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Editors";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly enable_wish_list: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Enable Wish List";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly manager: import("../../db").Typed<string | import("../../db").Record<"sys_user"> | Now.Internal.ExplicitKey<"sys_user">, {
            readonly mandatory: false;
            readonly label: "Manager";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_user";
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
