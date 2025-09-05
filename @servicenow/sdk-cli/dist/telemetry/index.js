"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTelemetryClient = createTelemetryClient;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const config_1 = require("../config");
const appsee_telemetry_1 = require("./appsee-telemetry");
function createTelemetryClient(fileSystem, sdkDir = __dirname, instanceUrl) {
    const { APPSEE_API_KEY, APPSEE_AUTH_KEY, APPSEE_URL } = (0, config_1.getAppSeeConfig)();
    if (process.env['NODE_ENV'] === 'test' || !APPSEE_API_KEY || !APPSEE_AUTH_KEY || !APPSEE_URL) {
        return new sdk_build_core_1.NoOpTelemetry();
    }
    const hostname = instanceUrl?.hostname;
    return new appsee_telemetry_1.AppSeeClient({ APIKey: APPSEE_API_KEY, APIAuth: APPSEE_AUTH_KEY, BaseUrl: APPSEE_URL }, {
        sdkDir,
        fs: fileSystem,
        hostname,
    });
}
//# sourceMappingURL=index.js.map