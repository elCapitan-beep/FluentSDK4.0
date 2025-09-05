import type { Argv, ArgumentsCamelCase, CommandModule } from 'yargs'
import { credentialProvider } from '../../auth'
import { logger } from '../../logger'
// biome-ignore lint/style/noRestrictedImports: TODO: can we replace with our path module?
import * as path from 'path'
import * as fs from 'fs'
import { createTelemetryClient } from '../../telemetry'
import { validateWorkingDir } from '../../util'
import { Project, Orchestrator, Connector } from '@servicenow/sdk-api'
import { NowConfig, type Telemetry } from '@servicenow/sdk-build-core'
import { cwd } from 'process'

interface Arguments {
    directory: string
    source: string
    incremental: boolean
}

export const download: CommandModule<unknown, Arguments> = {
    command: 'download <directory>',
    describe: 'Download application metadata from instance.',
    builder: (yargs: Argv) => {
        return yargs
            .positional('directory', {
                describe: `Path to expand application`,
                type: 'string',
                demandOption: true,
            })
            .option('source', {
                describe: `Path to the directory that contains package.json configuration`,
                default: cwd(),
                type: 'string',
            })
            .option('incremental', {
                describe: 'Download application metadata from the instance in incremental mode',
                type: 'boolean',
                default: false,
            })
    },
    handler: async (args: ArgumentsCamelCase<Arguments>): Promise<void> => {
        logger.info('Downloading application metadata from instance...')

        let telemetryClient: Telemetry | undefined

        try {
            const credential = await credentialProvider(args['auth'] as string)

            telemetryClient = createTelemetryClient(fs, __dirname, credential.instanceUrl)
            const telemetryTimer = telemetryClient.startTimerEvent('Download')

            logger.warn(
                'Updates to JavaScript modules are not included when downloading application metadata from your instance.'
            )
            const workingDir = validateWorkingDir(args.source)

            const config = NowConfig.parseFromDirectory(workingDir, fs, logger)

            const project = new Project({ config, fileSystem: fs, rootDir: workingDir, logger })

            const orchestrator = new Orchestrator(project, new Connector(credential))

            const downloadPath = path.resolve(args.directory)

            const metaDownload = await orchestrator.download({ method: args.incremental ? 'incremental' : 'complete' })

            await orchestrator.unpack(metaDownload, downloadPath)

            logger.info(`Application downloaded and unpacked successfully to: ${downloadPath}`)

            await telemetryClient.sendEvent(
                telemetryTimer.end({
                    appInfo: { scopeId: config.scopeId },
                    data: {
                        completeAppDownload: !args.incremental,
                    },
                })
            )
        } catch (error) {
            logger.error(error)

            if (telemetryClient) {
                await telemetryClient.error('download', error)
            }
            process.exitCode = 1
        }
    },
}
