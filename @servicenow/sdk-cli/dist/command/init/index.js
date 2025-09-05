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
exports.init = exports.DEFAULT_NPM_PACKAGE = void 0;
const fs = __importStar(require("fs"));
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const semver_1 = require("semver");
const telemetry_1 = require("../../telemetry");
const prompts_1 = require("./prompts");
const logger_1 = require("../../logger");
const auth_1 = require("../../auth");
const packageInfo_1 = require("../../util/packageInfo");
const sdk_api_1 = require("@servicenow/sdk-api");
exports.DEFAULT_NPM_PACKAGE = '@servicenow/sdk';
exports.init = {
    command: 'init',
    describe: 'Initialize a new ServiceNow custom application or convert a legacy ServiceNow application from an instance or directory within the current directory structure.',
    aliases: ['create'],
    builder: (yargs) => {
        return yargs
            .option('from', {
            describe: 'SYS_ID of a legacy application from instance or file path to a directory containing legacy Scoped App to convert into a fluent App',
            type: 'string',
            conflicts: ['scopeName', 'appName'],
        })
            .option('appName', {
            describe: 'Name of ServiceNow App project',
            type: 'string',
        })
            .option('packageName', {
            describe: 'Package Name for the project, must follow npm naming conventions',
            type: 'string',
        })
            .option('scopeName', {
            describe: 'Scope name (Must start with vendor prefix if applicable and cannot be greater than 18 characters)',
            type: 'string',
        })
            .option('auth', {
            describe: 'Credential alias to use for authentication with instance',
            type: 'string',
            alias: 'a',
        })
            .option('template', {
            describe: 'Template to use for the project',
            type: 'string',
            choices: Object.keys(sdk_api_1.templates),
        })
            .option('sdkVersion', {
            describe: 'Version of the ServiceNow SDK to use for the project',
            type: 'string',
            hidden: true,
        })
            .option('noUpdate', {
            describe: 'Skip checking for updates to the ServiceNow SDK',
            type: 'boolean',
            hidden: true,
        });
    },
    handler: async (rawArgs) => {
        let telemetryClient;
        try {
            const directory = process.cwd();
            exitIfItsAlreadyFluent(directory);
            logger_1.logger.info(`Bootstrapping a new ServiceNow application project...`);
            telemetryClient = (0, telemetry_1.createTelemetryClient)(fs, __dirname);
            const { version: installedVersion } = (0, packageInfo_1.getInstalledPackageInfo)(__dirname, fs);
            let latestVersion;
            try {
                if (!rawArgs.noUpdate) {
                    latestVersion = await (0, packageInfo_1.getLatestNpmPackageVersion)(exports.DEFAULT_NPM_PACKAGE);
                }
            }
            catch (error) {
                //supress any errors while trying to fetch SDK version
            }
            if (installedVersion && latestVersion) {
                if ((0, semver_1.lt)(installedVersion, latestVersion)) {
                    logger_1.logger.info(`Current sdk version is ${installedVersion} and a new version ${latestVersion} is available.`);
                    const userWantsToUpgrade = await (0, prompts_1.askUserIfTheyWantToUpgrade)();
                    if (userWantsToUpgrade) {
                        logger_1.logger.info(`Run "$now-sdk upgrade" to update to the latest version: ${latestVersion}`);
                        return;
                    }
                }
            }
            const sdkVersion = rawArgs.sdkVersion || installedVersion;
            //Reuse the packageName from package.json if one exists.
            rawArgs.packageName = getPackageName(directory, rawArgs.packageName) ?? rawArgs.packageName;
            const credential = await (0, auth_1.credentialProvider)(rawArgs.auth);
            const factory = new sdk_api_1.ProjectFactory(fs);
            const isConvertFlow = !!rawArgs.from;
            if (isConvertFlow) {
                const sysIdOrPath = rawArgs.from;
                const args = await (0, prompts_1.getPromptAnswersForInitConvert)(rawArgs);
                const convertFromInstance = /^[a-f0-9]{32}$/i.test(sysIdOrPath);
                const initMode = convertFromInstance ? 'init-from-instance' : 'init-from-fs';
                let telemetryTimer = null;
                try {
                    telemetryClient = (0, telemetry_1.createTelemetryClient)(fs, __dirname, credential.instanceUrl);
                    telemetryTimer = telemetryClient.startTimerEvent(initMode);
                    const connector = new sdk_api_1.Connector(credential);
                    if (convertFromInstance) {
                        await factory.createProjectFromApp(directory, sysIdOrPath, connector, {
                            sdkVersion,
                            packageName: args.packageName,
                        });
                    }
                    else {
                        factory.createProjectFromDirectory(directory, sysIdOrPath, {
                            sdkVersion,
                            packageName: args.packageName,
                        });
                    }
                    logger_1.logger.info(`Install the required dependencies with your preferred package manager before running "$now-sdk build".\n`.concat(`          Ex: Run "npm install" if using npm.\n`));
                    await telemetryClient.sendEvent(telemetryTimer.end({
                        data: { success: true, from: rawArgs.from },
                    }));
                }
                catch (error) {
                    logger_1.logger.error(error);
                    if (telemetryClient) {
                        telemetryClient.error(initMode, error);
                    }
                    process.exitCode = 1;
                }
                return;
            }
            const answers = await (0, prompts_1.getPromptAnswers)(rawArgs, credential, factory.getProjectTemplates());
            logger_1.logger.debug('Creating application with args \n' + JSON.stringify(answers, null, 2));
            const telemetryTimer = telemetryClient.startTimerEvent('init');
            try {
                factory.createProject(directory, {
                    description: '',
                    sdkVersion,
                    projectVersion: '0.0.1',
                    name: answers.appName,
                    scope: answers.scopeName,
                    packageName: answers.packageName,
                    templateId: answers.templateId,
                });
            }
            catch (error) {
                logger_1.logger.error(error);
                await telemetryClient.error('init', error, {
                    ...answers,
                });
                return;
            }
            await telemetryClient.sendEvent(telemetryTimer.end({
                data: {
                    success: true,
                    ...answers,
                },
            }));
            logger_1.logger.info(`Application created successfully.\n`
                .concat(`          Install the required dependencies with your preferred package manager before running "$now-sdk build".\n`)
                .concat(`          Ex: Run "npm install" if using npm.\n`));
        }
        catch (error) {
            logger_1.logger.error(error);
            if (telemetryClient) {
                telemetryClient.error('init', error);
            }
            process.exitCode = 1;
        }
    },
};
function exitIfItsAlreadyFluent(directory) {
    const nowConfigFilePath = sdk_build_core_1.path.join(directory, sdk_build_core_1.NowConfig.FILE_NAME);
    if (fs.existsSync(nowConfigFilePath)) {
        throw new Error(`Bootstrapping failed. A fluent project already exists in the specified directory (${sdk_build_core_1.NowConfig.FILE_NAME} found)`);
    }
}
function getPackageName(directory, packageName) {
    const packageJsonPath = sdk_build_core_1.path.join(directory, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
        logger_1.logger.info(`Found package.json in the specified directory${packageName ? '. Overriding the packageName provided with package.json "name" value.' : ', reading "name" value as packageName from package.json.'}`);
        const packageJsonContent = JSON.parse(fs.readFileSync(packageJsonPath, { encoding: 'utf-8' }));
        if (!packageJsonContent.name) {
            throw new Error('Required "name" field not set in the package.json found.');
        }
        return packageJsonContent.name;
    }
    return undefined;
}
//# sourceMappingURL=index.js.map