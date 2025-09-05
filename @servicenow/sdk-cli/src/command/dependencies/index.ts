import type { Argv, ArgumentsCamelCase, CommandModule } from 'yargs'
import { credentialProvider } from '../../auth'
import { validateWorkingDir } from '../../util'
import { cwd } from 'process'
import { logger } from '../../logger'
import * as fs from 'fs'
import { createTelemetryClient } from '../../telemetry'
import { Orchestrator, Project, Connector } from '@servicenow/sdk-api'
import { NowConfig } from '@servicenow/sdk-build-core'

interface Arguments {
    directory: string
    auth: string | undefined
}

export const dependencies: CommandModule<unknown, Arguments> = {
    command: 'dependencies',
    //biome-ignore format: intentionally bad formatting
    describe: 'Download configured dependenices in now.config.json and typescript type definitions for use in the application',
    builder: (yargs: Argv) => {
        return yargs
            .option('directory', {
                describe: `Path to the directory that contains package.json configuration`,
                default: cwd(),
                type: 'string',
            })
            .option('auth', {
                describe: 'Credential alias to use for authentication with instance',
                type: 'string',
                alias: 'a',
            })
    },
    handler: async (args: ArgumentsCamelCase<Arguments>): Promise<void> => {
        logger.info('Fetching application dependencies from instance...')

        try {
            const credential = await credentialProvider(args.auth)
            const workingDir = validateWorkingDir(args.directory)

            const telemetryClient = createTelemetryClient(fs, __dirname, credential.instanceUrl)
            const telemetryTimer = telemetryClient.startTimerEvent('dependencies')

            const config = NowConfig.parseFromDirectory(workingDir, fs, logger)

            const project = new Project({ config, fileSystem: fs, rootDir: workingDir, logger })

            const orchestrator = new Orchestrator(project, new Connector(credential))

            await orchestrator.types()

            await telemetryClient.sendEvent(telemetryTimer.end())
        } catch (error) {
            logger.error(`Failed to fetch dependencies`, error)

            await createTelemetryClient(fs, __dirname).error('dependencies', error)
        }
    },
}
