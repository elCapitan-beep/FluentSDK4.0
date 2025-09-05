export declare const sysevent_email_action: {
    readonly name: "sysevent_email_action";
    readonly extends: "sysrule";
    readonly schema: {
        readonly action_insert: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Inserted";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly action_update: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Updated";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly advanced_condition: import("../../db").Typed<string | import("../../db").ScriptModule<Function>, {
            readonly mandatory: false;
            readonly label: "Advanced condition";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly affected_field_on_event: import("../../db").Typed<"parm1" | "parm2", {
            readonly choices: {
                readonly parm1: {
                    readonly label: "Parm1";
                    readonly sequence: 0;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly parm2: {
                    readonly label: "Parm2";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
            readonly dropdown: "dropdown_with_none";
            readonly mandatory: false;
            readonly label: "Affected field on event";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly category: import("../../db").Typed<string | import("../../db").Record<"sys_notification_category"> | Now.Internal.ExplicitKey<"sys_notification_category">, {
            readonly mandatory: false;
            readonly label: "Category";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript:gs.getProperty('glide.notification.default_category', 'c97d83137f4432005f58108c3ffa917a');";
            readonly referenceTable: "sys_notification_category";
        }>;
        readonly collection: import("../../db").Typed<keyof Now.Internal.Tables, {
            readonly mandatory: false;
            readonly label: "Table";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly condition: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Conditions";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly content_type: import("../../db").Typed<"text/html" | "multipart/mixed" | "text/plain" | "text/xml", {
            readonly mandatory: false;
            readonly label: "Content type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "text/html";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly 'multipart/mixed': {
                    readonly label: "HTML and plain text";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'text/plain': {
                    readonly label: "Plain text only";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'text/xml': {
                    readonly label: "XML only";
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'text/html': {
                    readonly label: "HTML only";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly default_interval: import("../../db").Typed<string | import("../../db").Record<"sys_email_digest_interval"> | Now.Internal.ExplicitKey<"sys_email_digest_interval">, {
            readonly mandatory: false;
            readonly label: "Default Interval";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_email_digest_interval";
        }>;
        readonly digest_from: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Digest From";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 100;
            readonly dropdown: "none";
        }>;
        readonly digest_html: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Digest HTML";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "html_script";
        }>;
        readonly digest_reply_to: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Digest Reply To";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 100;
            readonly dropdown: "none";
        }>;
        readonly digest_separator_html: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Digest Separator (HTML)";
            readonly read_only: false;
            readonly active: true;
            readonly default: "<br><hr><br>";
            readonly column_type: "html_script";
        }>;
        readonly digest_separator_text: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Digest Separator (text)";
            readonly read_only: false;
            readonly active: true;
            readonly default: "\\n--------------------------------------------------------------------------------\\n";
            readonly column_type: "email_script";
        }>;
        readonly digest_subject: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Digest Subject";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 100;
            readonly dropdown: "none";
        }>;
        readonly digest_template: import("../../db").Typed<string | import("../../db").Record<"sysevent_email_template"> | Now.Internal.ExplicitKey<"sysevent_email_template">, {
            readonly mandatory: false;
            readonly label: "Digest Template";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sysevent_email_template";
        }>;
        readonly digest_text: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Digest Text";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "email_script";
        }>;
        readonly digestable: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Allow Digest";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly enable_dynamic_translation: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Enable Dynamic Translation";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly event_name: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Event name";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "sysevent_name";
        }>;
        readonly event_parm_1: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Event parm 1 contains recipient";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly event_parm_2: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Event parm 2 contains recipient";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly exclude_delegates: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Exclude delegates";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly force_delivery: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Force delivery";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly from: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "From";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 100;
            readonly dropdown: "none";
        }>;
        readonly generation_type: import("../../db").Typed<"engine" | "triggered" | "event", {
            readonly mandatory: false;
            readonly label: "Send when";
            readonly read_only: false;
            readonly active: true;
            readonly default: "engine";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly triggered: {
                    readonly label: "Triggered";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly engine: {
                    readonly label: "Record inserted or updated";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly event: {
                    readonly label: "Event is fired";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly importance: import("../../db").Typed<"low" | "high", {
            readonly mandatory: false;
            readonly label: "Importance";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly low: {
                    readonly label: "Low";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly high: {
                    readonly label: "High";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly include_attachments: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Include attachments";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly item: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Item";
            readonly read_only: false;
            readonly active: true;
            readonly default: "event.parm1";
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly item_table: import("../../db").Typed<keyof Now.Internal.Tables, {
            readonly mandatory: false;
            readonly label: "Item table";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly mandatory: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Mandatory";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly message: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Message";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "email_script";
        }>;
        readonly message_html: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Message HTML";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "html_script";
        }>;
        readonly message_list: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Push Messages";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly message_text: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Message text";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "email_script";
        }>;
        readonly omit_watermark: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Omit watermark";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly push_message_only: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Push Message Only";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly recipient_fields: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Users/Groups in fields";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "field_list";
        }>;
        readonly recipient_groups: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Groups";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly recipient_users: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Users";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "glide_list";
        }>;
        readonly reply_to: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Reply to";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 100;
            readonly dropdown: "none";
        }>;
        readonly send_self: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Send to event creator";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly sms_alternate: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "SMS alternate";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "email_script";
        }>;
        readonly style: import("../../db").Typed<string | import("../../db").Record<"sysevent_email_style"> | Now.Internal.ExplicitKey<"sysevent_email_style">, {
            readonly mandatory: false;
            readonly label: "Stationery";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sysevent_email_style";
        }>;
        readonly subject: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Subject";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 100;
            readonly dropdown: "none";
        }>;
        readonly subscribable: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Subscribable";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly sys_id: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Sys ID";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "GUID";
        }>;
        readonly sys_version: import("../../db").Typed<2 | 1, {
            readonly mandatory: false;
            readonly label: "Sys version";
            readonly read_only: false;
            readonly active: true;
            readonly default: "2";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly 1: {
                    readonly label: "V1";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 2: {
                    readonly label: "V2";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly template: import("../../db").Typed<string | import("../../db").Record<"sysevent_email_template"> | Now.Internal.ExplicitKey<"sysevent_email_template">, {
            readonly mandatory: false;
            readonly label: "Email template";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sysevent_email_template";
        }>;
        readonly type: import("../../db").Typed<"email" | "vcalendar", {
            readonly mandatory: false;
            readonly label: "Type";
            readonly read_only: false;
            readonly active: true;
            readonly default: "email";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly email: {
                    readonly label: "EMAIL";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly vcalendar: {
                    readonly label: "Meeting Invitation";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly weight: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Weight";
            readonly read_only: false;
            readonly active: true;
            readonly default: 0;
        }>;
    };
};
