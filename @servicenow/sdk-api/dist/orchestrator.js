"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Orchestrator = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const sdk_build_plugins_1 = require("@servicenow/sdk-build-plugins");
const handlebars_1 = __importDefault(require("handlebars"));
const snakeCase_1 = __importDefault(require("lodash/snakeCase"));
const os = __importStar(require("os"));
const application_dependencies_1 = require("./orchestrator/application-dependencies");
const uninstaller_1 = require("./orchestrator/uninstaller");
const project_factory_1 = require("./project-factory");
const util_1 = require("./util");
/**
 * The Orchestrator class is responsible for managing and coordinating the lifecycle of
 * a project, including the build, packaging, and installation processes.
 */
class Orchestrator {
    project;
    connector;
    constructor(project, connector) {
        this.project = project;
        this.connector = connector;
    }
    getConnector() {
        if (!this.connector) {
            throw new Error('connector is not defined');
        }
        return this.connector;
    }
    /**
     * Build the project, generate the output files, and save the keys registry.
     *
     * @param frozenKeys If true, an error will be thrown if any changes to the keys registry are detected.
     * @returns The output files.
     */
    async build(options = {}) {
        const { frozenKeys = false } = options;
        this.clean();
        const rootDir = this.project.getRootDir();
        const logger = this.project.getLogger();
        const config = this.project.getConfig();
        const fs = this.project.getFileSystem();
        const hasPrebuildScript = (0, util_1.projectHasScript)(this.project, 'prebuild');
        const supportsTaskScripts = !util_1.isWebWorker || (0, util_1.hasModuleLoader)();
        if (supportsTaskScripts && hasPrebuildScript) {
            await (0, util_1.runScriptInProject)({
                scriptName: 'prebuild',
                project: this.project,
                throwIfNotFound: false,
            });
        }
        else if (config.clientDir) {
            if (hasPrebuildScript) {
                logger.debug('Custom scripts are not supported, so using the default UI build');
            }
            //This needs to be imported dynamically to avoid sass bundling issues
            const { defaultUiBuild } = await import('./util/default-ui-build.js');
            await defaultUiBuild({ project: this.project });
        }
        if (sdk_build_core_1.FileSystem.existsSync(fs, sdk_build_core_1.path.join(rootDir, config.staticContentDir))) {
            for (const file of this.project.reloadDirectory(config.staticContentDir)) {
                // static content files are output from the prebuild process
                // and should be treated as read-only by the project
                file.setReadOnly(true);
            }
        }
        const keysFile = this.project.getKeys().getSourceFile();
        const keysContentBefore = keysFile.getFullText();
        let files;
        try {
            files = await this.project.saveOutput();
        }
        catch (e) {
            logger.error(e);
            return {
                success: false,
                diagnostics: [],
            };
        }
        this.project
            .getPlugins()
            .toArray()
            .forEach((plugin) => {
            plugin.flushCache();
        });
        if (frozenKeys) {
            const keysContentAfter = keysFile.getFullText();
            // In CI Mode, we want to ensure that the keys file is up-to-date.
            // Keys.ts file is reconstructed during build process even if there are no changes
            // to the keys file, that's why we need to compare the content of the keys file
            if (keysContentBefore !== keysContentAfter) {
                throw new Error('Keys file is out-of-date. To update it, run the build again without frozen keys.');
            }
        }
        await this.project.getKeys().getSourceFile().save(); // Saves the keys file
        if (supportsTaskScripts) {
            await (0, util_1.runScriptInProject)({
                scriptName: 'postbuild',
                project: this.project,
                throwIfNotFound: false,
            });
        }
        else if ((0, util_1.projectHasScript)(this.project, 'postbuild')) {
            logger.warn('Custom scripts are not supported, skipping postbuild script');
        }
        return {
            success: true,
            files,
            packOutput: this.project.resolvePath(this.project.getConfig().packOutputDir), // TODO: Remove after 4.0
            diagnostics: [],
        };
    }
    /**
     * Cleans the build appOutDir and packOutputDir of the project.
     */
    clean() {
        const { appOutputDir, packOutputDir, staticContentDir } = this.project.getConfig();
        const workingDir = this.project.getRootDir();
        const fs = this.project.getFileSystem();
        /**
         * Clean REPACK_OUTPUT_DIR at the beginning of the build so,
         * - DEF0676063 - we don't package stale data from older builds
         * - DEF0702536 - we don't clean up the build files between subsequent `toRecord` calls inside server-module plugin
         */
        fs.rmSync(sdk_build_core_1.path.join(workingDir, sdk_build_plugins_1.REPACK_OUTPUT_DIR), { recursive: true, force: true });
        fs.rmSync(sdk_build_core_1.path.join(workingDir, appOutputDir), { recursive: true, force: true });
        fs.rmSync(sdk_build_core_1.path.join(workingDir, packOutputDir), { recursive: true, force: true });
        fs.rmSync(sdk_build_core_1.path.join(workingDir, staticContentDir), { recursive: true, force: true });
    }
    /**
     * Generate a ZIP archive containing the project's output which can be installed with `install` method
     * @param packagePath The path where the ZIP archive will be saved. Defaults to `packOutputDir/{package name_version}.zip`.
     * @returns The path to the generated ZIP archive.
     */
    async pack(packagePath = this.project.resolvePath(this.project.getConfig().packOutputDir, `${(0, snakeCase_1.default)(`${this.project.getPackage().name}_${this.project.getPackage().version}`)}.zip`)) {
        const { appOutputDir } = this.project.getConfig();
        const workingDir = this.project.getRootDir();
        const logger = this.project.getLogger();
        logger.debug(`packing directory ${appOutputDir} to ${packagePath}`);
        const fs = this.project.getFileSystem();
        if (sdk_build_core_1.FileSystem.existsSync(fs, packagePath)) {
            fs.rmSync(packagePath, { recursive: true, force: true });
        }
        fs.mkdirSync(sdk_build_core_1.path.dirname(packagePath), { recursive: true });
        await (0, sdk_build_core_1.zipDirectory)(fs, sdk_build_core_1.path.join(workingDir, appOutputDir), packagePath);
        return packagePath;
    }
    /**
     * Unpacks a ZIP archive containing ServiceNow application files
     *
     * @param zipPath The path to the ZIP archive.
     * @param targetPath The path where the files will be extracted.
     * @returns The list of files extracted from the ZIP archive.
     */
    unpack(zipPath, targetPath) {
        const fs = this.project.getFileSystem();
        const logger = this.project.getLogger();
        logger.debug(`unpacking directory ${zipPath} to ${targetPath}`);
        return (0, sdk_build_core_1.unzipAppPackage)(fs, zipPath, targetPath);
    }
    /**
     * Transforms the project's metadata files.
     *
     * @param options Options for the transform process
     * @returns The transformed files
     */
    async transform(options) {
        let files;
        let tempMetaFiles;
        const fileSystem = this.project.getFileSystem();
        if (options && 'paths' in options) {
            files = Array.isArray(options.paths) ? options.paths : [options.paths];
        }
        else {
            const metadataPack = options && 'method' in options ? await this.download(options) : await this.download();
            //Generate a unique temporary path for unpacking to avoid collisions
            tempMetaFiles = sdk_build_core_1.path.join(os.tmpdir(), '.now/metadata', (0, sdk_build_core_1.GUID)());
            const metadataFiles = await this.unpack(metadataPack, tempMetaFiles);
            fileSystem.rmSync(metadataPack, { recursive: true, force: true });
            files = metadataFiles.files;
        }
        const transformResult = await this.project.transform(files, options);
        if (tempMetaFiles) {
            fileSystem.rmSync(tempMetaFiles, { recursive: true, force: true });
        }
        else {
            for (const path of transformResult.handledPaths) {
                // Delete xml sources only if transforming from path in metadata dir
                if (this.project.isInMetadataDir(path)) {
                    this.project.removeFile(path);
                    fileSystem.rmSync(path, { recursive: true, force: true });
                }
            }
        }
        this.project.save();
        return transformResult;
    }
    /**
     * Install the project on the connected ServiceNow instance.
     *
     * @param clean If true, the app will be removed from the instance before being installed again.
     * @param packageZipPath The path to the package zip file to install. If not provided, the project will be packed first.
     */
    async install(options) {
        const { scope, scopeId } = this.project.getConfig();
        const connector = this.getConnector();
        const scopeInfo = await connector.getScopeInfo(scope);
        const isStoreApp = scopeInfo?.sysClassName === 'sys_store_app';
        const logger = this.project.getLogger();
        if (scopeInfo && !options?.clean && Boolean(options?.installAsStoreApp) !== isStoreApp) {
            throw new Error(`Attempting to install ${options?.installAsStoreApp ? 'a store app' : 'an app'} record but there is already a ${isStoreApp ? 'sys_store_app' : 'sys_app'} record for this scope present on the instance. Install with flag '--reinstall' (-r) to delete existing app and reinstall`);
        }
        // if the app is not installed, we can skip the uninstall step
        if (scopeInfo && options?.clean) {
            logger.info(`Uninstalling application ${scopeInfo?.appId ?? ''} for clean installation...`);
            logger.warn(`This operation may cause unintended removal of metadata created by other developers on your instance. When reinstalling, any application metadata on your instance that isn't present in the local application installation package generated by $now-sdk build will be removed during the uninstall process. If there is metadata that's out of sync with your local application, use $now-sdk transform to synchronize your local metadata with the metadata on your instance.`);
            await new uninstaller_1.Uninstaller(connector, logger).process(scopeId, isStoreApp);
        }
        let packageZipPath = options?.packageZipPath;
        if (!packageZipPath) {
            packageZipPath = await this.pack();
        }
        const fs = this.project.getFileSystem();
        const file = new Blob([fs.readFileSync(packageZipPath)]);
        logger.debug(`installing package ${packageZipPath}`);
        await connector.uploadScopedAppPackage(file, {
            loadDemoData: true,
            isStoreApp: isStoreApp || !!options?.installAsStoreApp,
            registerScope: false, // FIXME: Does not work on earlier glide builds
        });
    }
    /**
     * Returns the last status of the app upgrade.
     */
    installStatus() {
        const { scope } = this.project.getConfig();
        const connector = this.getConnector();
        return connector.appUpgradeStatus(scope);
    }
    /**
     * Download the app contents from the connected ServiceNow instance.
     *
     * @param options Options for the download process, defaults to `{ method: 'complete' }`
     * @param downloadPath The path where the downloaded files will be saved. Defaults to `os.tmpdir()/servicenow/download/GUID()`.
     * @returns The path to the downloaded zip file.
     */
    async download(options = { method: 'complete' }, downloadPath = sdk_build_core_1.path.join(os.tmpdir(), 'servicenow/download', (0, sdk_build_core_1.GUID)())) {
        const connector = this.getConnector();
        const { scope, scopeId } = this.project.getConfig();
        let result;
        const logger = this.project.getLogger();
        if (options.method === 'update-set') {
            logger.debug(`downloading update set ${options.updateSetId}`);
            result = await connector.downloadUpdateSet(options.updateSetId, scopeId);
        }
        else {
            logger.debug(`downloading package for ${scope} ${options.method}`);
            result = await connector.download(scope, options);
        }
        if (!result.ok || !result.body) {
            const body = await result.json();
            if (body && typeof body.result === 'string') {
                throw new Error(body.result);
            }
            throw new Error(`Failed to download package for ${scope}`);
        }
        const fs = this.project.getFileSystem();
        const writePath = sdk_build_core_1.path.join(downloadPath, `${scope}-${options.method}.zip`);
        (0, util_1.createDirIfNotExists)(downloadPath, fs);
        await (0, util_1.writeFileStream)(fs, writePath, result.body);
        return writePath;
    }
    /**
     * Creates development type definitions for the project from a SN instance
     */
    async types() {
        const logger = this.project.getLogger();
        logger.info('Processing dependencies...');
        const appDependencies = new application_dependencies_1.ApplicationDependencies(this.project, this.getConnector());
        await appDependencies.addToProject();
    }
    async run(options) {
        const scriptName = options.script;
        await (0, util_1.runScriptInProject)({
            scriptName,
            project: this.project,
            throwIfNotFound: true,
        });
    }
    /**
     * Applies a template to the project.
     * @param id The ID of the template to apply.
     * @returns The temlate files that were applied to the project
     */
    async applyTemplate(id) {
        const config = this.project.getConfig();
        const template = project_factory_1.templates[id];
        if (!template) {
            throw new Error(`Template ${id} not found`);
        }
        const projectFactory = new project_factory_1.ProjectFactory(this.project.getFileSystem());
        const renderedTemplates = (0, project_factory_1.renderTemplates)(template.files, config, projectFactory.getOriginalFiles(this.project.getRootDir()));
        for (const { path, content } of renderedTemplates) {
            const existing = this.project.getFileIfExists(path);
            if (existing) {
                const templateFile = template.files.find((f) => f.path === path);
                if (templateFile) {
                    //Check if the template can be merged and throw if not
                    const params = handlebars_1.default.parseWithoutProcessing(templateFile.content);
                    if (!params.body.some((b) => b.path?.original === 'mergeJsonFiles')) {
                        throw new Error(`Collision detected with template file that is not mergable: ${path}`);
                    }
                }
                existing.setContent(content);
            }
            else {
                this.project.addFile({ path, content });
            }
        }
        this.project.save();
        return renderedTemplates;
    }
    /**
     * @deprecated Diagnostics are logged automatically
     */
    logDiagnostics(_diagnostics, _options = { colors: true }) { }
}
exports.Orchestrator = Orchestrator;
//# sourceMappingURL=orchestrator.js.map