export declare const sys_user: {
    readonly name: "sys_user";
    readonly schema: {
        readonly accumulated_roles: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Accumulated roles";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 4000;
            readonly dropdown: "none";
        }>;
        readonly active: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Active";
            readonly read_only: false;
            readonly active: true;
            readonly default: true;
        }>;
        readonly avatar: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Avatar";
            readonly read_only: true;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly building: import("../../db").Typed<string | import("../../db").Record<"cmn_building"> | Now.Internal.ExplicitKey<"cmn_building">, {
            readonly mandatory: false;
            readonly label: "Building";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_building";
        }>;
        readonly calendar_integration: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Calendar integration";
            readonly read_only: false;
            readonly active: true;
            readonly default: 1;
        }>;
        readonly city: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "City";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly company: import("../../db").Typed<string | import("../../db").Record<"core_company"> | Now.Internal.ExplicitKey<"core_company">, {
            readonly mandatory: false;
            readonly label: "Company";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "core_company";
        }>;
        readonly cost_center: import("../../db").Typed<string | import("../../db").Record<"cmn_cost_center"> | Now.Internal.ExplicitKey<"cmn_cost_center">, {
            readonly mandatory: false;
            readonly label: "Cost center";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_cost_center";
        }>;
        readonly country: import("../../db").Typed<"NULL_OVERRIDE" | "FR" | "JP" | "US" | "ES" | "CN" | "GB" | "IT" | "DE" | "BR", {
            readonly mandatory: false;
            readonly label: "Country code";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 3;
            readonly dropdown: "dropdown_without_none";
            readonly choices: {
                readonly NULL_OVERRIDE: {
                    readonly label: "javascript:gs.getMessage('System ({0})', GlideLocale.get().getCurrent().getCountry())";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly FR: {
                    readonly label: "France";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly JP: {
                    readonly label: "Japan";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly US: {
                    readonly label: "United States";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly ES: {
                    readonly label: "Spain";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly CN: {
                    readonly label: "China";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly GB: {
                    readonly label: "United Kingdom";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly IT: {
                    readonly label: "Italy";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly DE: {
                    readonly label: "Germany";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly BR: {
                    readonly label: "Brazil";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly date_format: import("../../db").Typed<"NULL_OVERRIDE" | "dd/MM/yyyy" | "MM-dd-yyyy" | "dd.MM.yyyy" | "dd-MM-yyyy" | "yyyy-MM-dd", {
            readonly mandatory: false;
            readonly label: "Date format";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly 'dd/MM/yyyy': {
                    readonly label: "dd/MM/yyyy";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'MM-dd-yyyy': {
                    readonly label: "MM-dd-yyyy";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'dd.MM.yyyy': {
                    readonly label: "dd.MM.yyyy";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'dd-MM-yyyy': {
                    readonly label: "dd-MM-yyyy";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'yyyy-MM-dd': {
                    readonly label: "yyyy-MM-dd";
                    readonly sequence: 5;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly NULL_OVERRIDE: {
                    readonly label: "javascript:gs.getMessage('System ({0})', gs.getProperty('glide.sys.date_format'))";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly default_perspective: import("../../db").Typed<string | import("../../db").Record<"sys_perspective"> | Now.Internal.ExplicitKey<"sys_perspective">, {
            readonly mandatory: false;
            readonly label: "Default perspective";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "sys_perspective";
        }>;
        readonly department: import("../../db").Typed<string | import("../../db").Record<"cmn_department"> | Now.Internal.ExplicitKey<"cmn_department">, {
            readonly mandatory: false;
            readonly label: "Department";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_department";
        }>;
        readonly edu_status: import("../../db").Typed<"faculty" | "staff" | "student", {
            readonly mandatory: false;
            readonly label: "EDU Status";
            readonly read_only: false;
            readonly active: false;
            readonly default: "faculty";
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly faculty: {
                    readonly label: "Faculty";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly staff: {
                    readonly label: "Staff";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly student: {
                    readonly label: "Student";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly email: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Email";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "email";
        }>;
        readonly employee_number: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Employee number";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly enable_multifactor_authn: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Enable Multifactor Authentication";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly failed_attempts: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Failed login attempts";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly federated_id: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Federated ID";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 100;
            readonly dropdown: "none";
        }>;
        readonly first_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "First name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 50;
            readonly dropdown: "none";
        }>;
        readonly gender: import("../../db").Typed<"Male" | "Female" | "Not Specified", {
            readonly mandatory: false;
            readonly label: "Gender";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly Male: {
                    readonly label: "Male";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly Female: {
                    readonly label: "Female";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Not Specified': {
                    readonly label: "Not Specified";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly hashed_user_id: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Hashed User ID";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 200;
            readonly dropdown: "none";
        }>;
        readonly home_phone: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Home phone";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "ph_number";
        }>;
        readonly internal_integration_user: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Internal Integration User";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly introduction: import("../../db").Typed<"Ms." | "Mrs." | "Dr." | "Mr.", {
            readonly mandatory: false;
            readonly label: "Prefix";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly 'Ms.': {
                    readonly label: "Ms.";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Mrs.': {
                    readonly label: "Mrs.";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Dr.': {
                    readonly label: "Dr.";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Mr.': {
                    readonly label: "Mr.";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly last_login: import("../../db").Typed<`${number}-${number}-${number}`, {
            readonly mandatory: false;
            readonly label: "Last login";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly last_login_device: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Last login device";
            readonly read_only: false;
            readonly active: false;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly last_login_time: import("../../db").Typed<`${number}-${number}-${number} ${number}:${number}:${number}`, {
            readonly mandatory: false;
            readonly label: "Last login time";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly last_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Last name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 50;
            readonly dropdown: "none";
        }>;
        readonly last_password: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Last password";
            readonly read_only: false;
            readonly active: false;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly ldap_server: import("../../db").Typed<string | import("../../db").Record<"ldap_server_config"> | Now.Internal.ExplicitKey<"ldap_server_config">, {
            readonly mandatory: false;
            readonly label: "LDAP server";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "ldap_server_config";
        }>;
        readonly location: import("../../db").Typed<string | import("../../db").Record<"cmn_location"> | Now.Internal.ExplicitKey<"cmn_location">, {
            readonly mandatory: false;
            readonly label: "Location";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_location";
        }>;
        readonly locked_out: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Locked out";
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
        readonly middle_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Middle name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 50;
            readonly dropdown: "none";
        }>;
        readonly mobile_phone: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Mobile phone";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "ph_number";
        }>;
        readonly name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Name";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 151;
            readonly dropdown: "none";
        }>;
        readonly notification: import("../../db").Typed<number, {
            readonly mandatory: false;
            readonly label: "Notification";
            readonly read_only: false;
            readonly active: true;
            readonly default: 2;
        }>;
        readonly password_needs_reset: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Password needs reset";
            readonly read_only: false;
            readonly active: true;
        }>;
        readonly phone: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Business phone";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "ph_number";
        }>;
        readonly photo: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Photo";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "user_image";
        }>;
        readonly preferred_language: import("../../db").Typed<"en" | "NULL_OVERRIDE", {
            readonly mandatory: false;
            readonly label: "Language";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly NULL_OVERRIDE: {
                    readonly label: "javascript:gs.getMessage('System ({0})', new global.I18nUtils().getUserLanguage())";
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly en: {
                    readonly label: "English";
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
        readonly schedule: import("../../db").Typed<string | import("../../db").Record<"cmn_schedule"> | Now.Internal.ExplicitKey<"cmn_schedule">, {
            readonly mandatory: false;
            readonly label: "Schedule";
            readonly read_only: false;
            readonly active: true;
            readonly referenceTable: "cmn_schedule";
        }>;
        readonly source: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Source";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 255;
            readonly dropdown: "none";
        }>;
        readonly state: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "State / Province";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly street: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Street";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "multi_two_lines";
        }>;
        readonly sys_class_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Class";
            readonly read_only: false;
            readonly active: true;
            readonly default: "javascript:current.getTableName();";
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
        readonly sys_domain: import("../../db").Typed<import("../../db").Record<"domain"> | "global", {
            readonly mandatory: false;
            readonly label: "Domain";
            readonly read_only: false;
            readonly active: true;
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
        readonly time_format: import("../../db").Typed<"NULL_OVERRIDE" | "HH.mm.ss" | "HH:mm:ss" | "hh:mm:ss a" | "hh.mm.ss a", {
            readonly mandatory: false;
            readonly label: "Time format";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly 'HH.mm.ss': {
                    readonly label: "hh.mm.ss (24 hour)";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'HH:mm:ss': {
                    readonly label: "hh:mm:ss (24 hour)";
                    readonly sequence: 0;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'hh:mm:ss a': {
                    readonly label: "hh:mm:ss (12 hour)";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'hh.mm.ss a': {
                    readonly label: "hh.mm.ss (12 hour)";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly NULL_OVERRIDE: {
                    readonly label: "javascript:gs.getMessage('System ({0})', gs.getProperty('glide.sys.time_format'))";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly time_zone: import("../../db").Typed<"NULL_OVERRIDE" | "Japan" | "GB" | "MIT" | "Pacific/Apia" | "Pacific/Midway" | "Pacific/Niue" | "Pacific/Pago_Pago" | "Pacific/Samoa" | "US/Samoa" | "America/Adak" | "America/Atka" | "HST" | "Pacific/Fakaofo" | "Pacific/Johnston" | "Pacific/Honolulu" | "Pacific/Rarotonga" | "Pacific/Tahiti" | "SystemV/HST10" | "US/Aleutian" | "US/Hawaii" | "Pacific/Marquesas" | "AST" | "America/Anchorage" | "America/Juneau" | "America/Nome" | "America/Yakutat" | "SystemV/YST9" | "Pacific/Gambier" | "SystemV/YST9YDT" | "US/Alaska" | "America/Dawson" | "America/Ensenada" | "America/Los_Angeles" | "America/Tijuana" | "America/Vancouver" | "Canada/Pacific" | "America/Whitehorse" | "Canada/Yukon" | "PST" | "Mexico/BajaNorte" | "Pacific/Pitcairn" | "PST8PDT" | "SystemV/PST8" | "SystemV/PST8PDT" | "US/Pacific" | "US/Pacific-New" | "America/Cambridge_Bay" | "America/Chihuahua" | "America/Boise" | "America/Dawson_Creek" | "America/Hermosillo" | "America/Denver" | "America/Edmonton" | "America/Inuvik" | "America/Mazatlan" | "America/Phoenix" | "America/Yellowknife" | "America/Shiprock" | "Canada/Mountain" | "MST" | "MST7MDT" | "Mexico/BajaSur" | "Navajo" | "PNT" | "SystemV/MST7MDT" | "SystemV/MST7" | "US/Mountain" | "US/Arizona" | "America/Cancun" | "America/Belize" | "America/Chicago" | "America/Costa_Rica" | "America/El_Salvador" | "America/Managua" | "America/Guatemala" | "America/Merida" | "America/Menominee" | "America/Mexico_City" | "America/Monterrey" | "America/Rainy_River" | "America/North_Dakota/Center" | "America/Regina" | "America/Rankin_Inlet" | "America/Swift_Current" | "America/Tegucigalpa" | "CST" | "America/Winnipeg" | "Canada/Central" | "CST6CDT" | "Canada/East-Saskatchewan" | "Chile/EasterIsland" | "Canada/Saskatchewan" | "Mexico/General" | "Pacific/Galapagos" | "Pacific/Easter" | "SystemV/CST6CDT" | "US/Central" | "SystemV/CST6" | "America/Bogota" | "America/Cayman" | "America/Eirunepe" | "America/Detroit" | "America/Grand_Turk" | "America/Fort_Wayne" | "America/Guayaquil" | "America/Indiana/Indianapolis" | "America/Havana" | "America/Indiana/Knox" | "America/Indiana/Vevay" | "America/Indiana/Marengo" | "America/Indianapolis" | "America/Iqaluit" | "America/Kentucky/Louisville" | "America/Jamaica" | "America/Knox_IN" | "America/Kentucky/Monticello" | "America/Louisville" | "America/Lima" | "America/Montreal" | "America/Nassau" | "America/New_York" | "America/Panama" | "America/Pangnirtung" | "America/Nipigon" | "America/Porto_Acre" | "America/Port-au-Prince" | "America/Rio_Branco" | "America/Thunder_Bay" | "Brazil/Acre" | "Cuba" | "Canada/Eastern" | "EST" | "EST5EDT" | "IET" | "Jamaica" | "SystemV/EST5" | "SystemV/EST5EDT" | "US/Indiana-Starke" | "US/Eastern" | "US/East-Indiana" | "America/Anguilla" | "US/Michigan" | "America/Antigua" | "America/Asuncion" | "America/Aruba" | "America/Barbados" | "America/Boa_Vista" | "America/Caracas" | "America/Curacao" | "America/Cuiaba" | "America/Glace_Bay" | "America/Dominica" | "America/Grenada" | "America/Goose_Bay" | "America/Guadeloupe" | "America/Halifax" | "America/Guyana" | "America/Manaus" | "America/La_Paz" | "America/Montserrat" | "America/Martinique" | "America/Porto_Velho" | "America/Port_of_Spain" | "America/Santiago" | "America/Puerto_Rico" | "America/Santo_Domingo" | "America/St_Lucia" | "America/St_Kitts" | "America/St_Vincent" | "America/St_Thomas" | "America/Thule" | "America/Virgin" | "America/Tortola" | "Atlantic/Bermuda" | "Antarctica/Palmer" | "Atlantic/Stanley" | "Brazil/West" | "Chile/Continental" | "Canada/Atlantic" | "PRT" | "SystemV/AST4ADT" | "SystemV/AST4" | "Canada/Newfoundland" | "CNT" | "America/St_Johns" | "AGT" | "America/Araguaina" | "America/Belem" | "America/Buenos_Aires" | "America/Cayenne" | "America/Cordoba" | "America/Catamarca" | "America/Godthab" | "America/Fortaleza" | "America/Maceio" | "America/Jujuy" | "America/Mendoza" | "America/Montevideo" | "America/Miquelon" | "America/Paramaribo" | "America/Recife" | "America/Rosario" | "America/Sao_Paulo" | "BET" | "Brazil/East" | "Atlantic/South_Georgia" | "America/Noronha" | "Brazil/DeNoronha" | "Atlantic/Cape_Verde" | "America/Scoresbysund" | "Atlantic/Azores" | "Africa/Abidjan" | "Africa/Bamako" | "Africa/Accra" | "Africa/Banjul" | "Africa/Bissau" | "Africa/Casablanca" | "Africa/Dakar" | "Africa/Conakry" | "Africa/Freetown" | "Africa/El_Aaiun" | "Africa/Lome" | "Africa/Nouakchott" | "Africa/Monrovia" | "Africa/Sao_Tome" | "Africa/Ouagadougou" | "Atlantic/Canary" | "Africa/Timbuktu" | "America/Danmarkshavn" | "Atlantic/Madeira" | "Atlantic/Faeroe" | "Atlantic/Reykjavik" | "Atlantic/St_Helena" | "Eire" | "Etc/Greenwich" | "Etc/UCT" | "Etc/Universal" | "Etc/UTC" | "Etc/Zulu" | "Europe/Belfast" | "Europe/Dublin" | "Europe/London" | "Europe/Lisbon" | "GB-Eire" | "GMT0" | "Greenwich" | "GMT" | "Iceland" | "UCT" | "Portugal" | "UTC" | "WET" | "Universal" | "Zulu" | "Africa/Algiers" | "Africa/Bangui" | "Africa/Ceuta" | "Africa/Brazzaville" | "Africa/Douala" | "Africa/Lagos" | "Africa/Kinshasa" | "Africa/Malabo" | "Africa/Luanda" | "Africa/Libreville" | "Africa/Ndjamena" | "Africa/Porto-Novo" | "Africa/Niamey" | "Africa/Windhoek" | "Africa/Tunis" | "Atlantic/Jan_Mayen" | "Arctic/Longyearbyen" | "CET" | "ECT" | "Europe/Amsterdam" | "Europe/Berlin" | "Europe/Andorra" | "Europe/Belgrade" | "Europe/Brussels" | "Europe/Bratislava" | "Europe/Gibraltar" | "Europe/Copenhagen" | "Europe/Budapest" | "Europe/Ljubljana" | "Europe/Luxembourg" | "Europe/Madrid" | "Europe/Monaco" | "Europe/Malta" | "Europe/Paris" | "Europe/Oslo" | "Europe/Prague" | "Europe/Rome" | "Europe/San_Marino" | "Europe/Skopje" | "Europe/Sarajevo" | "Europe/Stockholm" | "Europe/Tirane" | "Europe/Vaduz" | "Europe/Vatican" | "Europe/Warsaw" | "Europe/Vienna" | "Europe/Zagreb" | "Europe/Zurich" | "Poland" | "ART" | "MET" | "Africa/Bujumbura" | "Africa/Blantyre" | "Africa/Cairo" | "Africa/Gaborone" | "Africa/Johannesburg" | "Africa/Kigali" | "Africa/Harare" | "Africa/Lubumbashi" | "Africa/Maseru" | "Africa/Maputo" | "Africa/Lusaka" | "Africa/Tripoli" | "Africa/Mbabane" | "Asia/Beirut" | "Asia/Amman" | "Asia/Gaza" | "Asia/Damascus" | "Asia/Jerusalem" | "Asia/Nicosia" | "Asia/Istanbul" | "CAT" | "Asia/Tel_Aviv" | "EET" | "Egypt" | "Europe/Athens" | "Europe/Bucharest" | "Europe/Chisinau" | "Europe/Helsinki" | "Europe/Kaliningrad" | "Europe/Istanbul" | "Europe/Kiev" | "Europe/Minsk" | "Europe/Riga" | "Europe/Nicosia" | "Europe/Sofia" | "Europe/Simferopol" | "Europe/Tiraspol" | "Europe/Tallinn" | "Europe/Uzhgorod" | "Europe/Vilnius" | "Libya" | "Israel" | "Europe/Zaporozhye" | "Turkey" | "Africa/Addis_Ababa" | "Africa/Asmera" | "Africa/Dar_es_Salaam" | "Africa/Djibouti" | "Africa/Khartoum" | "Africa/Kampala" | "Africa/Mogadishu" | "Africa/Nairobi" | "Antarctica/Syowa" | "Asia/Aden" | "Asia/Bahrain" | "Asia/Baghdad" | "Asia/Qatar" | "Asia/Kuwait" | "Asia/Riyadh" | "Indian/Antananarivo" | "Indian/Comoro" | "Europe/Moscow" | "Asia/Riyadh87" | "Indian/Mayotte" | "W-SU" | "Asia/Riyadh88" | "Asia/Riyadh89" | "Mideast/Riyadh89" | "Mideast/Riyadh87" | "Mideast/Riyadh88" | "Asia/Tehran" | "Iran" | "Asia/Aqtau" | "Asia/Baku" | "Asia/Dubai" | "Asia/Muscat" | "Asia/Oral" | "Asia/Tbilisi" | "Asia/Yerevan" | "Europe/Samara" | "Indian/Mahe" | "Indian/Mauritius" | "NET" | "Asia/Kabul" | "Indian/Reunion" | "Asia/Ashgabat" | "Asia/Aqtobe" | "Asia/Bishkek" | "Asia/Dushanbe" | "Asia/Ashkhabad" | "Asia/Tashkent" | "Asia/Samarkand" | "Asia/Karachi" | "Asia/Yekaterinburg" | "Indian/Kerguelen" | "PLT" | "Indian/Maldives" | "Asia/Kolkata" | "Asia/Katmandu" | "Antarctica/Vostok" | "Asia/Almaty" | "Antarctica/Mawson" | "Asia/Dacca" | "Asia/Colombo" | "Asia/Dhaka" | "Asia/Omsk" | "Asia/Novosibirsk" | "Asia/Qyzylorda" | "Asia/Thimbu" | "Asia/Thimphu" | "BST" | "Indian/Chagos" | "Asia/Rangoon" | "Indian/Cocos" | "Asia/Bangkok" | "Antarctica/Davis" | "Asia/Hovd" | "Asia/Jakarta" | "Asia/Krasnoyarsk" | "Asia/Phnom_Penh" | "Asia/Pontianak" | "Asia/Saigon" | "Asia/Vientiane" | "Indian/Christmas" | "Asia/Brunei" | "VST" | "Antarctica/Casey" | "Asia/Harbin" | "Asia/Chongqing" | "Asia/Chungking" | "Asia/Irkutsk" | "Asia/Hong_Kong" | "Asia/Kashgar" | "Asia/Macao" | "Asia/Kuching" | "Asia/Kuala_Lumpur" | "Asia/Macau" | "Asia/Makassar" | "Asia/Manila" | "Asia/Taipei" | "Asia/Shanghai" | "Asia/Singapore" | "Asia/Ujung_Pandang" | "Asia/Ulaanbaatar" | "Asia/Ulan_Bator" | "Australia/West" | "Australia/Perth" | "Asia/Urumqi" | "CTT" | "Hongkong" | "PRC" | "Singapore" | "Asia/Dili" | "Asia/Choibalsan" | "Asia/Pyongyang" | "Asia/Seoul" | "Asia/Jayapura" | "Asia/Tokyo" | "Asia/Yakutsk" | "JST" | "Pacific/Palau" | "ACT" | "ROK" | "Australia/Broken_Hill" | "Australia/Darwin" | "Australia/Adelaide" | "Australia/North" | "Australia/South" | "AET" | "Antarctica/DumontDUrville" | "Australia/Yancowinna" | "Asia/Vladivostok" | "Asia/Sakhalin" | "Australia/Canberra" | "Australia/ACT" | "Australia/Brisbane" | "Australia/Hobart" | "Australia/Lindeman" | "Australia/Queensland" | "Australia/NSW" | "Australia/Melbourne" | "Australia/Tasmania" | "Australia/Victoria" | "Australia/Sydney" | "Pacific/Guam" | "Pacific/Port_Moresby" | "Pacific/Truk" | "Pacific/Saipan" | "Pacific/Yap" | "Australia/LHI" | "Australia/Lord_Howe" | "Asia/Magadan" | "Pacific/Guadalcanal" | "Pacific/Efate" | "Pacific/Noumea" | "Pacific/Kosrae" | "Pacific/Norfolk" | "Pacific/Ponape" | "SST" | "Antarctica/South_Pole" | "Antarctica/McMurdo" | "Asia/Anadyr" | "Asia/Kamchatka" | "Kwajalein" | "NST" | "Pacific/Auckland" | "Pacific/Fiji" | "NZ" | "Pacific/Kwajalein" | "Pacific/Funafuti" | "Pacific/Tarawa" | "Pacific/Nauru" | "Pacific/Majuro" | "Pacific/Wallis" | "Pacific/Wake" | "Pacific/Chatham" | "NZ-CHAT" | "Pacific/Tongatapu" | "Pacific/Enderbury" | "Pacific/Kiritimati", {
            readonly mandatory: false;
            readonly label: "Time zone";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "dropdown_with_none";
            readonly choices: {
                readonly MIT: {
                    readonly label: "MIT";
                    readonly sequence: 445;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Apia': {
                    readonly label: "Pacific/Apia";
                    readonly sequence: 453;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Midway': {
                    readonly label: "Pacific/Midway";
                    readonly sequence: 473;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Niue': {
                    readonly label: "Pacific/Niue";
                    readonly sequence: 475;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Pago_Pago': {
                    readonly label: "Pacific/Pago_Pago";
                    readonly sequence: 478;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Samoa': {
                    readonly label: "Pacific/Samoa";
                    readonly sequence: 485;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Samoa': {
                    readonly label: "US/Samoa";
                    readonly sequence: 526;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Adak': {
                    readonly label: "America/Adak";
                    readonly sequence: 55;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Atka': {
                    readonly label: "America/Atka";
                    readonly sequence: 62;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly HST: {
                    readonly label: "HST";
                    readonly sequence: 416;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Fakaofo': {
                    readonly label: "Pacific/Fakaofo";
                    readonly sequence: 459;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Johnston': {
                    readonly label: "Pacific/Johnston";
                    readonly sequence: 467;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Honolulu': {
                    readonly label: "Pacific/Honolulu";
                    readonly sequence: 466;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Rarotonga': {
                    readonly label: "Pacific/Rarotonga";
                    readonly sequence: 483;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Tahiti': {
                    readonly label: "Pacific/Tahiti";
                    readonly sequence: 486;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/HST10': {
                    readonly label: "SystemV/HST10";
                    readonly sequence: 510;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Aleutian': {
                    readonly label: "US/Aleutian";
                    readonly sequence: 521;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Hawaii': {
                    readonly label: "US/Hawaii";
                    readonly sequence: 22;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Pacific/Marquesas': {
                    readonly label: "Pacific/Marquesas";
                    readonly sequence: 472;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly AST: {
                    readonly label: "AST";
                    readonly sequence: 277;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Anchorage': {
                    readonly label: "America/Anchorage";
                    readonly sequence: 56;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Juneau': {
                    readonly label: "America/Juneau";
                    readonly sequence: 115;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Nome': {
                    readonly label: "America/Nome";
                    readonly sequence: 140;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Yakutat': {
                    readonly label: "America/Yakutat";
                    readonly sequence: 178;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/YST9': {
                    readonly label: "SystemV/YST9";
                    readonly sequence: 515;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Gambier': {
                    readonly label: "Pacific/Gambier";
                    readonly sequence: 463;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/YST9YDT': {
                    readonly label: "SystemV/YST9YDT";
                    readonly sequence: 516;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Alaska': {
                    readonly label: "US/Alaska";
                    readonly sequence: 520;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Dawson': {
                    readonly label: "America/Dawson";
                    readonly sequence: 83;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Ensenada': {
                    readonly label: "America/Ensenada";
                    readonly sequence: 91;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Los_Angeles': {
                    readonly label: "America/Los_Angeles";
                    readonly sequence: 121;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Tijuana': {
                    readonly label: "America/Tijuana";
                    readonly sequence: 172;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Vancouver': {
                    readonly label: "America/Vancouver";
                    readonly sequence: 174;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Pacific': {
                    readonly label: "Canada/Pacific";
                    readonly sequence: 5;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'America/Whitehorse': {
                    readonly label: "America/Whitehorse";
                    readonly sequence: 176;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Yukon': {
                    readonly label: "Canada/Yukon";
                    readonly sequence: 319;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly PST: {
                    readonly label: "PST";
                    readonly sequence: 499;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Mexico/BajaNorte': {
                    readonly label: "Mexico/BajaNorte";
                    readonly sequence: 439;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Pitcairn': {
                    readonly label: "Pacific/Pitcairn";
                    readonly sequence: 480;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly PST8PDT: {
                    readonly label: "PST8PDT";
                    readonly sequence: 500;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/PST8': {
                    readonly label: "SystemV/PST8";
                    readonly sequence: 513;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/PST8PDT': {
                    readonly label: "SystemV/PST8PDT";
                    readonly sequence: 514;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Pacific': {
                    readonly label: "US/Pacific";
                    readonly sequence: 24;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'US/Pacific-New': {
                    readonly label: "US/Pacific-New";
                    readonly sequence: 525;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Cambridge_Bay': {
                    readonly label: "America/Cambridge_Bay";
                    readonly sequence: 70;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Chihuahua': {
                    readonly label: "America/Chihuahua";
                    readonly sequence: 77;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Boise': {
                    readonly label: "America/Boise";
                    readonly sequence: 68;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Dawson_Creek': {
                    readonly label: "America/Dawson_Creek";
                    readonly sequence: 84;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Hermosillo': {
                    readonly label: "America/Hermosillo";
                    readonly sequence: 105;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Denver': {
                    readonly label: "America/Denver";
                    readonly sequence: 85;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Edmonton': {
                    readonly label: "America/Edmonton";
                    readonly sequence: 88;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Inuvik': {
                    readonly label: "America/Inuvik";
                    readonly sequence: 111;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Mazatlan': {
                    readonly label: "America/Mazatlan";
                    readonly sequence: 127;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Phoenix': {
                    readonly label: "America/Phoenix";
                    readonly sequence: 146;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Yellowknife': {
                    readonly label: "America/Yellowknife";
                    readonly sequence: 179;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Shiprock': {
                    readonly label: "America/Shiprock";
                    readonly sequence: 162;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Mountain': {
                    readonly label: "Canada/Mountain";
                    readonly sequence: 4;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly MST: {
                    readonly label: "MST";
                    readonly sequence: 446;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly MST7MDT: {
                    readonly label: "MST7MDT";
                    readonly sequence: 447;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Mexico/BajaSur': {
                    readonly label: "Mexico/BajaSur";
                    readonly sequence: 440;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Navajo: {
                    readonly label: "Navajo";
                    readonly sequence: 448;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly PNT: {
                    readonly label: "PNT";
                    readonly sequence: 494;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/MST7MDT': {
                    readonly label: "SystemV/MST7MDT";
                    readonly sequence: 512;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/MST7': {
                    readonly label: "SystemV/MST7";
                    readonly sequence: 511;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Mountain': {
                    readonly label: "US/Mountain";
                    readonly sequence: 23;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'US/Arizona': {
                    readonly label: "US/Arizona";
                    readonly sequence: 19;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'America/Cancun': {
                    readonly label: "America/Cancun";
                    readonly sequence: 71;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Belize': {
                    readonly label: "America/Belize";
                    readonly sequence: 65;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Chicago': {
                    readonly label: "America/Chicago";
                    readonly sequence: 76;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Costa_Rica': {
                    readonly label: "America/Costa_Rica";
                    readonly sequence: 79;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/El_Salvador': {
                    readonly label: "America/El_Salvador";
                    readonly sequence: 90;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Managua': {
                    readonly label: "America/Managua";
                    readonly sequence: 124;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Guatemala': {
                    readonly label: "America/Guatemala";
                    readonly sequence: 100;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Merida': {
                    readonly label: "America/Merida";
                    readonly sequence: 130;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Menominee': {
                    readonly label: "America/Menominee";
                    readonly sequence: 129;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Mexico_City': {
                    readonly label: "America/Mexico_City";
                    readonly sequence: 131;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Monterrey': {
                    readonly label: "America/Monterrey";
                    readonly sequence: 133;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Rainy_River': {
                    readonly label: "America/Rainy_River";
                    readonly sequence: 152;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/North_Dakota/Center': {
                    readonly label: "America/North_Dakota/Center";
                    readonly sequence: 142;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Regina': {
                    readonly label: "America/Regina";
                    readonly sequence: 155;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Rankin_Inlet': {
                    readonly label: "America/Rankin_Inlet";
                    readonly sequence: 153;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Swift_Current': {
                    readonly label: "America/Swift_Current";
                    readonly sequence: 168;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Tegucigalpa': {
                    readonly label: "America/Tegucigalpa";
                    readonly sequence: 169;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly CST: {
                    readonly label: "CST";
                    readonly sequence: 325;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Winnipeg': {
                    readonly label: "America/Winnipeg";
                    readonly sequence: 177;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Central': {
                    readonly label: "Canada/Central";
                    readonly sequence: 2;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly CST6CDT: {
                    readonly label: "CST6CDT";
                    readonly sequence: 326;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/East-Saskatchewan': {
                    readonly label: "Canada/East-Saskatchewan";
                    readonly sequence: 316;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Chile/EasterIsland': {
                    readonly label: "Chile/EasterIsland";
                    readonly sequence: 323;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Saskatchewan': {
                    readonly label: "Canada/Saskatchewan";
                    readonly sequence: 318;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Mexico/General': {
                    readonly label: "Mexico/General";
                    readonly sequence: 441;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Galapagos': {
                    readonly label: "Pacific/Galapagos";
                    readonly sequence: 462;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Easter': {
                    readonly label: "Pacific/Easter";
                    readonly sequence: 456;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/CST6CDT': {
                    readonly label: "SystemV/CST6CDT";
                    readonly sequence: 507;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Central': {
                    readonly label: "US/Central";
                    readonly sequence: 20;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'SystemV/CST6': {
                    readonly label: "SystemV/CST6";
                    readonly sequence: 506;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Bogota': {
                    readonly label: "America/Bogota";
                    readonly sequence: 67;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Cayman': {
                    readonly label: "America/Cayman";
                    readonly sequence: 75;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Eirunepe': {
                    readonly label: "America/Eirunepe";
                    readonly sequence: 89;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Detroit': {
                    readonly label: "America/Detroit";
                    readonly sequence: 86;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Grand_Turk': {
                    readonly label: "America/Grand_Turk";
                    readonly sequence: 97;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Fort_Wayne': {
                    readonly label: "America/Fort_Wayne";
                    readonly sequence: 93;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Guayaquil': {
                    readonly label: "America/Guayaquil";
                    readonly sequence: 101;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Indiana/Indianapolis': {
                    readonly label: "America/Indiana/Indianapolis";
                    readonly sequence: 106;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Havana': {
                    readonly label: "America/Havana";
                    readonly sequence: 104;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Indiana/Knox': {
                    readonly label: "America/Indiana/Knox";
                    readonly sequence: 107;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Indiana/Vevay': {
                    readonly label: "America/Indiana/Vevay";
                    readonly sequence: 109;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Indiana/Marengo': {
                    readonly label: "America/Indiana/Marengo";
                    readonly sequence: 108;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Indianapolis': {
                    readonly label: "America/Indianapolis";
                    readonly sequence: 110;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Iqaluit': {
                    readonly label: "America/Iqaluit";
                    readonly sequence: 112;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Kentucky/Louisville': {
                    readonly label: "America/Kentucky/Louisville";
                    readonly sequence: 116;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Jamaica': {
                    readonly label: "America/Jamaica";
                    readonly sequence: 113;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Knox_IN': {
                    readonly label: "America/Knox_IN";
                    readonly sequence: 118;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Kentucky/Monticello': {
                    readonly label: "America/Kentucky/Monticello";
                    readonly sequence: 117;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Louisville': {
                    readonly label: "America/Louisville";
                    readonly sequence: 122;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Lima': {
                    readonly label: "America/Lima";
                    readonly sequence: 120;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Montreal': {
                    readonly label: "America/Montreal";
                    readonly sequence: 135;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Nassau': {
                    readonly label: "America/Nassau";
                    readonly sequence: 137;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/New_York': {
                    readonly label: "America/New_York";
                    readonly sequence: 138;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Panama': {
                    readonly label: "America/Panama";
                    readonly sequence: 143;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Pangnirtung': {
                    readonly label: "America/Pangnirtung";
                    readonly sequence: 144;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Nipigon': {
                    readonly label: "America/Nipigon";
                    readonly sequence: 139;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Porto_Acre': {
                    readonly label: "America/Porto_Acre";
                    readonly sequence: 148;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Port-au-Prince': {
                    readonly label: "America/Port-au-Prince";
                    readonly sequence: 147;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Rio_Branco': {
                    readonly label: "America/Rio_Branco";
                    readonly sequence: 156;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Thunder_Bay': {
                    readonly label: "America/Thunder_Bay";
                    readonly sequence: 171;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Brazil/Acre': {
                    readonly label: "Brazil/Acre";
                    readonly sequence: 311;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Cuba: {
                    readonly label: "Cuba";
                    readonly sequence: 328;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Eastern': {
                    readonly label: "Canada/Eastern";
                    readonly sequence: 3;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly EST: {
                    readonly label: "EST";
                    readonly sequence: 334;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly EST5EDT: {
                    readonly label: "EST5EDT";
                    readonly sequence: 335;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly IET: {
                    readonly label: "IET";
                    readonly sequence: 418;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Jamaica: {
                    readonly label: "Jamaica";
                    readonly sequence: 433;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/EST5': {
                    readonly label: "SystemV/EST5";
                    readonly sequence: 508;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/EST5EDT': {
                    readonly label: "SystemV/EST5EDT";
                    readonly sequence: 509;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Indiana-Starke': {
                    readonly label: "US/Indiana-Starke";
                    readonly sequence: 523;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Eastern': {
                    readonly label: "US/Eastern";
                    readonly sequence: 21;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'US/East-Indiana': {
                    readonly label: "US/East-Indiana";
                    readonly sequence: 522;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Anguilla': {
                    readonly label: "America/Anguilla";
                    readonly sequence: 57;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'US/Michigan': {
                    readonly label: "US/Michigan";
                    readonly sequence: 524;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Antigua': {
                    readonly label: "America/Antigua";
                    readonly sequence: 58;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Asuncion': {
                    readonly label: "America/Asuncion";
                    readonly sequence: 61;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Aruba': {
                    readonly label: "America/Aruba";
                    readonly sequence: 60;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Barbados': {
                    readonly label: "America/Barbados";
                    readonly sequence: 63;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Boa_Vista': {
                    readonly label: "America/Boa_Vista";
                    readonly sequence: 66;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Caracas': {
                    readonly label: "America/Caracas";
                    readonly sequence: 72;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Curacao': {
                    readonly label: "America/Curacao";
                    readonly sequence: 81;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Cuiaba': {
                    readonly label: "America/Cuiaba";
                    readonly sequence: 80;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Glace_Bay': {
                    readonly label: "America/Glace_Bay";
                    readonly sequence: 94;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Dominica': {
                    readonly label: "America/Dominica";
                    readonly sequence: 87;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Grenada': {
                    readonly label: "America/Grenada";
                    readonly sequence: 98;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Goose_Bay': {
                    readonly label: "America/Goose_Bay";
                    readonly sequence: 96;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Guadeloupe': {
                    readonly label: "America/Guadeloupe";
                    readonly sequence: 99;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Halifax': {
                    readonly label: "America/Halifax";
                    readonly sequence: 103;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Guyana': {
                    readonly label: "America/Guyana";
                    readonly sequence: 102;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Manaus': {
                    readonly label: "America/Manaus";
                    readonly sequence: 125;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/La_Paz': {
                    readonly label: "America/La_Paz";
                    readonly sequence: 119;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Montserrat': {
                    readonly label: "America/Montserrat";
                    readonly sequence: 136;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Martinique': {
                    readonly label: "America/Martinique";
                    readonly sequence: 126;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Porto_Velho': {
                    readonly label: "America/Porto_Velho";
                    readonly sequence: 149;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Port_of_Spain': {
                    readonly label: "America/Port_of_Spain";
                    readonly sequence: 150;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Santiago': {
                    readonly label: "America/Santiago";
                    readonly sequence: 158;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Puerto_Rico': {
                    readonly label: "America/Puerto_Rico";
                    readonly sequence: 151;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Santo_Domingo': {
                    readonly label: "America/Santo_Domingo";
                    readonly sequence: 159;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/St_Lucia': {
                    readonly label: "America/St_Lucia";
                    readonly sequence: 165;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/St_Kitts': {
                    readonly label: "America/St_Kitts";
                    readonly sequence: 164;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/St_Vincent': {
                    readonly label: "America/St_Vincent";
                    readonly sequence: 167;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/St_Thomas': {
                    readonly label: "America/St_Thomas";
                    readonly sequence: 166;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Thule': {
                    readonly label: "America/Thule";
                    readonly sequence: 170;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Virgin': {
                    readonly label: "America/Virgin";
                    readonly sequence: 175;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Tortola': {
                    readonly label: "America/Tortola";
                    readonly sequence: 173;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Bermuda': {
                    readonly label: "Atlantic/Bermuda";
                    readonly sequence: 279;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/Palmer': {
                    readonly label: "Antarctica/Palmer";
                    readonly sequence: 185;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Stanley': {
                    readonly label: "Atlantic/Stanley";
                    readonly sequence: 287;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Brazil/West': {
                    readonly label: "Brazil/West";
                    readonly sequence: 314;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Chile/Continental': {
                    readonly label: "Chile/Continental";
                    readonly sequence: 322;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Atlantic': {
                    readonly label: "Canada/Atlantic";
                    readonly sequence: 1;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly PRT: {
                    readonly label: "PRT";
                    readonly sequence: 498;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/AST4ADT': {
                    readonly label: "SystemV/AST4ADT";
                    readonly sequence: 505;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'SystemV/AST4': {
                    readonly label: "SystemV/AST4";
                    readonly sequence: 504;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Canada/Newfoundland': {
                    readonly label: "Canada/Newfoundland";
                    readonly sequence: 317;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly CNT: {
                    readonly label: "CNT";
                    readonly sequence: 324;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/St_Johns': {
                    readonly label: "America/St_Johns";
                    readonly sequence: 163;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly AGT: {
                    readonly label: "AGT";
                    readonly sequence: 54;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Araguaina': {
                    readonly label: "America/Araguaina";
                    readonly sequence: 59;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Belem': {
                    readonly label: "America/Belem";
                    readonly sequence: 64;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Buenos_Aires': {
                    readonly label: "America/Buenos_Aires";
                    readonly sequence: 69;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Cayenne': {
                    readonly label: "America/Cayenne";
                    readonly sequence: 74;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Cordoba': {
                    readonly label: "America/Cordoba";
                    readonly sequence: 78;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Catamarca': {
                    readonly label: "America/Catamarca";
                    readonly sequence: 73;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Godthab': {
                    readonly label: "America/Godthab";
                    readonly sequence: 95;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Fortaleza': {
                    readonly label: "America/Fortaleza";
                    readonly sequence: 92;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Maceio': {
                    readonly label: "America/Maceio";
                    readonly sequence: 123;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Jujuy': {
                    readonly label: "America/Jujuy";
                    readonly sequence: 114;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Mendoza': {
                    readonly label: "America/Mendoza";
                    readonly sequence: 128;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Montevideo': {
                    readonly label: "America/Montevideo";
                    readonly sequence: 134;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Miquelon': {
                    readonly label: "America/Miquelon";
                    readonly sequence: 132;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Paramaribo': {
                    readonly label: "America/Paramaribo";
                    readonly sequence: 145;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Recife': {
                    readonly label: "America/Recife";
                    readonly sequence: 154;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Rosario': {
                    readonly label: "America/Rosario";
                    readonly sequence: 157;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Sao_Paulo': {
                    readonly label: "America/Sao_Paulo";
                    readonly sequence: 160;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly BET: {
                    readonly label: "BET";
                    readonly sequence: 310;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Brazil/East': {
                    readonly label: "Brazil/East";
                    readonly sequence: 313;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/South_Georgia': {
                    readonly label: "Atlantic/South_Georgia";
                    readonly sequence: 286;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Noronha': {
                    readonly label: "America/Noronha";
                    readonly sequence: 141;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Brazil/DeNoronha': {
                    readonly label: "Brazil/DeNoronha";
                    readonly sequence: 312;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Cape_Verde': {
                    readonly label: "Atlantic/Cape_Verde";
                    readonly sequence: 281;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Scoresbysund': {
                    readonly label: "America/Scoresbysund";
                    readonly sequence: 161;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Azores': {
                    readonly label: "Atlantic/Azores";
                    readonly sequence: 278;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Abidjan': {
                    readonly label: "Africa/Abidjan";
                    readonly sequence: 2;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Bamako': {
                    readonly label: "Africa/Bamako";
                    readonly sequence: 7;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Accra': {
                    readonly label: "Africa/Accra";
                    readonly sequence: 3;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Banjul': {
                    readonly label: "Africa/Banjul";
                    readonly sequence: 9;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Bissau': {
                    readonly label: "Africa/Bissau";
                    readonly sequence: 10;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Casablanca': {
                    readonly label: "Africa/Casablanca";
                    readonly sequence: 15;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Dakar': {
                    readonly label: "Africa/Dakar";
                    readonly sequence: 18;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Conakry': {
                    readonly label: "Africa/Conakry";
                    readonly sequence: 17;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Freetown': {
                    readonly label: "Africa/Freetown";
                    readonly sequence: 23;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/El_Aaiun': {
                    readonly label: "Africa/El_Aaiun";
                    readonly sequence: 22;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Lome': {
                    readonly label: "Africa/Lome";
                    readonly sequence: 33;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Nouakchott': {
                    readonly label: "Africa/Nouakchott";
                    readonly sequence: 46;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Monrovia': {
                    readonly label: "Africa/Monrovia";
                    readonly sequence: 42;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Sao_Tome': {
                    readonly label: "Africa/Sao_Tome";
                    readonly sequence: 49;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Ouagadougou': {
                    readonly label: "Africa/Ouagadougou";
                    readonly sequence: 47;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Canary': {
                    readonly label: "Atlantic/Canary";
                    readonly sequence: 280;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Timbuktu': {
                    readonly label: "Africa/Timbuktu";
                    readonly sequence: 50;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'America/Danmarkshavn': {
                    readonly label: "America/Danmarkshavn";
                    readonly sequence: 82;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Madeira': {
                    readonly label: "Atlantic/Madeira";
                    readonly sequence: 284;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Faeroe': {
                    readonly label: "Atlantic/Faeroe";
                    readonly sequence: 282;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Reykjavik': {
                    readonly label: "Atlantic/Reykjavik";
                    readonly sequence: 285;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/St_Helena': {
                    readonly label: "Atlantic/St_Helena";
                    readonly sequence: 288;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Eire: {
                    readonly label: "Eire";
                    readonly sequence: 333;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Etc/Greenwich': {
                    readonly label: "Etc/Greenwich";
                    readonly sequence: 366;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Etc/UCT': {
                    readonly label: "Etc/UCT";
                    readonly sequence: 367;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Etc/Universal': {
                    readonly label: "Etc/Universal";
                    readonly sequence: 368;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Etc/UTC': {
                    readonly label: "Etc/UTC";
                    readonly sequence: 369;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Etc/Zulu': {
                    readonly label: "Etc/Zulu";
                    readonly sequence: 370;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Belfast': {
                    readonly label: "Europe/Belfast";
                    readonly sequence: 373;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Dublin': {
                    readonly label: "Europe/Dublin";
                    readonly sequence: 10;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/London': {
                    readonly label: "Europe/London";
                    readonly sequence: 11;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Lisbon': {
                    readonly label: "Europe/Lisbon";
                    readonly sequence: 384;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'GB-Eire': {
                    readonly label: "GB-Eire";
                    readonly sequence: 413;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly GB: {
                    readonly label: "GB";
                    readonly sequence: 412;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly GMT0: {
                    readonly label: "GMT0";
                    readonly sequence: 414;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Greenwich: {
                    readonly label: "Greenwich";
                    readonly sequence: 415;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly GMT: {
                    readonly label: "GMT";
                    readonly sequence: 17;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly Iceland: {
                    readonly label: "Iceland";
                    readonly sequence: 417;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly UCT: {
                    readonly label: "UCT";
                    readonly sequence: 518;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Portugal: {
                    readonly label: "Portugal";
                    readonly sequence: 496;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly UTC: {
                    readonly label: "UTC";
                    readonly sequence: 527;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly WET: {
                    readonly label: "WET";
                    readonly sequence: 530;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Universal: {
                    readonly label: "Universal";
                    readonly sequence: 519;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Zulu: {
                    readonly label: "Zulu";
                    readonly sequence: 531;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Algiers': {
                    readonly label: "Africa/Algiers";
                    readonly sequence: 5;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Bangui': {
                    readonly label: "Africa/Bangui";
                    readonly sequence: 8;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Ceuta': {
                    readonly label: "Africa/Ceuta";
                    readonly sequence: 16;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Brazzaville': {
                    readonly label: "Africa/Brazzaville";
                    readonly sequence: 12;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Douala': {
                    readonly label: "Africa/Douala";
                    readonly sequence: 21;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Lagos': {
                    readonly label: "Africa/Lagos";
                    readonly sequence: 31;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Kinshasa': {
                    readonly label: "Africa/Kinshasa";
                    readonly sequence: 30;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Malabo': {
                    readonly label: "Africa/Malabo";
                    readonly sequence: 37;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Luanda': {
                    readonly label: "Africa/Luanda";
                    readonly sequence: 34;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Libreville': {
                    readonly label: "Africa/Libreville";
                    readonly sequence: 32;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Ndjamena': {
                    readonly label: "Africa/Ndjamena";
                    readonly sequence: 44;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Porto-Novo': {
                    readonly label: "Africa/Porto-Novo";
                    readonly sequence: 48;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Niamey': {
                    readonly label: "Africa/Niamey";
                    readonly sequence: 45;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Windhoek': {
                    readonly label: "Africa/Windhoek";
                    readonly sequence: 53;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Tunis': {
                    readonly label: "Africa/Tunis";
                    readonly sequence: 52;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Atlantic/Jan_Mayen': {
                    readonly label: "Atlantic/Jan_Mayen";
                    readonly sequence: 283;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Arctic/Longyearbyen': {
                    readonly label: "Arctic/Longyearbyen";
                    readonly sequence: 189;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly CET: {
                    readonly label: "CET";
                    readonly sequence: 321;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly ECT: {
                    readonly label: "ECT";
                    readonly sequence: 330;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Amsterdam': {
                    readonly label: "Europe/Amsterdam";
                    readonly sequence: 6;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Berlin': {
                    readonly label: "Europe/Berlin";
                    readonly sequence: 7;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Andorra': {
                    readonly label: "Europe/Andorra";
                    readonly sequence: 371;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Belgrade': {
                    readonly label: "Europe/Belgrade";
                    readonly sequence: 374;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Brussels': {
                    readonly label: "Europe/Brussels";
                    readonly sequence: 8;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Bratislava': {
                    readonly label: "Europe/Bratislava";
                    readonly sequence: 375;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Gibraltar': {
                    readonly label: "Europe/Gibraltar";
                    readonly sequence: 379;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Copenhagen': {
                    readonly label: "Europe/Copenhagen";
                    readonly sequence: 9;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Budapest': {
                    readonly label: "Europe/Budapest";
                    readonly sequence: 377;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Ljubljana': {
                    readonly label: "Europe/Ljubljana";
                    readonly sequence: 385;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Luxembourg': {
                    readonly label: "Europe/Luxembourg";
                    readonly sequence: 386;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Madrid': {
                    readonly label: "Europe/Madrid";
                    readonly sequence: 12;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Monaco': {
                    readonly label: "Europe/Monaco";
                    readonly sequence: 389;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Malta': {
                    readonly label: "Europe/Malta";
                    readonly sequence: 387;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Paris': {
                    readonly label: "Europe/Paris";
                    readonly sequence: 13;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Oslo': {
                    readonly label: "Europe/Oslo";
                    readonly sequence: 392;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Prague': {
                    readonly label: "Europe/Prague";
                    readonly sequence: 393;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Rome': {
                    readonly label: "Europe/Rome";
                    readonly sequence: 14;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/San_Marino': {
                    readonly label: "Europe/San_Marino";
                    readonly sequence: 396;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Skopje': {
                    readonly label: "Europe/Skopje";
                    readonly sequence: 399;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Sarajevo': {
                    readonly label: "Europe/Sarajevo";
                    readonly sequence: 397;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Stockholm': {
                    readonly label: "Europe/Stockholm";
                    readonly sequence: 15;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Europe/Tirane': {
                    readonly label: "Europe/Tirane";
                    readonly sequence: 402;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Vaduz': {
                    readonly label: "Europe/Vaduz";
                    readonly sequence: 405;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Vatican': {
                    readonly label: "Europe/Vatican";
                    readonly sequence: 406;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Warsaw': {
                    readonly label: "Europe/Warsaw";
                    readonly sequence: 409;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Vienna': {
                    readonly label: "Europe/Vienna";
                    readonly sequence: 407;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Zagreb': {
                    readonly label: "Europe/Zagreb";
                    readonly sequence: 410;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Zurich': {
                    readonly label: "Europe/Zurich";
                    readonly sequence: 16;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly Poland: {
                    readonly label: "Poland";
                    readonly sequence: 495;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly ART: {
                    readonly label: "ART";
                    readonly sequence: 190;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly MET: {
                    readonly label: "MET";
                    readonly sequence: 438;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Bujumbura': {
                    readonly label: "Africa/Bujumbura";
                    readonly sequence: 13;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Blantyre': {
                    readonly label: "Africa/Blantyre";
                    readonly sequence: 11;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Cairo': {
                    readonly label: "Africa/Cairo";
                    readonly sequence: 14;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Gaborone': {
                    readonly label: "Africa/Gaborone";
                    readonly sequence: 24;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Johannesburg': {
                    readonly label: "Africa/Johannesburg";
                    readonly sequence: 26;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Kigali': {
                    readonly label: "Africa/Kigali";
                    readonly sequence: 29;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Harare': {
                    readonly label: "Africa/Harare";
                    readonly sequence: 25;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Lubumbashi': {
                    readonly label: "Africa/Lubumbashi";
                    readonly sequence: 35;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Maseru': {
                    readonly label: "Africa/Maseru";
                    readonly sequence: 39;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Maputo': {
                    readonly label: "Africa/Maputo";
                    readonly sequence: 38;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Lusaka': {
                    readonly label: "Africa/Lusaka";
                    readonly sequence: 36;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Tripoli': {
                    readonly label: "Africa/Tripoli";
                    readonly sequence: 51;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Mbabane': {
                    readonly label: "Africa/Mbabane";
                    readonly sequence: 40;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Beirut': {
                    readonly label: "Asia/Beirut";
                    readonly sequence: 203;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Amman': {
                    readonly label: "Asia/Amman";
                    readonly sequence: 193;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Gaza': {
                    readonly label: "Asia/Gaza";
                    readonly sequence: 216;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Damascus': {
                    readonly label: "Asia/Damascus";
                    readonly sequence: 211;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Jerusalem': {
                    readonly label: "Asia/Jerusalem";
                    readonly sequence: 224;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Nicosia': {
                    readonly label: "Asia/Nicosia";
                    readonly sequence: 240;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Istanbul': {
                    readonly label: "Asia/Istanbul";
                    readonly sequence: 221;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly CAT: {
                    readonly label: "CAT";
                    readonly sequence: 320;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Tel_Aviv': {
                    readonly label: "Asia/Tel_Aviv";
                    readonly sequence: 264;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly EET: {
                    readonly label: "EET";
                    readonly sequence: 331;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Egypt: {
                    readonly label: "Egypt";
                    readonly sequence: 332;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Athens': {
                    readonly label: "Europe/Athens";
                    readonly sequence: 372;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Bucharest': {
                    readonly label: "Europe/Bucharest";
                    readonly sequence: 376;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Chisinau': {
                    readonly label: "Europe/Chisinau";
                    readonly sequence: 378;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Helsinki': {
                    readonly label: "Europe/Helsinki";
                    readonly sequence: 380;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Kaliningrad': {
                    readonly label: "Europe/Kaliningrad";
                    readonly sequence: 382;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Istanbul': {
                    readonly label: "Europe/Istanbul";
                    readonly sequence: 381;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Kiev': {
                    readonly label: "Europe/Kiev";
                    readonly sequence: 383;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Minsk': {
                    readonly label: "Europe/Minsk";
                    readonly sequence: 388;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Riga': {
                    readonly label: "Europe/Riga";
                    readonly sequence: 394;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Nicosia': {
                    readonly label: "Europe/Nicosia";
                    readonly sequence: 391;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Sofia': {
                    readonly label: "Europe/Sofia";
                    readonly sequence: 400;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Simferopol': {
                    readonly label: "Europe/Simferopol";
                    readonly sequence: 398;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Tiraspol': {
                    readonly label: "Europe/Tiraspol";
                    readonly sequence: 403;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Tallinn': {
                    readonly label: "Europe/Tallinn";
                    readonly sequence: 401;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Uzhgorod': {
                    readonly label: "Europe/Uzhgorod";
                    readonly sequence: 404;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Vilnius': {
                    readonly label: "Europe/Vilnius";
                    readonly sequence: 408;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Libya: {
                    readonly label: "Libya";
                    readonly sequence: 437;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Israel: {
                    readonly label: "Israel";
                    readonly sequence: 431;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Zaporozhye': {
                    readonly label: "Europe/Zaporozhye";
                    readonly sequence: 411;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Turkey: {
                    readonly label: "Turkey";
                    readonly sequence: 517;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Addis_Ababa': {
                    readonly label: "EAT";
                    readonly sequence: 329;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Asmera': {
                    readonly label: "Africa/Asmera";
                    readonly sequence: 6;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Dar_es_Salaam': {
                    readonly label: "Africa/Dar_es_Salaam";
                    readonly sequence: 19;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Djibouti': {
                    readonly label: "Africa/Djibouti";
                    readonly sequence: 20;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Khartoum': {
                    readonly label: "Africa/Khartoum";
                    readonly sequence: 28;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Kampala': {
                    readonly label: "Africa/Kampala";
                    readonly sequence: 27;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Mogadishu': {
                    readonly label: "Africa/Mogadishu";
                    readonly sequence: 41;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Africa/Nairobi': {
                    readonly label: "Africa/Nairobi";
                    readonly sequence: 43;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/Syowa': {
                    readonly label: "Antarctica/Syowa";
                    readonly sequence: 187;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Aden': {
                    readonly label: "Asia/Aden";
                    readonly sequence: 191;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Bahrain': {
                    readonly label: "Asia/Bahrain";
                    readonly sequence: 200;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Baghdad': {
                    readonly label: "Asia/Baghdad";
                    readonly sequence: 199;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Qatar': {
                    readonly label: "Asia/Qatar";
                    readonly sequence: 247;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Kuwait': {
                    readonly label: "Asia/Kuwait";
                    readonly sequence: 233;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Riyadh': {
                    readonly label: "Asia/Riyadh";
                    readonly sequence: 250;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Antananarivo': {
                    readonly label: "Indian/Antananarivo";
                    readonly sequence: 419;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Comoro': {
                    readonly label: "Indian/Comoro";
                    readonly sequence: 423;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Moscow': {
                    readonly label: "Europe/Moscow";
                    readonly sequence: 390;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Riyadh87': {
                    readonly label: "Asia/Riyadh87";
                    readonly sequence: 251;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Mayotte': {
                    readonly label: "Indian/Mayotte";
                    readonly sequence: 428;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'W-SU': {
                    readonly label: "W-SU";
                    readonly sequence: 529;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Riyadh88': {
                    readonly label: "Asia/Riyadh88";
                    readonly sequence: 252;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Riyadh89': {
                    readonly label: "Asia/Riyadh89";
                    readonly sequence: 253;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Mideast/Riyadh89': {
                    readonly label: "Mideast/Riyadh89";
                    readonly sequence: 444;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Mideast/Riyadh87': {
                    readonly label: "Mideast/Riyadh87";
                    readonly sequence: 442;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Mideast/Riyadh88': {
                    readonly label: "Mideast/Riyadh88";
                    readonly sequence: 443;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Tehran': {
                    readonly label: "Asia/Tehran";
                    readonly sequence: 263;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Iran: {
                    readonly label: "Iran";
                    readonly sequence: 430;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Aqtau': {
                    readonly label: "Asia/Aqtau";
                    readonly sequence: 195;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Baku': {
                    readonly label: "Asia/Baku";
                    readonly sequence: 201;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Dubai': {
                    readonly label: "Asia/Dubai";
                    readonly sequence: 214;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Muscat': {
                    readonly label: "Asia/Muscat";
                    readonly sequence: 239;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Oral': {
                    readonly label: "Asia/Oral";
                    readonly sequence: 243;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Tbilisi': {
                    readonly label: "Asia/Tbilisi";
                    readonly sequence: 262;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Yerevan': {
                    readonly label: "Asia/Yerevan";
                    readonly sequence: 276;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Europe/Samara': {
                    readonly label: "Europe/Samara";
                    readonly sequence: 395;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Mahe': {
                    readonly label: "Indian/Mahe";
                    readonly sequence: 425;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Mauritius': {
                    readonly label: "Indian/Mauritius";
                    readonly sequence: 427;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly NET: {
                    readonly label: "NET";
                    readonly sequence: 449;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Kabul': {
                    readonly label: "Asia/Kabul";
                    readonly sequence: 225;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Reunion': {
                    readonly label: "Indian/Reunion";
                    readonly sequence: 429;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Ashgabat': {
                    readonly label: "Asia/Ashgabat";
                    readonly sequence: 197;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Aqtobe': {
                    readonly label: "Asia/Aqtobe";
                    readonly sequence: 196;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Bishkek': {
                    readonly label: "Asia/Bishkek";
                    readonly sequence: 204;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Dushanbe': {
                    readonly label: "Asia/Dushanbe";
                    readonly sequence: 215;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Ashkhabad': {
                    readonly label: "Asia/Ashkhabad";
                    readonly sequence: 198;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Tashkent': {
                    readonly label: "Asia/Tashkent";
                    readonly sequence: 261;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Samarkand': {
                    readonly label: "Asia/Samarkand";
                    readonly sequence: 256;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Karachi': {
                    readonly label: "Asia/Karachi";
                    readonly sequence: 227;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Yekaterinburg': {
                    readonly label: "Asia/Yekaterinburg";
                    readonly sequence: 275;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Kerguelen': {
                    readonly label: "Indian/Kerguelen";
                    readonly sequence: 424;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly PLT: {
                    readonly label: "PLT";
                    readonly sequence: 493;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Maldives': {
                    readonly label: "Indian/Maldives";
                    readonly sequence: 426;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Kolkata': {
                    readonly label: "IST";
                    readonly sequence: 432;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Katmandu': {
                    readonly label: "Asia/Katmandu";
                    readonly sequence: 229;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/Vostok': {
                    readonly label: "Antarctica/Vostok";
                    readonly sequence: 188;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Almaty': {
                    readonly label: "Asia/Almaty";
                    readonly sequence: 192;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/Mawson': {
                    readonly label: "Antarctica/Mawson";
                    readonly sequence: 183;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Dacca': {
                    readonly label: "Asia/Dacca";
                    readonly sequence: 210;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Colombo': {
                    readonly label: "Asia/Colombo";
                    readonly sequence: 209;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Dhaka': {
                    readonly label: "Asia/Dhaka";
                    readonly sequence: 212;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Omsk': {
                    readonly label: "Asia/Omsk";
                    readonly sequence: 242;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Novosibirsk': {
                    readonly label: "Asia/Novosibirsk";
                    readonly sequence: 241;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Qyzylorda': {
                    readonly label: "Asia/Qyzylorda";
                    readonly sequence: 248;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Thimbu': {
                    readonly label: "Asia/Thimbu";
                    readonly sequence: 265;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Thimphu': {
                    readonly label: "Asia/Thimphu";
                    readonly sequence: 266;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly BST: {
                    readonly label: "BST";
                    readonly sequence: 315;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Chagos': {
                    readonly label: "Indian/Chagos";
                    readonly sequence: 420;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Rangoon': {
                    readonly label: "Asia/Rangoon";
                    readonly sequence: 249;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Cocos': {
                    readonly label: "Indian/Cocos";
                    readonly sequence: 422;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Bangkok': {
                    readonly label: "Asia/Bangkok";
                    readonly sequence: 202;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/Davis': {
                    readonly label: "Antarctica/Davis";
                    readonly sequence: 181;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Hovd': {
                    readonly label: "Asia/Hovd";
                    readonly sequence: 219;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Jakarta': {
                    readonly label: "Asia/Jakarta";
                    readonly sequence: 222;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Krasnoyarsk': {
                    readonly label: "Asia/Krasnoyarsk";
                    readonly sequence: 230;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Phnom_Penh': {
                    readonly label: "Asia/Phnom_Penh";
                    readonly sequence: 244;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Pontianak': {
                    readonly label: "Asia/Pontianak";
                    readonly sequence: 245;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Saigon': {
                    readonly label: "Asia/Saigon";
                    readonly sequence: 254;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Vientiane': {
                    readonly label: "Asia/Vientiane";
                    readonly sequence: 272;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Indian/Christmas': {
                    readonly label: "Indian/Christmas";
                    readonly sequence: 421;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Brunei': {
                    readonly label: "Asia/Brunei";
                    readonly sequence: 205;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly VST: {
                    readonly label: "VST";
                    readonly sequence: 528;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/Casey': {
                    readonly label: "Antarctica/Casey";
                    readonly sequence: 180;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Harbin': {
                    readonly label: "Asia/Harbin";
                    readonly sequence: 217;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Chongqing': {
                    readonly label: "Asia/Chongqing";
                    readonly sequence: 207;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Chungking': {
                    readonly label: "Asia/Chungking";
                    readonly sequence: 208;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Irkutsk': {
                    readonly label: "Asia/Irkutsk";
                    readonly sequence: 220;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Hong_Kong': {
                    readonly label: "Asia/Hong_Kong";
                    readonly sequence: 218;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Kashgar': {
                    readonly label: "Asia/Kashgar";
                    readonly sequence: 228;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Macao': {
                    readonly label: "Asia/Macao";
                    readonly sequence: 234;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Kuching': {
                    readonly label: "Asia/Kuching";
                    readonly sequence: 232;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Kuala_Lumpur': {
                    readonly label: "Asia/Kuala_Lumpur";
                    readonly sequence: 231;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Macau': {
                    readonly label: "Asia/Macau";
                    readonly sequence: 235;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Makassar': {
                    readonly label: "Asia/Makassar";
                    readonly sequence: 237;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Manila': {
                    readonly label: "Asia/Manila";
                    readonly sequence: 238;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Taipei': {
                    readonly label: "Asia/Taipei";
                    readonly sequence: 260;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Shanghai': {
                    readonly label: "Asia/Shanghai";
                    readonly sequence: 258;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Singapore': {
                    readonly label: "Asia/Singapore";
                    readonly sequence: 259;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Ujung_Pandang': {
                    readonly label: "Asia/Ujung_Pandang";
                    readonly sequence: 268;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Ulaanbaatar': {
                    readonly label: "Asia/Ulaanbaatar";
                    readonly sequence: 269;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Ulan_Bator': {
                    readonly label: "Asia/Ulan_Bator";
                    readonly sequence: 270;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/West': {
                    readonly label: "Australia/West";
                    readonly sequence: 308;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Perth': {
                    readonly label: "Australia/Perth";
                    readonly sequence: 302;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Urumqi': {
                    readonly label: "Asia/Urumqi";
                    readonly sequence: 271;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly CTT: {
                    readonly label: "CTT";
                    readonly sequence: 327;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Hongkong: {
                    readonly label: "Hongkong";
                    readonly sequence: 18;
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly PRC: {
                    readonly label: "PRC";
                    readonly sequence: 497;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Singapore: {
                    readonly label: "Singapore";
                    readonly sequence: 502;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Dili': {
                    readonly label: "Asia/Dili";
                    readonly sequence: 213;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Choibalsan': {
                    readonly label: "Asia/Choibalsan";
                    readonly sequence: 206;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Pyongyang': {
                    readonly label: "Asia/Pyongyang";
                    readonly sequence: 246;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Seoul': {
                    readonly label: "Asia/Seoul";
                    readonly sequence: 257;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Jayapura': {
                    readonly label: "Asia/Jayapura";
                    readonly sequence: 223;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Tokyo': {
                    readonly label: "Asia/Tokyo";
                    readonly sequence: 267;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Yakutsk': {
                    readonly label: "Asia/Yakutsk";
                    readonly sequence: 274;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Japan: {
                    readonly label: "Japan";
                    readonly sequence: 434;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly JST: {
                    readonly label: "JST";
                    readonly sequence: 435;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Palau': {
                    readonly label: "Pacific/Palau";
                    readonly sequence: 479;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly ACT: {
                    readonly label: "ACT";
                    readonly sequence: 0;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly ROK: {
                    readonly label: "ROK";
                    readonly sequence: 501;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Broken_Hill': {
                    readonly label: "Australia/Broken_Hill";
                    readonly sequence: 292;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Darwin': {
                    readonly label: "Australia/Darwin";
                    readonly sequence: 294;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Adelaide': {
                    readonly label: "Australia/Adelaide";
                    readonly sequence: 290;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/North': {
                    readonly label: "Australia/North";
                    readonly sequence: 300;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/South': {
                    readonly label: "Australia/South";
                    readonly sequence: 304;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly AET: {
                    readonly label: "AET";
                    readonly sequence: 1;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/DumontDUrville': {
                    readonly label: "Antarctica/DumontDUrville";
                    readonly sequence: 182;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Yancowinna': {
                    readonly label: "Australia/Yancowinna";
                    readonly sequence: 309;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Vladivostok': {
                    readonly label: "Asia/Vladivostok";
                    readonly sequence: 273;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Sakhalin': {
                    readonly label: "Asia/Sakhalin";
                    readonly sequence: 255;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Canberra': {
                    readonly label: "Australia/Canberra";
                    readonly sequence: 293;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/ACT': {
                    readonly label: "Australia/ACT";
                    readonly sequence: 289;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Brisbane': {
                    readonly label: "Australia/Brisbane";
                    readonly sequence: 291;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Hobart': {
                    readonly label: "Australia/Hobart";
                    readonly sequence: 295;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Lindeman': {
                    readonly label: "Australia/Lindeman";
                    readonly sequence: 297;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Queensland': {
                    readonly label: "Australia/Queensland";
                    readonly sequence: 303;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/NSW': {
                    readonly label: "Australia/NSW";
                    readonly sequence: 301;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Melbourne': {
                    readonly label: "Australia/Melbourne";
                    readonly sequence: 299;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Tasmania': {
                    readonly label: "Australia/Tasmania";
                    readonly sequence: 306;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Victoria': {
                    readonly label: "Australia/Victoria";
                    readonly sequence: 307;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Sydney': {
                    readonly label: "Australia/Sydney";
                    readonly sequence: 305;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Guam': {
                    readonly label: "Pacific/Guam";
                    readonly sequence: 465;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Port_Moresby': {
                    readonly label: "Pacific/Port_Moresby";
                    readonly sequence: 482;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Truk': {
                    readonly label: "Pacific/Truk";
                    readonly sequence: 489;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Saipan': {
                    readonly label: "Pacific/Saipan";
                    readonly sequence: 484;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Yap': {
                    readonly label: "Pacific/Yap";
                    readonly sequence: 492;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/LHI': {
                    readonly label: "Australia/LHI";
                    readonly sequence: 296;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Australia/Lord_Howe': {
                    readonly label: "Australia/Lord_Howe";
                    readonly sequence: 298;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Magadan': {
                    readonly label: "Asia/Magadan";
                    readonly sequence: 236;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Guadalcanal': {
                    readonly label: "Pacific/Guadalcanal";
                    readonly sequence: 464;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Efate': {
                    readonly label: "Pacific/Efate";
                    readonly sequence: 457;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Noumea': {
                    readonly label: "Pacific/Noumea";
                    readonly sequence: 477;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Kosrae': {
                    readonly label: "Pacific/Kosrae";
                    readonly sequence: 469;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Norfolk': {
                    readonly label: "Pacific/Norfolk";
                    readonly sequence: 476;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Ponape': {
                    readonly label: "Pacific/Ponape";
                    readonly sequence: 481;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly SST: {
                    readonly label: "SST";
                    readonly sequence: 503;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/South_Pole': {
                    readonly label: "Antarctica/South_Pole";
                    readonly sequence: 186;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Antarctica/McMurdo': {
                    readonly label: "Antarctica/McMurdo";
                    readonly sequence: 184;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Anadyr': {
                    readonly label: "Asia/Anadyr";
                    readonly sequence: 194;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Asia/Kamchatka': {
                    readonly label: "Asia/Kamchatka";
                    readonly sequence: 226;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly Kwajalein: {
                    readonly label: "Kwajalein";
                    readonly sequence: 436;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly NST: {
                    readonly label: "NST";
                    readonly sequence: 450;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Auckland': {
                    readonly label: "Pacific/Auckland";
                    readonly sequence: 454;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Fiji': {
                    readonly label: "Pacific/Fiji";
                    readonly sequence: 460;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly NZ: {
                    readonly label: "NZ";
                    readonly sequence: 451;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Kwajalein': {
                    readonly label: "Pacific/Kwajalein";
                    readonly sequence: 470;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Funafuti': {
                    readonly label: "Pacific/Funafuti";
                    readonly sequence: 461;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Tarawa': {
                    readonly label: "Pacific/Tarawa";
                    readonly sequence: 487;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Nauru': {
                    readonly label: "Pacific/Nauru";
                    readonly sequence: 474;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Majuro': {
                    readonly label: "Pacific/Majuro";
                    readonly sequence: 471;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Wallis': {
                    readonly label: "Pacific/Wallis";
                    readonly sequence: 491;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Wake': {
                    readonly label: "Pacific/Wake";
                    readonly sequence: 490;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Chatham': {
                    readonly label: "Pacific/Chatham";
                    readonly sequence: 455;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'NZ-CHAT': {
                    readonly label: "NZ-CHAT";
                    readonly sequence: 452;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Tongatapu': {
                    readonly label: "Pacific/Tongatapu";
                    readonly sequence: 488;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Enderbury': {
                    readonly label: "Pacific/Enderbury";
                    readonly sequence: 458;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly 'Pacific/Kiritimati': {
                    readonly label: "Pacific/Kiritimati";
                    readonly sequence: 468;
                    readonly inactive: true;
                    readonly language: "en";
                };
                readonly NULL_OVERRIDE: {
                    readonly label: "javascript:gs.getMessage('System ({0})', gs.getSysTimeZone())";
                    readonly sequence: 0;
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly title: import("../../db").Typed<((string | number) & Record<never, never>) | "Director" | "Chief Financial Officer" | "Sales Executive" | "Senior Developer" | "Chief Technology Officer" | "IT Technician" | "System Administrator" | "Junior Developer" | "Chief Executive Officer" | "Vice President" | "Administrative Assistant" | "Solution Consultant", {
            readonly mandatory: false;
            readonly label: "Title";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 60;
            readonly dropdown: "suggestion";
            readonly choices: {
                readonly Director: {
                    readonly label: "Director";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Chief Financial Officer': {
                    readonly label: "Chief Financial Officer";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Sales Executive': {
                    readonly label: "Sales Executive";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Senior Developer': {
                    readonly label: "Senior Developer";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Chief Technology Officer': {
                    readonly label: "Chief Technology Officer";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'IT Technician': {
                    readonly label: "IT Technician";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'System Administrator': {
                    readonly label: "System Administrator";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Junior Developer': {
                    readonly label: "Junior Developer";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Chief Executive Officer': {
                    readonly label: "Chief Executive Officer";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Vice President': {
                    readonly label: "Vice President";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Administrative Assistant': {
                    readonly label: "Administrative Assistant";
                    readonly inactive: false;
                    readonly language: "en";
                };
                readonly 'Solution Consultant': {
                    readonly label: "Solution Consultant";
                    readonly inactive: false;
                    readonly language: "en";
                };
            };
        }>;
        readonly user_name: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "User ID";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
        readonly user_password: import("../../db").Typed<string | number, {
            readonly mandatory: false;
            readonly label: "Password";
            readonly read_only: false;
            readonly active: true;
            readonly column_type: "password";
        }>;
        readonly vip: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "VIP";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly web_service_access_only: import("../../db").Typed<boolean, {
            readonly mandatory: false;
            readonly label: "Web service access only";
            readonly read_only: false;
            readonly active: true;
            readonly default: false;
        }>;
        readonly zip: import("../../db").Typed<string, {
            readonly mandatory: false;
            readonly label: "Zip / Postal code";
            readonly read_only: false;
            readonly active: true;
            readonly maxLength: 40;
            readonly dropdown: "none";
        }>;
    };
};
