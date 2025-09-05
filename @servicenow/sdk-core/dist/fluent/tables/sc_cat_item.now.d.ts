export declare const sc_cat_item: {
    readonly name: "sc_cat_item";
    readonly extends: "sys_metadata";
    readonly schema: {
        readonly access_type: import("../../db").Typed<"restricted" | "delegated", {
            readonly mandatory: false;
            readonly label: "Access Type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "restricted";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly delegated: {
                    readonly label: "Delegated";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly restricted: {
                    readonly label: "Restricted";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly availability: import("../../db").Typed<"on_desktop" | "on_mobile" | "on_both", {
            readonly mandatory: false;
            readonly label: "Availability";
            readonly read_only: false;
            readonly active: true;
            readonly default: "on_desktop";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly on_desktop: {
                    readonly label: "Desktop Only";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly on_mobile: {
                    readonly label: "Classic Mobile Only";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly on_both: {
                    readonly label: "Desktop and Classic Mobile";
                    readonly sequence: 0;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly billable: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Billable";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly category: import("../../db").Typed<string | import("../../db").Record<"sc_category"> | Now.Internal.ExplicitKey<"sc_category">, {
            readonly mandatory: false;
            readonly label: "Category";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript: new SNCCatalogUtil().getCategoryIDFromURL();";
            readonly referenceTable: "sc_category";
        }>;
        readonly checked_out: import("../../db").Typed<"false" | "true", {
            readonly mandatory: false;
            readonly label: "Checked out";
            readonly read_only: true;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly false: {
                    readonly label: "false";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly true: {
                    readonly label: "true";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly cost: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Cost";
            readonly read_only: false;
            readonly active: true;
            readonly default: 0;
        }>;
        readonly custom_cart: import("../../db").Typed<string | import("../../db").Record<"sys_ui_macro"> | Now.Internal.ExplicitKey<"sys_ui_macro">, {
            readonly mandatory: false;
            readonly label: "Cart";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_ui_macro";
        }>;
        readonly delivery_plan: import("../../db").Typed<string | import("../../db").Record<"sc_cat_item_delivery_plan"> | Now.Internal.ExplicitKey<"sc_cat_item_delivery_plan">, {
            readonly mandatory: false;
            readonly label: "Execution Plan";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript:getDefaultDeliveryPlan()";
            readonly referenceTable: "sc_cat_item_delivery_plan";
        }>;
        readonly delivery_plan_script: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Delivery plan script";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "script_plain";
        }>;
        readonly delivery_time: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Delivery time";
            readonly read_only: false;
            readonly active: true;
            readonly default: "2 00:00:00";
            readonly column_type: "glide_duration";
        }>;
        readonly description: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Description";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "translated_html";
        }>;
        readonly display_price_property: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Display price property";
            readonly read_only: true;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly entitlement_script: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Entitlement script";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "script_plain";
        }>;
        readonly flow_designer_flow: import("../../db").Typed<string | import("../../db").Record<"sys_hub_flow"> | Now.Internal.ExplicitKey<"sys_hub_flow">, {
            readonly mandatory: false;
            readonly label: "Flow";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_hub_flow";
        }>;
        readonly fulfillment_automation_level: import("../../db").Typed<"unspecified" | "manual" | "semi_automated" | "fully_automated", {
            readonly mandatory: false;
            readonly label: "Fulfillment automation level";
            readonly read_only: false;
            readonly active: true;
            readonly default: "unspecified";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly manual: {
                    readonly label: "Manual";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly semi_automated: {
                    readonly label: "Semi-automated";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly fully_automated: {
                    readonly label: "Fully automated";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly unspecified: {
                    readonly label: "Unspecified";
                    readonly sequence: 0;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly group: import("../../db").Typed<string | import("../../db").Record<"sys_user_group"> | Now.Internal.ExplicitKey<"sys_user_group">, {
            readonly mandatory: false;
            readonly label: "Fulfillment group";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_user_group";
        }>;
        readonly hide_sp: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide on Service Portal";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly icon: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Icon";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly ignore_price: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Ignore price";
            readonly read_only: true;
            readonly active: true;
            readonly default: false;
        }>;
        readonly image: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Image";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "image";
        }>;
        readonly list_price: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "List Price";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "currency";
        }>;
        readonly location: import("../../db").Typed<string | import("../../db").Record<"cmn_location"> | Now.Internal.ExplicitKey<"cmn_location">, {
            readonly mandatory: false;
            readonly label: "Location";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_location";
        }>;
        readonly mandatory_attachment: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Mandatory Attachment";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly meta: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Meta";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 4000;
            readonly dropdown: "none";
        }>;
        readonly mobile_hide_price: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide price (mobile listings)";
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
        readonly mobile_picture_type: import("../../db").Typed<"use_desktop_picture" | "use_no_picture" | "use_mobile_picture", {
            readonly mandatory: false;
            readonly label: "Classic Mobile Picture Type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "use_desktop_picture";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly use_no_picture: {
                    readonly label: "None";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly use_desktop_picture: {
                    readonly label: "Desktop";
                    readonly sequence: 0;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly use_mobile_picture: {
                    readonly label: "Classic Mobile";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly model: import("../../db").Typed<string | import("../../db").Record<"cmdb_model"> | Now.Internal.ExplicitKey<"cmdb_model">, {
            readonly mandatory: false;
            readonly label: "Model";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmdb_model";
        }>;
        readonly name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Name";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly no_attachment_v2: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide Attachment";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly no_cart: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "No cart";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly no_cart_v2: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide 'Add to Cart'";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly no_delivery_time_v2: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide Delivery time";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly no_order: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "No order";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly no_order_now: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "No order now";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly no_proceed_checkout: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "No proceed checkout";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly no_quantity: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "No quantity";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly no_quantity_v2: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide Quantity";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly no_save_as_draft: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide 'Save as Draft'";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly no_search: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "No search";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly no_wishlist_v2: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Hide 'Add to Wish List'";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly omit_price: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Omit price in cart";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly order: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Order";
            readonly read_only: false;
            readonly active: true;
            readonly default: 0;
        }>;
        readonly ordered_item_link: import("../../db").Typed<string | import("../../db").Record<"sc_ordered_item_link"> | Now.Internal.ExplicitKey<"sc_ordered_item_link">, {
            readonly mandatory: false;
            readonly label: "Ordered item link";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sc_ordered_item_link";
        }>;
        readonly owner: import("../../db").Typed<string | import("../../db").Record<"sys_user"> | Now.Internal.ExplicitKey<"sys_user">, {
            readonly mandatory: false;
            readonly label: "Owner";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript:gs.getUserID()";
            readonly referenceTable: "sys_user";
        }>;
        readonly picture: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Picture";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly preview: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Preview link";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "catalog_preview";
        }>;
        readonly price: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Price";
            readonly read_only: false;
            readonly active: true;
            readonly default: "0.00";
            readonly column_type: "price";
        }>;
        readonly published_ref: import("../../db").Typed<string | import("../../db").Record<"sc_cat_item"> | Now.Internal.ExplicitKey<"sc_cat_item">, {
            readonly mandatory: false;
            readonly label: "Published item";
            readonly read_only: true;
            readonly active: true;
            readonly referenceTable: "sc_cat_item";
        }>;
        readonly recurring_frequency: import("../../db").Typed<never, {
            readonly choices: {};
            readonly dropdown: "dropdown_with_none";
            readonly mandatory: false;
            readonly label: "Recurring Price Frequency";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly recurring_price: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Recurring price";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "price";
        }>;
        readonly request_method: import("../../db").Typed<"NULL_OVERRIDE" | "request" | "submit", {
            readonly mandatory: false;
            readonly label: "Request method";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly NULL_OVERRIDE: {
                    readonly label: "Order";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly request: {
                    readonly label: "Request";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly submit: {
                    readonly label: "Submit";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly roles: import("../../db").Typed<(string | import("../../app").Role)[], {
            readonly mandatory: false;
            readonly label: "Roles";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly sc_catalogs: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Catalogs";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript:SNC.Catalog.getDefaultCatalog();";
            readonly column_type: "glide_list";
        }>;
        readonly sc_ic_item_staging: import("../../db").Typed<string | import("../../db").Record<"sc_ic_item_staging"> | Now.Internal.ExplicitKey<"sc_ic_item_staging">, {
            readonly mandatory: false;
            readonly label: "Created from item design";
            readonly read_only: true;
            readonly active: true;
            readonly referenceTable: "sc_ic_item_staging";
        }>;
        readonly sc_ic_version: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Published version";
            readonly read_only: true;
            readonly active: true;
        }>;
        readonly sc_template: import("../../db").Typed<string | import("../../db").Record<"sc_template"> | Now.Internal.ExplicitKey<"sc_template">, {
            readonly mandatory: false;
            readonly label: "Associated template";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sc_template";
        }>;
        readonly short_description: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Short description";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly show_variable_help_on_load: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Expand help for all questions";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly start_closed: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Start closed";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly state: import("../../db").Typed<"publishing" | "in_review" | "published" | "reviewed" | "draft", {
            readonly mandatory: false;
            readonly label: "State";
            readonly read_only: true;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly publishing: {
                    readonly label: "Publishing";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly in_review: {
                    readonly label: "In review";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly published: {
                    readonly label: "Published";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly reviewed: {
                    readonly label: "Reviewed";
                    readonly sequence: 5;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly draft: {
                    readonly label: "Draft";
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
        readonly taxonomy_topic: import("../../db").Typed<string | import("../../db").Record<"topic"> | Now.Internal.ExplicitKey<"topic">, {
            readonly mandatory: false;
            readonly label: "Taxonomy topic";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "topic";
        }>;
        readonly template: import("../../db").Typed<string | import("../../db").Record<"sys_template"> | Now.Internal.ExplicitKey<"sys_template">, {
            readonly mandatory: false;
            readonly label: "Template";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_template";
        }>;
        readonly template_manager_roles: import("../../db").Typed<(string | import("../../app").Role)[], {
            readonly mandatory: false;
            readonly label: "Template Manager roles";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly type: import("../../db").Typed<"task" | "template" | "item" | "package" | "bundle", {
            readonly mandatory: false;
            readonly label: "Type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "item";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly item: {
                    readonly label: "Item";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly package: {
                    readonly label: "Package";
                    readonly sequence: 5;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly task: {
                    readonly label: "Task";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly bundle: {
                    readonly label: "Bundle";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly template: {
                    readonly label: "Template";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly use_sc_layout: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Use cart layout";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly vendor: import("../../db").Typed<string | import("../../db").Record<"core_company"> | Now.Internal.ExplicitKey<"core_company">, {
            readonly mandatory: false;
            readonly label: "Vendor";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "core_company";
        }>;
        readonly version: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Version";
            readonly read_only: true;
            readonly active: true;
        }>;
        readonly visible_bundle: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Visible on Bundles";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly visible_guide: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Visible on Guides";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly visible_standalone: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Visible elsewhere";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly workflow: import("../../db").Typed<string | import("../../db").Record<"wf_workflow"> | Now.Internal.ExplicitKey<"wf_workflow">, {
            readonly mandatory: false;
            readonly label: "Workflow";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "wf_workflow";
        }>;
    };
};
