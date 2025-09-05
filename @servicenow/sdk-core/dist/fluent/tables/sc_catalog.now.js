"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sc_catalog = void 0;
const db_1 = require("../../db");
exports.sc_catalog = (0, db_1.Table)({
    name: 'sc_catalog',
    extends: 'sys_metadata',
    schema: {
        active: (0, db_1.BooleanColumn)({ mandatory: false, label: 'Active', read_only: false, active: true, default: true }),
        description: (0, db_1.TranslatedTextColumn)({ mandatory: false, label: 'Description', read_only: false, active: true }),
        desktop_continue_shopping: (0, db_1.StringColumn)({
            mandatory: false,
            label: "'Continue Shopping' page",
            read_only: false,
            active: true,
            maxLength: 3000,
            dropdown: 'none',
        }),
        desktop_home_page: (0, db_1.StringColumn)({
            mandatory: false,
            label: "'Catalog Home' Page",
            read_only: false,
            active: true,
            maxLength: 3000,
            dropdown: 'none',
        }),
        desktop_image: (0, db_1.GenericColumn)({
            mandatory: false,
            label: 'Desktop image',
            read_only: false,
            active: true,
            column_type: 'user_image',
        }),
        editors: (0, db_1.GenericColumn)({
            mandatory: false,
            label: 'Editors',
            read_only: false,
            active: true,
            column_type: 'glide_list',
        }),
        enable_wish_list: (0, db_1.BooleanColumn)({
            mandatory: false,
            label: 'Enable Wish List',
            read_only: false,
            active: true,
            default: false,
        }),
        manager: (0, db_1.ReferenceColumn)({
            mandatory: false,
            label: 'Manager',
            read_only: false,
            active: true,
            referenceTable: 'sys_user',
        }),
        sys_id: (0, db_1.GenericColumn)({
            mandatory: false,
            label: 'Sys ID',
            read_only: false,
            active: true,
            column_type: 'GUID',
        }),
        title: (0, db_1.TranslatedFieldColumn)({ mandatory: true, label: 'Title', read_only: false, active: true }),
    },
});
//# sourceMappingURL=sc_catalog.now.js.map