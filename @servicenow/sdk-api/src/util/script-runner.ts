import { path, FileSystem, type NowConfig, type PosixPathModule, type Logger } from '@servicenow/sdk-build-core'
import type { Project } from '../project'
import { isWebWorker, hasModuleLoader } from './environment'

// Context object that will be provided to each task defined in a script
export interface ScriptContext {
    rootDir: string
    config: NowConfig
    fs: FileSystem
    path: PosixPathModule
    logger: Logger
    registerExplicitId: (table: string, key: string | number, guidOverride?: string) => string
}

export function projectHasScript(project: Project, scriptName: string): boolean {
    const rootDir = project.getRootDir()
    const fs = project.getFileSystem()
    const config = project.getConfig()
    const scriptPath = config.scripts?.[scriptName]

    if (!scriptPath) {
        return false
    }
    const absoluteScriptPath = path.resolve(rootDir, scriptPath)
    if (!FileSystem.existsSync(fs, absoluteScriptPath)) {
        return false
    }
    return true
}

export async function runScriptInProject({
    scriptName,
    project,
    throwIfNotFound = false,
}: {
    scriptName: string
    project: Project
    throwIfNotFound?: boolean
}): Promise<void> {
    const rootDir = project.getRootDir()
    const fs = project.getFileSystem()
    const config = project.getConfig()
    const logger = project.getLogger()
    const registerExplicitId = project.registerExplicitId.bind(project)
    const scriptPath = config.scripts?.[scriptName]
    if (!scriptPath) {
        if (throwIfNotFound) {
            throw Error(`No script defined for "${scriptName}". Please check your now.config.json.`)
        }
        return
    }
    const absoluteScriptPath = path.resolve(rootDir, scriptPath)
    if (!FileSystem.existsSync(fs, absoluteScriptPath)) {
        if (throwIfNotFound) {
            throw Error(`Script "${scriptName}" not found at ${absoluteScriptPath}. Skipping.`)
        }
        return
    }

    logger.info(`Running script "${scriptName}" from ${absoluteScriptPath}`)
    let scriptResults = null
    if (isWebWorker && hasModuleLoader()) {
        scriptResults = await require(absoluteScriptPath)
    } else {
        scriptResults = await import(absoluteScriptPath)
    }
    const taskFns = Array.isArray(scriptResults.default) ? scriptResults.default : [scriptResults.default]
    for (const taskFn of taskFns) {
        if (typeof taskFn === 'function') {
            await taskFn({ rootDir, config, fs, path, logger, registerExplicitId })
        } else {
            logger.warn(
                `Skipping non-function task in script "${scriptName}": ${taskFn?.toString()} . Please export a function or an array of functions.`
            )
        }
    }
    logger.info(`Script "${scriptName}" completed successfully`)
}
