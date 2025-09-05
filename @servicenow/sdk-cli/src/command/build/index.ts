import type { Argv, ArgumentsCamelCase, CommandModule } from 'yargs'
import { cwd } from 'process'
import * as fs from 'fs'
import { validateWorkingDir } from '../../util'
import { logger } from '../../logger'
import { createTelemetryClient } from '../../telemetry'
import { type BuildResult, Orchestrator, Project } from '@servicenow/sdk-api'
import { type Telemetry, type TimerMetric, NowConfig, type TelemetryEvent } from '@servicenow/sdk-build-core'

interface Arguments {
    source: string
    frozenKeys: boolean
}

export const build: CommandModule<unknown, Arguments> = {
    command: 'build [source]',
    describe: 'Compile sources into app files and generate installable package',
    builder: (yargs: Argv) => {
        return yargs
            .positional('source', {
                describe: `Path to the directory that contains package.json configuration`,
                default: cwd(),
                type: 'string',
            })
            .option('frozenKeys', {
                describe: 'Validate that Keys/SysIds are up to date for CI build',
                default: false,
                type: 'boolean',
            })
    },
    handler: async (args: ArgumentsCamelCase<Arguments>): Promise<void> => {
        logger.info(`Initiating the build process ${args.frozenKeys ? 'with keys validation' : ''}...`)

        const telemetryClient = createTelemetryClient(fs, __dirname)

        logger.info(`Building project from ${args.source}...`)

        const telemetryTimer = telemetryClient.startTimerEvent('build')

        try {
            const workingDir = validateWorkingDir(args.source)

            const config = NowConfig.parseFromDirectory(workingDir, fs, logger)

            const project = new Project({ config, fileSystem: fs, rootDir: workingDir, logger, telemetryClient })

            const orchestrator = new Orchestrator(project)

            const output = await orchestrator.build({ frozenKeys: args.frozenKeys })

            await sendBuildResultTelemetry(telemetryClient, telemetryTimer, config.scopeId, output)

            if (!output.success) {
                logger.error('Build failed due to errors')
                process.exitCode = 1 // set exit code to 1 to indicate failure for CI
                return
            }

            logger.debug('Build output\n' + output.files.map((f) => f.path).join('\n'))
            logger.info('Build completed successfully')
        } catch (error) {
            logger.error('Build failed:', error)

            await telemetryClient.error('build', error)
            process.exitCode = 1 // set exit code to 1 to indicate failure for CI
        }
    },
}

async function sendBuildResultTelemetry(
    client: Telemetry,
    telemetryMetric: TimerMetric,
    scopeId: string,
    compileResult: BuildResult
) {
    const appInfo = compileResult ? { scopeId: scopeId } : {}

    const metricsData: TelemetryEvent[] = [
        telemetryMetric.end({
            appInfo,
            data: {
                success: compileResult?.success,
                scopeId: scopeId,
            },
        }),
    ]

    await client.sendEvent(metricsData)
}
