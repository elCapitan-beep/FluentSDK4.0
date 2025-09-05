"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppSeeClient = void 0;
const os = __importStar(require("os"));
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const ci_info_1 = __importDefault(require("ci-info"));
const fshelpers_1 = require("../util/fshelpers");
const NETWORK_TIMEOUT_MS = 2000;
var DatapointType;
(function (DatapointType) {
    DatapointType[DatapointType["Page"] = 0] = "Page";
    DatapointType[DatapointType["Event"] = 1] = "Event";
    DatapointType[DatapointType["User"] = 2] = "User";
    DatapointType[DatapointType["PerformanceTrace"] = 3] = "PerformanceTrace";
})(DatapointType || (DatapointType = {}));
function generateHexString() {
    // biome-ignore lint/style/noRestrictedImports: TODO: can we replace with our path module?
    const crypto = require('crypto');
    return crypto.randomBytes(16).toString('hex');
}
async function getUserHash() {
    const user = `${os.userInfo().username}:${os.hostname()}`;
    if (!user) {
        return 'unknown';
    }
    const bytes = new TextEncoder().encode(user);
    const byteHash = await sdk_build_core_1.crypto.subtle.digest('SHA-256', bytes);
    return Buffer.from(byteHash).toString('hex');
}
class AppSeeClient {
    config;
    project;
    session;
    pkg;
    userId;
    constructor(config, project) {
        this.config = config;
        this.project = project;
    }
    async start() {
        if (this.session) {
            return;
        }
        this.userId = await getUserHash();
        this.pkg = (0, sdk_build_core_1.parsePackageJson)((0, fshelpers_1.findRoot)(this.project.sdkDir, this.project.fs), this.project.fs);
        const tabId = generateHexString();
        const body = {
            RequestId: generateHexString(),
            TabId: tabId,
            SystemLocale: (process.env['LANG'] || 'unknown').split('.')[0],
            AppUserId: this.userId,
            ScreenHeight: 0,
            ScreenWidth: 0,
            ClientTime: new Date().toISOString(),
            TrackingLevel: 'Full',
        };
        try {
            const response = await fetch(new URL('/web/config', this.config.BaseUrl), {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(NETWORK_TIMEOUT_MS),
            });
            const bodyResponse = await response.json();
            if (response.ok) {
                this.session = { ...bodyResponse, TabId: tabId };
            }
            else {
                throw new Error(`Failed to start session with status ${response.status}: ${bodyResponse.Error}`);
            }
        }
        catch (_error) {
            //ignore
        }
    }
    async sendEvent(events) {
        await this.start();
        //Check if we have a session
        if (!this.session) {
            return;
        }
        const defaultValues = this.getDefaultDataValues();
        const eventData = Array.isArray(events) ? events : [events];
        const now = Date.now();
        const hostname = this.project.hostname ? { hostname: this.project.hostname } : {};
        const dataPoints = eventData.map((d) => ({
            t: DatapointType.Event,
            d: now,
            n: d.name,
            p: { scopeId: d.appInfo?.scopeId, ...hostname, ...defaultValues, ...d.data },
        }));
        const userProps = this.applyCITelemetry({ ...hostname });
        dataPoints.push({
            t: DatapointType.User,
            d: now,
            n: this.userId,
            p: userProps,
        });
        const body = {
            SessionId: this.session.SessionId,
            DataPoints: dataPoints,
            TabId: this.session.TabId || '0',
            ClientTime: new Date().toISOString(),
            ConfigReceivedTime: new Date().toISOString(),
        };
        try {
            await fetch(new URL('/web/heartbeat', this.config.BaseUrl), {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(NETWORK_TIMEOUT_MS),
            });
        }
        catch (_error) {
            //ignore errors from telemetry
        }
    }
    startTimerEvent(name) {
        return new AppSeeTimerMetric(name);
    }
    async error(event, error, data) {
        await this.sendEvent([
            {
                name: 'error',
                data: {
                    event,
                    ...(error instanceof Error
                        ? {
                            name: error.name,
                            message: error.message,
                            stack: error.stack,
                        }
                        : { message: error?.toString() }),
                    ...data,
                },
            },
        ]);
    }
    getHeaders() {
        return {
            APIKey: this.config.APIKey,
            APIAuth: this.config.APIAuth,
            BrowserId: '0',
            ClientId: this.session?.ClientId || '0',
            Version: this.pkg?.version || 'unknown',
            'Content-Type': 'application/json',
        };
    }
    getDefaultDataValues() {
        const defaultValues = {
            os: os.type(),
            version: this.pkg?.version || 'unknown',
            nodeVersion: process.version,
        };
        return this.applyCITelemetry(defaultValues);
    }
    applyCITelemetry(data) {
        if (ci_info_1.default.isCI) {
            return { ...data, ci: true, ciName: ci_info_1.default.name, ciPR: ci_info_1.default.isPR };
        }
        return data;
    }
}
exports.AppSeeClient = AppSeeClient;
class AppSeeTimerMetric {
    name;
    startTime;
    constructor(name) {
        this.name = name;
        this.startTime = Date.now();
    }
    getDurationMs() {
        const now = Date.now();
        return {
            duration: now - this.startTime,
            now,
        };
    }
    end(eventData) {
        const durationMs = Date.now() - this.startTime;
        /**
         * Create a an event containing the duration and all checkpoint durations
         */
        return {
            name: this.name,
            appInfo: eventData?.appInfo || {},
            data: {
                ...eventData?.data,
                durationMs,
            },
        };
    }
}
//# sourceMappingURL=appsee-telemetry.js.map