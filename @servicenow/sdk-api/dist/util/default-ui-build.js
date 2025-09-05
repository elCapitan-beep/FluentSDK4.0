"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultUiBuild = defaultUiBuild;
const isomorphic_rollup_1 = require("@servicenow/isomorphic-rollup");
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
async function defaultUiBuild({ project }) {
    const fs = project.getFileSystem();
    const config = project.getConfig();
    const logger = project.getLogger();
    const rootDir = project.getRootDir();
    const clientDir = sdk_build_core_1.path.join(rootDir, config.clientDir);
    const registerExplicitId = project.registerExplicitId.bind(project);
    if (!sdk_build_core_1.FileSystem.existsSync(fs, clientDir)) {
        logger.debug(`No client files in ${clientDir} found, skipping UI build.`);
        return;
    }
    const htmlFilePattern = sdk_build_core_1.path.join('**', '*.html');
    const htmlFiles = await (0, isomorphic_rollup_1.glob)(htmlFilePattern, { cwd: clientDir, fs });
    if (!htmlFiles.length) {
        logger.warn(`No HTML files found in ${clientDir}, skipping UI build.`);
        return;
    }
    const staticContentDir = sdk_build_core_1.path.join(rootDir, config.staticContentDir);
    fs.rmSync(staticContentDir, { recursive: true, force: true });
    const rollupBundle = await (0, isomorphic_rollup_1.rollup)({
        fs,
        input: sdk_build_core_1.path.join(clientDir, '**', '*.html'),
        plugins: (0, isomorphic_rollup_1.servicenowFrontEndPlugins)({ scope: config.scope, rootDir: clientDir, registerExplicitId }),
    });
    const rollupOutput = await rollupBundle.write({
        dir: staticContentDir,
        sourcemap: true,
    });
    rollupOutput.output.forEach((file) => {
        if (file.type === 'asset') {
            logger.info(`Bundled asset: ${file.fileName} (${file.source.length} bytes)`);
        }
        else if (file.type === 'chunk') {
            logger.info(`Bundled chunk: ${file.fileName} (${file.code.length} bytes)`);
        }
    });
}
//# sourceMappingURL=default-ui-build.js.map