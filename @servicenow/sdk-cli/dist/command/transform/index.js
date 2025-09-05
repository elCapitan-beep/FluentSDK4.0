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
Object.defineProperty(exports, "__esModule", { value: true });
exports.transform = void 0;
const process_1 = require("process");
const logger_1 = require("../../logger");
const fs = __importStar(require("fs"));
const telemetry_1 = require("../../telemetry");
const auth_1 = require("../../auth");
const sdk_api_1 = require("@servicenow/sdk-api");
const util_1 = require("../../util");
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
exports.transform = {
    command: 'transform',
    describe: 'Download and convert XML records from instance or from a local path into Fluent source code',
    builder: (yargs) => {
        return yargs
            .option('from', {
            describe: 'Path to local XML file(s)/directory to transform',
            type: 'string',
        })
            .option('directory', {
            describe: `Path to the directory that contains package.json configuration`,
            default: (0, process_1.cwd)(),
            type: 'string',
        })
            .option('mode', {
            describe: 'Application fetch mode,\n\n' +
                'complete:\n Download and extract the complete application.\n\n' +
                'incremental:\n Download changes with a corresponding Customer Update (sys_update_xml) record.',
            choices: ['complete', 'incremental'],
            type: 'string',
            coerce: (arg) => arg.toLowerCase(),
            alias: 'm',
            hidden: true,
        })
            .option('auth', {
            describe: 'Credential alias to use for authentication with instance',
            type: 'string',
            alias: 'a',
        })
            .option('format', {
            describe: 'Automatically format new and updated source code after transforming.',
            type: 'boolean',
            alias: 'f',
            default: true,
        })
            .conflicts('from', ['mode', 'auth']);
    },
    handler: async (args) => {
        let telemetryClient;
        try {
            const workingDir = (0, util_1.validateWorkingDir)(args.directory);
            const config = sdk_build_core_1.NowConfig.parseFromDirectory(workingDir, fs, logger_1.logger);
            const project = new sdk_api_1.Project({ config, fileSystem: fs, rootDir: workingDir, logger: logger_1.logger });
            const orchestrator = new sdk_api_1.Orchestrator(project, args.from ? undefined : new sdk_api_1.Connector(await (0, auth_1.credentialProvider)(args.auth)));
            telemetryClient = (0, telemetry_1.createTelemetryClient)(fs, __dirname);
            const telemetryTimer = telemetryClient.startTimerEvent('transform');
            const options = {
                format: args.format ?? true,
                ...(args.from ? { paths: [args.from] } : args.mode ? { method: args.mode } : undefined),
            };
            const result = await orchestrator.transform(options);
            logger_1.logger.info('Transform completed successfully');
            await telemetryClient.sendEvent(telemetryTimer.end({
                appInfo: { scopeId: config.scopeId },
                data: {
                    transformedMetadataCount: result ? result.changedFiles.length : 0,
                    mode: args.mode,
                    local: !!args.from,
                },
            }));
        }
        catch (error) {
            logger_1.logger.error('Transform failed.', error);
            logger_1.logger.info('For more detailed debug output, try running the command again with the "-d" option');
            await telemetryClient?.error('transform', error);
            process.exitCode = 1;
        }
    },
};
//# sourceMappingURL=index.js.map