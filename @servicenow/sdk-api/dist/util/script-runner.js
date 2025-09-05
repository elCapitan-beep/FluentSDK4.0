"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectHasScript = projectHasScript;
exports.runScriptInProject = runScriptInProject;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const environment_1 = require("./environment");
function projectHasScript(project, scriptName) {
    const rootDir = project.getRootDir();
    const fs = project.getFileSystem();
    const config = project.getConfig();
    const scriptPath = config.scripts?.[scriptName];
    if (!scriptPath) {
        return false;
    }
    const absoluteScriptPath = sdk_build_core_1.path.resolve(rootDir, scriptPath);
    if (!sdk_build_core_1.FileSystem.existsSync(fs, absoluteScriptPath)) {
        return false;
    }
    return true;
}
async function runScriptInProject({ scriptName, project, throwIfNotFound = false, }) {
    const rootDir = project.getRootDir();
    const fs = project.getFileSystem();
    const config = project.getConfig();
    const logger = project.getLogger();
    const registerExplicitId = project.registerExplicitId.bind(project);
    const scriptPath = config.scripts?.[scriptName];
    if (!scriptPath) {
        if (throwIfNotFound) {
            throw Error(`No script defined for "${scriptName}". Please check your now.config.json.`);
        }
        return;
    }
    const absoluteScriptPath = sdk_build_core_1.path.resolve(rootDir, scriptPath);
    if (!sdk_build_core_1.FileSystem.existsSync(fs, absoluteScriptPath)) {
        if (throwIfNotFound) {
            throw Error(`Script "${scriptName}" not found at ${absoluteScriptPath}. Skipping.`);
        }
        return;
    }
    logger.info(`Running script "${scriptName}" from ${absoluteScriptPath}`);
    let scriptResults = null;
    if (environment_1.isWebWorker && (0, environment_1.hasModuleLoader)()) {
        scriptResults = await require(absoluteScriptPath);
    }
    else {
        scriptResults = await import(absoluteScriptPath);
    }
    const taskFns = Array.isArray(scriptResults.default) ? scriptResults.default : [scriptResults.default];
    for (const taskFn of taskFns) {
        if (typeof taskFn === 'function') {
            await taskFn({ rootDir, config, fs, path: sdk_build_core_1.path, logger, registerExplicitId });
        }
        else {
            logger.warn(`Skipping non-function task in script "${scriptName}": ${taskFn?.toString()} . Please export a function or an array of functions.`);
        }
    }
    logger.info(`Script "${scriptName}" completed successfully`);
}
//# sourceMappingURL=script-runner.js.map