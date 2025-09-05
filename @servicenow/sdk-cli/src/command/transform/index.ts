import type { ArgumentsCamelCase, CommandModule } from 'yargs'
import { cwd } from 'process'
import { logger } from '../../logger'
import * as fs from 'fs'
import { createTelemetryClient } from '../../telemetry'
import { credentialProvider } from '../../auth'
import { Project, Orchestrator, Connector } from '@servicenow/sdk-api'
import { validateWorkingDir } from '../../util'
import { NowConfig, type Telemetry } from '@servicenow/sdk-build-core'

type TransformArguments = {
    directory: string
    from?: string
    preview?: boolean
    mode?: 'incremental' | 'complete' | undefined
    credentials?: unknown
    auth?: string
    format?: boolean
}

export const transform: CommandModule<unknown, TransformArguments> = {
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
                default: cwd(),
                type: 'string',
            })
            .option('mode', {
                describe:
                    'Application fetch mode,\n\n' +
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
            .conflicts('from', ['mode', 'auth']) as any
    },
    handler: async (args: ArgumentsCamelCase<TransformArguments>) => {
        let telemetryClient: Telemetry | undefined
        try {
            const workingDir = validateWorkingDir(args.directory)
            const config = NowConfig.parseFromDirectory(workingDir, fs, logger)
            const project = new Project({ config, fileSystem: fs, rootDir: workingDir, logger })
            const orchestrator = new Orchestrator(
                project,
                args.from ? undefined : new Connector(await credentialProvider(args.auth))
            )

            telemetryClient = createTelemetryClient(fs, __dirname)
            const telemetryTimer = telemetryClient.startTimerEvent('transform')

            const options = {
                format: args.format ?? true,
                ...(args.from ? { paths: [args.from] } : args.mode ? { method: args.mode } : undefined),
            }

            const result = await orchestrator.transform(options)

            logger.info('Transform completed successfully')

            await telemetryClient.sendEvent(
                telemetryTimer.end({
                    appInfo: { scopeId: config.scopeId },
                    data: {
                        transformedMetadataCount: result ? result.changedFiles.length : 0,
                        mode: args.mode,
                        local: !!args.from,
                    },
                })
            )
        } catch (error) {
            logger.error('Transform failed.', error)
            logger.info('For more detailed debug output, try running the command again with the "-d" option')
            await telemetryClient?.error('transform', error)
            process.exitCode = 1
        }
    },
}
