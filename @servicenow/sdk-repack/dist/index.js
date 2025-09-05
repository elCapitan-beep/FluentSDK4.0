"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPkgInfo = exports.build = exports.emptyLogger = void 0;
const index_1 = require("./bundle-artifacts/index");
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const resolver_1 = require("./bundle-artifacts/support/resolver");
const rollup_fs_adapter_1 = require("./bundle-artifacts/file-system-adapter/rollup-fs-adapter");
const package_json_1 = require("./bundle-artifacts/support/package-json");
exports.emptyLogger = {
    info: (..._) => { },
    warn: (..._) => { },
    error: (..._) => { },
    debug: (..._) => { },
};
const build = async ({ id, minify = false, entry, logger = exports.emptyLogger, workingDir, fs, useWebFsLoader, outputDir = sdk_build_core_1.path.join('.now', '.output'), }) => {
    const treeRoot = await (0, index_1.runBuild)({
        pkgName: (0, resolver_1.splitModuleRequest)(id).moduleName,
        entryPoint: entry,
        options: { repackage: { minify, omitProto: true } },
        rootDir: workingDir,
        logger,
        fs,
        useWebFsLoader,
        outputDir,
    });
    logger.info('Done!');
    return treeRoot;
};
exports.build = build;
const getPkgInfo = async ({ dependencyName, fs, workingDir, logger }) => {
    const modulePath = sdk_build_core_1.path.join(workingDir, 'node_modules');
    const realPkgJson = await (0, resolver_1.getRealPkgJson)(dependencyName, modulePath, new rollup_fs_adapter_1.RollupFs(fs), logger);
    if (!realPkgJson) {
        return { name: dependencyName, version: package_json_1.FALLBACK_VERSION };
    }
    return { name: realPkgJson.packageJson.name, version: realPkgJson.packageJson.version };
};
exports.getPkgInfo = getPkgInfo;
//# sourceMappingURL=index.js.map