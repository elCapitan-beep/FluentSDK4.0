"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAppSeeConfig = void 0;
const dotenv_1 = require("dotenv");
// biome-ignore lint/style/noRestrictedImports: TODO: can we replace with our path module?
const path_1 = __importDefault(require("path"));
(0, dotenv_1.config)({ path: path_1.default.resolve(__dirname, '..', '.env') });
const getAppSeeConfig = () => {
    return {
        APPSEE_API_KEY: process.env['APPSEE_API_KEY'],
        APPSEE_AUTH_KEY: process.env['APPSEE_AUTH_KEY'],
        APPSEE_URL: process.env['APPSEE_URL'],
    };
};
exports.getAppSeeConfig = getAppSeeConfig;
//# sourceMappingURL=config.js.map