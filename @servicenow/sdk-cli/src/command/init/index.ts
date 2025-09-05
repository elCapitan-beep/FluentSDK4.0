import type { ArgumentsCamelCase, Argv, CommandModule } from 'yargs'
import * as fs from 'fs'
import { NowConfig, path, type Telemetry } from '@servicenow/sdk-build-core'
import { lt } from 'semver'
import { createTelemetryClient } from '../../telemetry'
import { getPromptAnswers, getPromptAnswersForInitConvert, askUserIfTheyWantToUpgrade } from './prompts'
import { logger } from '../../logger'
import { credentialProvider } from '../../auth'
import { getInstalledPackageInfo, getLatestNpmPackageVersion } from '../../util/packageInfo'
import { Connector, ProjectFactory, templates, type Templates } from '@servicenow/sdk-api'

export const DEFAULT_NPM_PACKAGE = '@servicenow/sdk'

export interface Arguments {
    scopeName?: string | undefined
    appName?: string | undefined
    from?: string | undefined
    packageName?: string | undefined
    auth?: string | undefined
    template?: keyof Templates | undefined
    sdkVersion?: string | undefined
    noUpdate?: boolean | undefined
}

export const init: CommandModule<unknown, Arguments> = {
    command: 'init',
    describe:
        'Initialize a new ServiceNow custom application or convert a legacy ServiceNow application from an instance or directory within the current directory structure.',
    aliases: ['create'],
    builder: (yargs: Argv) => {
        return yargs
            .option('from', {
                describe:
                    'SYS_ID of a legacy application from instance or file path to a directory containing legacy Scoped App to convert into a fluent App',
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
                describe:
                    'Scope name (Must start with vendor prefix if applicable and cannot be greater than 18 characters)',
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
                choices: Object.keys(templates) as Array<keyof Templates>,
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
            })
    },

    handler: async (rawArgs: ArgumentsCamelCase<Arguments>): Promise<void> => {
        let telemetryClient: Telemetry | undefined
        try {
            const directory = process.cwd()
            exitIfItsAlreadyFluent(directory)
            logger.info(`Bootstrapping a new ServiceNow application project...`)

            telemetryClient = createTelemetryClient(fs, __dirname)
            const { version: installedVersion } = getInstalledPackageInfo(__dirname, fs)
            let latestVersion: string | undefined
            try {
                if (!rawArgs.noUpdate) {
                    latestVersion = await getLatestNpmPackageVersion(DEFAULT_NPM_PACKAGE)
                }
            } catch (error) {
                //supress any errors while trying to fetch SDK version
            }

            if (installedVersion && latestVersion) {
                if (lt(installedVersion, latestVersion)) {
                    logger.info(
                        `Current sdk version is ${installedVersion} and a new version ${latestVersion} is available.`
                    )
                    const userWantsToUpgrade = await askUserIfTheyWantToUpgrade()
                    if (userWantsToUpgrade) {
                        logger.info(`Run "$now-sdk upgrade" to update to the latest version: ${latestVersion}`)
                        return
                    }
                }
            }

            const sdkVersion: string = rawArgs.sdkVersion || installedVersion

            //Reuse the packageName from package.json if one exists.
            rawArgs.packageName = getPackageName(directory, rawArgs.packageName) ?? rawArgs.packageName
            const credential = await credentialProvider(rawArgs.auth)
            const factory = new ProjectFactory(fs)

            const isConvertFlow = !!rawArgs.from
            if (isConvertFlow) {
                const sysIdOrPath = rawArgs.from!
                const args = await getPromptAnswersForInitConvert(rawArgs)
                const convertFromInstance = /^[a-f0-9]{32}$/i.test(sysIdOrPath)
                const initMode = convertFromInstance ? 'init-from-instance' : 'init-from-fs'
                let telemetryTimer = null
                try {
                    telemetryClient = createTelemetryClient(fs, __dirname, credential.instanceUrl)
                    telemetryTimer = telemetryClient.startTimerEvent(initMode)

                    const connector = new Connector(credential)

                    if (convertFromInstance) {
                        await factory.createProjectFromApp(directory, sysIdOrPath, connector, {
                            sdkVersion,
                            packageName: args.packageName!,
                        })
                    } else {
                        factory.createProjectFromDirectory(directory, sysIdOrPath, {
                            sdkVersion,
                            packageName: args.packageName!,
                        })
                    }

                    logger.info(
                        `Install the required dependencies with your preferred package manager before running "$now-sdk build".\n`.concat(
                            `          Ex: Run "npm install" if using npm.\n`
                        )
                    )

                    await telemetryClient.sendEvent(
                        telemetryTimer.end({
                            data: { success: true, from: rawArgs.from },
                        })
                    )
                } catch (error) {
                    logger.error(error)
                    if (telemetryClient) {
                        telemetryClient.error(initMode, error)
                    }
                    process.exitCode = 1
                }
                return
            }

            const answers = await getPromptAnswers(rawArgs, credential, factory.getProjectTemplates())

            logger.debug('Creating application with args \n' + JSON.stringify(answers, null, 2))

            const telemetryTimer = telemetryClient.startTimerEvent('init')

            try {
                factory.createProject(directory, {
                    description: '',
                    sdkVersion,
                    projectVersion: '0.0.1',
                    name: answers.appName,
                    scope: answers.scopeName,
                    packageName: answers.packageName,
                    templateId: answers.templateId,
                })
            } catch (error) {
                logger.error(error)
                await telemetryClient.error('init', error, {
                    ...answers,
                })
                return
            }

            await telemetryClient.sendEvent(
                telemetryTimer.end({
                    data: {
                        success: true,
                        ...answers,
                    },
                })
            )

            logger.info(
                `Application created successfully.\n`
                    .concat(
                        `          Install the required dependencies with your preferred package manager before running "$now-sdk build".\n`
                    )
                    .concat(`          Ex: Run "npm install" if using npm.\n`)
            )
        } catch (error) {
            logger.error(error)
            if (telemetryClient) {
                telemetryClient.error('init', error)
            }
            process.exitCode = 1
        }
    },
}

function exitIfItsAlreadyFluent(directory: string) {
    const nowConfigFilePath = path.join(directory, NowConfig.FILE_NAME)
    if (fs.existsSync(nowConfigFilePath)) {
        throw new Error(
            `Bootstrapping failed. A fluent project already exists in the specified directory (${NowConfig.FILE_NAME} found)`
        )
    }
}

function getPackageName(directory: string, packageName: string | undefined) {
    const packageJsonPath = path.join(directory, 'package.json')
    if (fs.existsSync(packageJsonPath)) {
        logger.info(
            `Found package.json in the specified directory${packageName ? '. Overriding the packageName provided with package.json "name" value.' : ', reading "name" value as packageName from package.json.'}`
        )

        const packageJsonContent = JSON.parse(fs.readFileSync(packageJsonPath, { encoding: 'utf-8' }))
        if (!packageJsonContent.name) {
            throw new Error('Required "name" field not set in the package.json found.')
        }
        return packageJsonContent.name
    }

    return undefined
}
