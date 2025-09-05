"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runBuild = void 0;
const rollup_1 = require("rollup");
const package_json_1 = require("./support/package-json");
const handle_externals_1 = __importDefault(require("./support/handle-externals"));
const config_1 = __importDefault(require("./plugins/config"));
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const rollup_fs_adapter_1 = require("./file-system-adapter/rollup-fs-adapter");
const package_entry_1 = require("./support/package-entry");
const resolver_1 = require("./support/resolver");
const build_queue_1 = require("./build-queue");
const is_node_builtins_1 = require("./support/is_node_builtins");
const runBuild = async ({ pkgName, entryPoint, outputDir, rootDir, fs, options, logger, useWebFsLoader = false, }) => {
    const rollUpFS = new rollup_fs_adapter_1.RollupFs(fs);
    const jobs = new build_queue_1.JobStack(rollUpFS);
    // List of completed builds and their outputs
    const nodeList = [];
    // Needs to have `node_modules` in the root path (even if the folder doesn't exist)
    const modulePath = sdk_build_core_1.path.join(rootDir, 'node_modules');
    const outputPath = sdk_build_core_1.path.resolve(rootDir, outputDir);
    sdk_build_core_1.FileSystem.ensureDirSync(fs, outputPath);
    // Our first dependency (the initial dependency request)
    const initialDependency = {
        dependencyId: pkgName,
        subPaths: entryPoint,
        moduleRoot: modulePath,
    };
    // Push our first dependency on the stack
    jobs.pushJob(initialDependency);
    const buildDependency = async ({ subPaths, outDir, options = {
        repackage: { omitProto: true },
    }, dependencyId, importer, requestorModuleRoot, }) => {
        // Get the package json of the dependency we're requesting using the importer as our starting point
        const realPkgJson = await (0, resolver_1.getRealPkgJson)(dependencyId, importer || requestorModuleRoot, rollUpFS);
        // If we didn't find a packag.json, it's possible this dependency is virtual (injected by the build)
        // in which case we just need to resolve relative to our existing root.
        const moduleRoot = realPkgJson ? sdk_build_core_1.path.dirname(realPkgJson.path) : requestorModuleRoot;
        if (!(0, package_json_1.shouldBundlePkg)(realPkgJson)) {
            logger.info(`Not bundling ${dependencyId}`);
            return undefined;
        }
        (0, package_json_1.notifyUserOfFluentDependency)(realPkgJson, moduleRoot, logger, fs);
        // If we didn't find a package json, just default the version to 1.0.0
        let version = realPkgJson?.packageJson['version'] || package_json_1.FALLBACK_VERSION;
        /**
         * The version of poylfilled node_builtins is hardcoded to maintain consistency. Else it fails in the following example scenario,
         * When bundling the "glob" package, the "util" node_builtin is also bundled and polyfilled. The version of "util" is based on what's
         * in the user's node_modules (e.g., 0.12.5). Since "util" depends on "process" (node_builtin), its package json is updated with
         * process (e.g., 0.11.0 found in user’s node module) as dependency. However, when bundling "process" later, the "importer" is set
         * to polyfill-node.util.js, causing the bundler to fail to locate the correct package.json for process and fall back to a default
         * version. This results in a version mismatch: "util" expects "process" 0.11.0, but "process" ends up at 1.0.0, breaking the instance.
         */
        version = (0, is_node_builtins_1.isNodeBuiltIn)(dependencyId) ? package_json_1.FALLBACK_VERSION : version;
        logger.info(`Building ${dependencyId} ${version}...`);
        // Our output setup
        // https://rollupjs.org/configuration-options
        const outputConfig = {
            format: 'cjs', // output to common-js
            interop: 'compat', // handle module interop when handling default imports
            intro: 'var __global$ = globalThis || (typeof window !== "undefined" ? window : self);',
        };
        try {
            const { input: inputMap } = await (0, package_entry_1.getInputMap)(subPaths, dependencyId);
            const importedPackages = new Set();
            const captureImportedPackages = ({ moduleName }) => {
                importedPackages.add(moduleName);
            };
            const flattenedInputMap = Object.entries(inputMap).reduce((obj, [key, value]) => {
                obj[key] = value.entryTarget;
                return obj;
            }, {});
            const bundle = await (0, rollup_1.rollup)({
                input: flattenedInputMap,
                output: outputConfig,
                // Needed for pnpm to resolve properly (should do nothing in browser environments -> all symlink resolution just returns the same path)
                preserveSymlinks: true,
                // This will handle import/requires from the build, add external dependencies as new build requests,
                // and set the request as an external
                external: (0, handle_externals_1.default)({
                    cb: captureImportedPackages,
                    addDependency: jobs.pushJob.bind(jobs),
                    dependencyId,
                    moduleRoot,
                }),
                plugins: (0, config_1.default)({ moduleRoot, rollUpFS, useWebFsLoader }),
            });
            const { output: buildOutput } = await bundle.generate(outputConfig);
            const depOutputDir = sdk_build_core_1.path.join(rootDir, outDir, dependencyId, version);
            sdk_build_core_1.FileSystem.ensureDirSync(fs, depOutputDir);
            const outFiles = [];
            for (const file of buildOutput) {
                if (file.type === 'chunk') {
                    let code = file.code;
                    /**
                     * rollup uses __proto__ as a performant way of removing prototypes from objects
                     * we've configured rhino to throw errors when __proto__ is used. we might want to fix this.
                     *
                     * Evaluator: org.mozilla.javascript.EcmaError: .__proto__ not allowed
                     * Caused by error in script at line 1
                     *
                     * For now, we just drop __proto__.
                     */
                    if (options.repackage.omitProto) {
                        code = code.replaceAll(/__proto__: ?null,?/g, '');
                    }
                    // resolve the output path
                    const jsOutputPath = sdk_build_core_1.path.resolve(sdk_build_core_1.path.join(depOutputDir, file.fileName));
                    const fileDir = sdk_build_core_1.path.dirname(jsOutputPath);
                    sdk_build_core_1.FileSystem.ensureDirSync(fs, fileDir);
                    // write our file
                    fs.writeFileSync(jsOutputPath, code, { encoding: 'utf-8' });
                    // keep track of our imports and outputted files
                    if (file.isEntry) {
                        outFiles.push({ entryName: inputMap[file.name].originalMapping, fileName: file.fileName });
                    }
                    else {
                        outFiles.push({ fileName: file.fileName });
                    }
                }
                else if (file.type === 'asset') {
                    // this will likely be package.json or sbom files
                    const assetOutputPath = sdk_build_core_1.path.resolve(sdk_build_core_1.path.join(depOutputDir, file.fileName));
                    const fileDir = sdk_build_core_1.path.dirname(assetOutputPath);
                    sdk_build_core_1.FileSystem.ensureDirSync(fs, fileDir);
                    fs.writeFileSync(assetOutputPath, file.source, { encoding: 'utf-8' });
                    outFiles.push({ fileName: file.fileName });
                }
            }
            // generate a package.json that'll play nicely in rhino
            const { packageJson } = await (0, package_json_1.writePackageJson)(dependencyId, outFiles, [...importedPackages], depOutputDir, realPkgJson, rollUpFS, fs);
            // create our output manifest
            const outputs = {
                files: [...outFiles.map(({ fileName: name }) => name), 'package.json'],
                packagePath: depOutputDir,
                updatedManifest: packageJson,
            };
            return outputs;
        }
        catch (error) {
            logger.info(error.toString());
        }
        return undefined;
    };
    // Iterate over our list of dependencies until the list is empty (no more build requests)
    while (jobs.hasJobsInQueue()) {
        const nextup = await jobs.popJob();
        if (!nextup) {
            continue;
        }
        const { dependencyId, subPaths, moduleRoot, importer } = nextup;
        const depNode = await buildDependency({
            subPaths: subPaths?.filter((o) => o),
            outDir: outputDir,
            options,
            dependencyId,
            importer,
            // The old module root will be the requestor of this new dependency
            requestorModuleRoot: moduleRoot,
        });
        if (!depNode) {
            continue;
        }
        nodeList.push(depNode);
    }
    return nodeList;
};
exports.runBuild = runBuild;
//# sourceMappingURL=index.js.map