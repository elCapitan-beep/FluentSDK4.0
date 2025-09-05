"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.writePackageJson = exports.FALLBACK_VERSION = exports.DEFAULT_EXPORTS_DIR = void 0;
exports.notifyUserOfFluentDependency = notifyUserOfFluentDependency;
exports.shouldBundlePkg = shouldBundlePkg;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const fs_1 = require("./fs");
const resolver_1 = require("./resolver");
const is_node_builtins_1 = require("./is_node_builtins");
exports.DEFAULT_EXPORTS_DIR = '.';
exports.FALLBACK_VERSION = '1.0.0';
const DO_NOT_BUILD_THESE_PACKAGES = ['@servicenow/glide'];
const createFallbackPkgJson = (name = '', imports, outFiles) => {
    const packageJson = {
        name,
        version: exports.FALLBACK_VERSION,
        exports: getExportsField(outFiles),
        dependencies: {},
    };
    imports.forEach((i) => {
        packageJson.dependencies[i] = exports.FALLBACK_VERSION;
    });
    return packageJson;
};
function notifyUserOfFluentDependency(realPkgJson, moduleRoot, logger, fs) {
    if (realPkgJson && sdk_build_core_1.NowConfig.exists(moduleRoot, fs)) {
        const packageJson = realPkgJson.packageJson;
        const { name } = packageJson;
        logger.info(`${name} is a ServiceNow Scoped App and will not be installed automatically.`);
        logger.info(`You will be able to use JavaScript Modules from ${name} but please make sure it is installed on your ServiceNow instance to use any other application resources.`);
    }
}
function shouldBundlePkg(realPkgJson) {
    // If the there's no package.json for the path (it's a singular file, possibly doesn't exist), bundle it
    if (!realPkgJson) {
        return true;
    }
    const packageJson = realPkgJson.packageJson;
    const { name } = packageJson;
    // If the package is NOT in this list of packages we purposely exclude, bundle it.
    return !DO_NOT_BUILD_THESE_PACKAGES.includes(name);
}
/**
 * Creates a simplified package.json with a pinned dependency section and a list of exports matching the
 * built files.
 * @param dependencyName - Name of the dependency
 * @param outFiles - Files we built from the dependency
 * @param imports - List of imports we picked up while building the dependency
 * @param outDir - Output path
 * @param realPkgJson - The real package.json from the dependency
 * @param rollupFs - Filesystem wrapper for rollup
 * @param fs - Filesystem wrapper from fluent
 * @returns modified package.json and output path
 */
const writePackageJson = async (dependencyName = '', outFiles, imports, outDir, realPkgJson, rollupFs, fs) => {
    let packageJson;
    const packageJsonPath = sdk_build_core_1.path.resolve(sdk_build_core_1.path.join(outDir, 'package.json'));
    // If the package.json already exists (we built this module before, lets just update the exports)
    if (realPkgJson && (await (0, fs_1.fileExists)(packageJsonPath, rollupFs))) {
        packageJson = JSON.parse((await rollupFs.readFile(packageJsonPath, 'utf8')));
        packageJson['exports'] = { ...packageJson['exports'], ...getExportsField(outFiles) };
        packageJson['dependencies'] = {
            ...packageJson['dependencies'],
            ...(await getDependencies(sdk_build_core_1.path.dirname(realPkgJson.path), imports, outFiles, rollupFs)),
        };
    }
    else if (realPkgJson) {
        packageJson = realPkgJson.packageJson;
        delete packageJson['module'];
        delete packageJson['browser'];
        delete packageJson['exports'];
        delete packageJson['main'];
        packageJson['version'] = (0, is_node_builtins_1.isNodeBuiltIn)(dependencyName) ? exports.FALLBACK_VERSION : packageJson['version'];
        packageJson['exports'] = getExportsField(outFiles);
        packageJson['dependencies'] = await getDependencies(sdk_build_core_1.path.dirname(realPkgJson.path), imports, outFiles, rollupFs);
    }
    else {
        packageJson = createFallbackPkgJson(dependencyName, imports, outFiles);
    }
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2), { encoding: 'utf-8' });
    return { packageJsonPath, packageJson };
};
exports.writePackageJson = writePackageJson;
/**
 * Generates an export mapping using the files from a dependency build
 * @param outFiles - List of files built (for additional export paths)
 * @returns export map
 */
function getExportsField(outFiles) {
    const out = outFiles.reduce((acc, { fileName, entryName: path }) => {
        if (!path) {
            return acc;
        }
        else if (fileName === 'index.js') {
            acc[exports.DEFAULT_EXPORTS_DIR] = `./${fileName}`;
        }
        else if (!path.startsWith(exports.DEFAULT_EXPORTS_DIR)) {
            acc[`./${path}`] = `./${fileName}`;
        }
        else if (path) {
            acc[path] = `./${fileName}`;
        }
        return acc;
    }, {});
    return out;
}
async function getDependencies(packageRoot, imports, outFiles, rollUpFS) {
    const importModules = imports.reduce((acc, i) => {
        const { moduleName } = (0, resolver_1.splitModuleRequest)(i);
        if (moduleName && !(moduleName in acc)) {
            acc[moduleName] = i;
        }
        return acc;
    }, {});
    const uniqueImports = new Set(Object.keys(importModules));
    const dependencies = {};
    for (const i of uniqueImports) {
        if (outFiles.some(({ fileName: name }) => name === i)) {
            continue;
        }
        dependencies[i] = await getDependencyVersion(i, packageRoot, rollUpFS);
    }
    return dependencies;
}
/**
 * Find a package.json and get the version
 * @param dependencyName - The name of the dependency
 * @param packageRoot - The path to start our search from
 * @param rollUpFS - Filesystem wrapper for rollup
 * @returns The dependency version or 1.0.0 (if the dependency doesn't exist)
 */
async function getDependencyVersion(dependencyName, packageRoot, rollUpFS) {
    if ((0, is_node_builtins_1.isNodeBuiltIn)(dependencyName)) {
        return exports.FALLBACK_VERSION;
    }
    // Any subpath will yield a decent search, it just can't be the exact package root
    const pkgJson = await (0, resolver_1.getRealPkgJson)(dependencyName, sdk_build_core_1.path.join(packageRoot, 'package.json'), rollUpFS);
    return pkgJson?.packageJson?.version || exports.FALLBACK_VERSION;
}
//# sourceMappingURL=package-json.js.map