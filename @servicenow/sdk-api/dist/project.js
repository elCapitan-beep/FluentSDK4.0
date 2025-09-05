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
exports.Project = void 0;
const util_1 = require("./util");
const context_1 = require("./context");
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const CorePlugins = __importStar(require("@servicenow/sdk-build-plugins"));
const project_file_1 = require("./project-file");
const util_2 = require("./util");
const md5_1 = __importDefault(require("crypto-js/md5"));
const committer_1 = require("./context/committer");
const fast_xml_parser_1 = require("fast-xml-parser");
const PLUGINS = [
    CorePlugins.ApplicationMenuPlugin,
    CorePlugins.BusinessRulePlugin,
    CorePlugins.RolePlugin,
    CorePlugins.AclPlugin,
    CorePlugins.ClientScriptPlugin,
    CorePlugins.CrossScopePrivilegePlugin,
    CorePlugins.PropertyPlugin,
    CorePlugins.NowConfigPlugin,
    CorePlugins.PackageJsonPlugin,
    CorePlugins.ServerModulePlugin,
    CorePlugins.ViewPlugin,
    CorePlugins.UserPreferencePlugin,
    CorePlugins.ColumnPlugin,
    CorePlugins.TablePlugin,
    CorePlugins.ListPlugin,
    CorePlugins.UiPagePlugin,
    CorePlugins.UiActionPlugin,
    CorePlugins.ScriptIncludePlugin,
    CorePlugins.RestApiPlugin,
    CorePlugins.StaticContentPlugin,
    CorePlugins.ScriptActionPlugin,
    CorePlugins.TestPlugin,
    // Service Portal plugins
    CorePlugins.SPWidgetPlugin,
    CorePlugins.SPWidgetDependencyPlugin,
    CorePlugins.SPAngularProviderPlugin,
    // New plugins should usually be added ABOVE this line
    CorePlugins.RecordPlugin,
    CorePlugins.NowIncludePlugin,
    CorePlugins.NowRefPlugin,
    CorePlugins.NowIdPlugin,
    CorePlugins.NowUnresolvedPlugin,
    CorePlugins.HtmlImportPlugin,
    CorePlugins.JsonPlugin,
    CorePlugins.ArrowFunctionPlugin,
    CorePlugins.CallExpressionPlugin,
    CorePlugins.BasicSyntaxPlugin,
];
function getScriptKindFromPath(path) {
    switch (sdk_build_core_1.path.extname(path)) {
        case '.ts':
            return sdk_build_core_1.ts.ScriptKind.TS;
        case '.js':
            return sdk_build_core_1.ts.ScriptKind.JS;
        case '.json':
            return sdk_build_core_1.ts.ScriptKind.JSON;
        default:
            return sdk_build_core_1.ts.ScriptKind.Unknown;
    }
}
function isSysAppXml(filePath, scopeId) {
    const fileName = sdk_build_core_1.path.basename(filePath);
    return fileName === `sys_app_${scopeId}.xml` || fileName === `sys_store_app_${scopeId}.xml`;
}
class Project {
    rootDir;
    files = {};
    filesForDeletion = new Set();
    plugins;
    fileSystem;
    logger;
    compiler;
    config;
    package;
    keys;
    diagnostics;
    transformService;
    factory;
    parser;
    inspector;
    committer;
    context;
    telemetryClient;
    pluginUsageTracker = new sdk_build_core_1.PluginUsageTracker();
    constructor({ fileSystem = require('fs'), logger = (0, sdk_build_core_1.createConsoleLogger)(), rootDir = process && 'cwd' in process ? sdk_build_core_1.path.normalize(process.cwd()) : '/', sourceFilePaths = [], compilerOptions = sdk_build_core_1.DEFAULT_COMPILER_OPTIONS, compiler = new sdk_build_core_1.Compiler(fileSystem, {
        rootDir,
        compilerOptions: { ...sdk_build_core_1.DEFAULT_COMPILER_OPTIONS, ...compilerOptions },
        sourceFilePaths,
    }), plugins = PLUGINS, config, packageJson = (0, util_1.createPackageJson)({ rootDir, compiler, fileSystem }), keys, diagnostics = new context_1.Diagnostics(), transform, factory, parser, inspector, committer, telemetryClient, } = {}) {
        if (!sdk_build_core_1.path.isAbsolute(rootDir)) {
            throw new Error(`Supplied root directory '${rootDir}' is not an absolute path`);
        }
        this.rootDir = rootDir;
        this.plugins = plugins instanceof sdk_build_core_1.Plugins ? plugins : new sdk_build_core_1.Plugins(plugins);
        this.fileSystem = fileSystem;
        this.logger = logger;
        this.compiler = compiler;
        this.config = config ? sdk_build_core_1.NowConfig.create(config) : sdk_build_core_1.NowConfig.load({ rootDir, compiler, fileSystem, logger });
        this.package = packageJson;
        this.keys = keys ?? new context_1.Keys(this);
        this.diagnostics = diagnostics;
        this.transformService = transform ?? new context_1.MultiProjectTransform(this, this.pluginUsageTracker);
        this.factory = factory ?? new context_1.Factory(this);
        this.inspector = inspector ?? new context_1.Inspector(this);
        this.committer = committer ?? new committer_1.Committer(this);
        this.parser = parser ?? new context_1.Parser(this);
        this.context = {
            project: this,
            fs: this.fileSystem,
            logger: this.logger,
            compiler: this.compiler,
            diagnostics: this.diagnostics,
            config: this.config,
            packageJson: this.package,
            plugins: this.plugins,
            keys: this.keys,
            transform: this.transformService,
            factory: this.factory,
            parser: this.parser,
            inspect: this.inspector.inspect.bind(this.inspector),
            commit: this.committer.commit.bind(this.committer),
        };
        this.telemetryClient = telemetryClient ?? new sdk_build_core_1.NoOpTelemetry();
        const fluentDir = sdk_build_core_1.path.resolve(rootDir, this.config.fluentDir);
        const configFilePath = sdk_build_core_1.NowConfig.getFilePath(rootDir);
        const packageJsonPath = (0, util_1.getPackageJsonFilePath)(rootDir);
        const metadataDir = sdk_build_core_1.path.resolve(rootDir, this.config.metadataDir);
        if (sdk_build_core_1.FileSystem.existsSync(this.fileSystem, metadataDir)) {
            this.addDirectory(metadataDir, false);
        }
        const staticDir = sdk_build_core_1.path.resolve(rootDir, this.config.staticContentDir);
        if (sdk_build_core_1.FileSystem.existsSync(this.fileSystem, staticDir)) {
            this.addDirectory(staticDir, false);
        }
        this.registerFiles([
            this.keys.getSourceFile(),
            this.compiler.addSourceFileAtPathIfExists(configFilePath) ??
                this.compiler.createSourceFile(configFilePath, JSON.stringify({ scope: this.config.scope, scopeId: this.config.scopeId }, null, 4), {
                    overwrite: true,
                    scriptKind: sdk_build_core_1.ts.ScriptKind.JSON,
                }),
            this.compiler.addSourceFileAtPathIfExists(packageJsonPath) ??
                this.compiler.createSourceFile(packageJsonPath, JSON.stringify(packageJson, null, 4), {
                    overwrite: true,
                    scriptKind: sdk_build_core_1.ts.ScriptKind.JSON,
                }),
            ...this.compiler.addFluentSourceFilesFromDirectory(fluentDir),
            ...this.compiler.addSourceFilesFromDirectory(sdk_build_core_1.path.resolve(rootDir, this.config.serverModulesDir)),
        ]);
    }
    registerFiles(files, resolveDependencies = true) {
        files.forEach((file) => {
            const path = file instanceof sdk_build_core_1.ts.SourceFile ? file.getFilePath() : file.path;
            const existing = this.files[path];
            if (existing) {
                existing.reload(false);
            }
            else {
                this.files[path] = new project_file_1.ProjectFile(file, this);
            }
        });
        if (resolveDependencies) {
            this.compiler.resolveSourceFileDependencies();
        }
    }
    getContext() {
        return this.context;
    }
    getPlugins() {
        return this.plugins;
    }
    addPlugin(plugin) {
        this.plugins.add(plugin);
    }
    getFileSystem() {
        return this.fileSystem;
    }
    getLogger() {
        return this.logger;
    }
    getDiagnosticsService() {
        return this.diagnostics;
    }
    getCompiler() {
        return this.compiler;
    }
    getKeys() {
        return this.keys;
    }
    getConfig() {
        return this.config;
    }
    getPackage() {
        return this.package;
    }
    getTransform() {
        return this.transformService;
    }
    getFactory() {
        return this.factory;
    }
    getFiles() {
        return Object.values(this.files);
    }
    async getEntryPoints() {
        const context = this.getContext();
        const entryPoints = [];
        for (const file of this.getFiles()) {
            if (file.isInMetadataDir() || (await this.plugins.isEntryPoint(file.getPath(), context))) {
                entryPoints.push(file);
            }
        }
        return entryPoints;
    }
    getFileIfExists(path) {
        const absolutePath = this.resolvePath(path);
        return this.files[absolutePath];
    }
    getFile(path) {
        const file = this.getFileIfExists(path);
        if (file) {
            return file;
        }
        throw new Error(`No file found at path: ${this.resolvePath(path)}`);
    }
    findFile(nameOrPredicate) {
        if (typeof nameOrPredicate === 'string') {
            return Object.entries(this.files).find(([p]) => sdk_build_core_1.path.basename(p) === nameOrPredicate)?.[1];
        }
        else {
            return Object.values(this.files).find(nameOrPredicate);
        }
    }
    reloadFile(path, refreshFromFileSystem = true) {
        const absolutePath = this.resolvePath(path);
        let reloadedFile;
        if (absolutePath in this.files) {
            reloadedFile = this.getFile(path);
            reloadedFile.reload(refreshFromFileSystem);
        }
        else {
            reloadedFile = this.addFile(absolutePath);
        }
        return reloadedFile;
    }
    reloadDirectory(path, refreshFromFileSystem = true) {
        const directoryPath = this.resolvePath(path);
        this.checkDirectoryExists(directoryPath);
        const reloadedFiles = [];
        const removedFilePaths = new Set();
        for (const filePath of Object.keys(this.files)) {
            if (this.resolvePath(filePath).startsWith(directoryPath)) {
                removedFilePaths.add(filePath);
            }
        }
        (0, util_1.traverseDirectory)(this.fileSystem, directoryPath, {
            visitor: ((filePath) => {
                removedFilePaths.delete(filePath);
                reloadedFiles.push(this.reloadFile(filePath, refreshFromFileSystem));
            }).bind(this),
        });
        // Remove files that are no longer present in the directory
        for (const filePath of removedFilePaths) {
            this.removeFile(filePath);
        }
        return reloadedFiles;
    }
    addFile(fileOrPath, options) {
        this.addFiles(typeof fileOrPath === 'string' ? [fileOrPath] : [fileOrPath], options);
        return this.getFile(typeof fileOrPath === 'string' ? fileOrPath : fileOrPath.path);
    }
    addFiles(files, { resolveDependencies = true, excludeFromCompiler = false, } = {}) {
        const unregisteredFiles = files.reduce((unregistered, file) => {
            const { path, content } = typeof file === 'string' ? { path: file, content: undefined } : file;
            const existingFile = this.getFileIfExists(path);
            if (existingFile) {
                if (content !== undefined) {
                    existingFile.setContent(content);
                }
            }
            else {
                unregistered.push(file);
            }
            return unregistered;
        }, []);
        const filesToRegister = unregisteredFiles.map((unregisteredFile) => {
            const { path, content } = typeof unregisteredFile === 'string' ? { path: unregisteredFile, content: undefined } : unregisteredFile;
            const absolutePath = this.resolvePath(path);
            const kind = getScriptKindFromPath(path);
            let file;
            if (kind === sdk_build_core_1.ts.ScriptKind.Unknown ||
                path.startsWith(sdk_build_core_1.path.join(this.rootDir, this.config.staticContentDir)) ||
                excludeFromCompiler) {
                if (content !== undefined) {
                    file = { path: absolutePath, content };
                }
                else if (sdk_build_core_1.FileSystem.existsSync(this.fileSystem, absolutePath)) {
                    if (this.fileSystem.statSync(absolutePath).isDirectory()) {
                        throw new Error(`Cannot add directory as file: ${absolutePath}`);
                    }
                    file = {
                        path: absolutePath,
                        content: this.fileSystem.readFileSync(absolutePath).toString('utf-8'),
                    };
                }
                else {
                    throw new Error(`No file found at path: ${absolutePath}`);
                }
            }
            else {
                file =
                    content === undefined
                        ? this.compiler.addSourceFileAtPath(absolutePath)
                        : this.compiler.createSourceFile(absolutePath, content, {
                            overwrite: true,
                            scriptKind: getScriptKindFromPath(path),
                        });
            }
            if (absolutePath === (0, util_1.getPackageJsonFilePath)(this.rootDir)) {
                overwriteObject(this.package, (0, util_1.createPackageJson)({
                    rootDir: this.rootDir,
                    compiler: this.compiler,
                    fileSystem: this.fileSystem,
                }));
            }
            else if (absolutePath === sdk_build_core_1.NowConfig.getFilePath(this.rootDir)) {
                overwriteObject(this.config, sdk_build_core_1.NowConfig.load({
                    rootDir: this.rootDir,
                    compiler: this.compiler,
                    fileSystem: this.fileSystem,
                    logger: this.logger,
                }));
            }
            return file;
        });
        this.registerFiles(filesToRegister, resolveDependencies);
        return files.map((file) => this.getFile(typeof file === 'string' ? file : file.path));
    }
    checkDirectoryExists(path) {
        if (!sdk_build_core_1.FileSystem.existsSync(this.fileSystem, path)) {
            throw Error(`No directory found at path: ${path}`);
        }
        if (!this.fileSystem.statSync(path).isDirectory()) {
            throw Error(`Expected directory but got file path: ${path}`);
        }
    }
    addDirectory(path, resolveDependencies = true) {
        const directoryPath = this.resolvePath(path);
        this.checkDirectoryExists(directoryPath);
        const files = [];
        (0, util_1.traverseDirectory)(this.fileSystem, directoryPath, {
            visitor: ((filePath) => {
                files.push(filePath);
            }).bind(this),
        });
        return this.addFiles(files, { resolveDependencies });
    }
    removeFile(fileOrPath) {
        const file = fileOrPath instanceof project_file_1.ProjectFile ? fileOrPath : this.getFileIfExists(fileOrPath);
        if (file) {
            delete this.files[file.getPath()];
            file.remove();
        }
    }
    async transform(input, { format = true } = {}) {
        const transformStartTime = Date.now();
        await this.getRecords(); // Ensure all side effects are finished before transforming
        const inputs = Array.isArray(input) ? input : [input];
        const files = [];
        const shapes = [];
        for (const input of inputs) {
            if (typeof input === 'string') {
                const absolutePath = this.resolvePath(input);
                const subPaths = [];
                if (this.fileSystem.statSync(absolutePath).isDirectory()) {
                    (0, util_1.traverseDirectory)(this.fileSystem, absolutePath, {
                        extensions: ['.xml'],
                        visitor: (path) => subPaths.push(path),
                    });
                }
                else {
                    subPaths.push(absolutePath);
                }
                files.push(...subPaths.map((path) => ({
                    path,
                    content: this.fileSystem.readFileSync(path).toString('utf-8'),
                })));
            }
            else if (input instanceof sdk_build_core_1.Shape) {
                shapes.push(input);
            }
            else {
                files.push({
                    path: this.resolvePath(input.path),
                    content: input.content,
                });
            }
        }
        const existingRecords = new sdk_build_core_1.Database();
        const metadataDirRecords = new sdk_build_core_1.Database();
        const existingRecordsParseStartTime = Date.now();
        for (const file of await this.getEntryPoints()) {
            this.logger.debug(`Parsing records from existing file: ${file.getPath()}`);
            const db = file.isInMetadataDir() ? metadataDirRecords : existingRecords;
            db.insert(...(await file.getRecords(false)));
        }
        this.logger.debug(`Finished parsing existing records in ${Date.now() - existingRecordsParseStartTime}ms`);
        const incoming = new Project({
            compiler: this.compiler,
            fileSystem: this.fileSystem,
            logger: this.logger,
            rootDir: this.rootDir,
            config: this.config,
            packageJson: this.package,
            plugins: this.plugins,
            keys: this.keys,
        });
        const incomingRecords = new sdk_build_core_1.Database();
        const incomingRecordsParseStartTime = Date.now();
        const handledPaths = new Set();
        for (const file of files.map((f) => incoming.addFile(f))) {
            const path = file.getPath();
            this.logger.debug(`Parsing records from incoming file: ${path}`);
            const isInMetadataDir = this.isInMetadataDir(path);
            let anyRecordInMeta;
            let ignoredRecord;
            const records = await file.getRecords(false);
            const recordsArray = records.query();
            for (const record of recordsArray) {
                const metadataDirRecord = metadataDirRecords.resolve(record.getId());
                if (metadataDirRecord) {
                    anyRecordInMeta ??= metadataDirRecord;
                    break;
                }
                if (this.config.ignoreTransformTableList.includes(record.getTable())) {
                    ignoredRecord = record;
                }
            }
            if (!isInMetadataDir && anyRecordInMeta) {
                this.logger.debug(`Updating incoming record ${anyRecordInMeta.getUpdateName()} in metadata directory as XML`);
                this.handleMetadataCopy(file, anyRecordInMeta.getOriginalFilePath());
            }
            else if (ignoredRecord) {
                this.logger.debug(`Incoming record ${ignoredRecord.getUpdateName()} is in "ignoreTransformTableList" configuration and moved to metadata directory as XML`);
                this.handleMetadataCopy(file);
            }
            else if (!isInMetadataDir && recordsArray.length === 0) {
                this.logger.info(`No records parsed from ${file.getName()}, moving to metadata directory`);
                this.handleMetadataCopy(file);
            }
            else {
                for (const record of records) {
                    // Clear creator to allow any plugin to handle the new record
                    incomingRecords.insert(record.setCreator(undefined, true));
                    handledPaths.add(path);
                }
            }
        }
        await this.getKeys().commit();
        this.logger.debug(`Finished parsing incoming records in ${Date.now() - incomingRecordsParseStartTime}ms`);
        // This is a separate loop from the one above to make sure all side effects (like
        // registration of keys) are finished before we calculate the MD5 hashes
        const beforeFileHashes = {};
        for (const file of this.getFiles()) {
            beforeFileHashes[file.getPath()] = (0, md5_1.default)(file.getContent()).toString();
        }
        const database = existingRecords.compare(incomingRecords);
        const context = this.getContext();
        const handledRecords = new sdk_build_core_1.Database();
        const shapeTransformStartTime = Date.now();
        for (const step of [
            // First, let plugins handle records they created and explicitly handle
            { mode: 'explicit', creatorOnly: true },
            // Then, let plugins handle records they created but don't explicitly handle
            { mode: 'catch-all', creatorOnly: true },
            // Then, let plugins handle records they didn't create but explicitly handle
            { mode: 'explicit', creatorOnly: false },
            // Finally, let any plugin handle any record
            { mode: 'catch-all', creatorOnly: false },
        ]) {
            for (const plugin of this.plugins.toArray()) {
                const result = await plugin.recordsToShapes({
                    ...step,
                    database,
                    context,
                    handledRecords,
                    changedOnly: true,
                });
                if (result.success) {
                    shapes.push(...result.value);
                }
            }
        }
        this.logger.debug(`Finished transforming records into shapes in ${Date.now() - shapeTransformStartTime}ms`);
        const shapeCommitStartTime = Date.now();
        // Commit all the shapes, handling undefined first to ensure broken references are cleaned up
        for (const shape of shapes.sort((a) => (a.isUndefined() ? -1 : 0))) {
            const source = shape.getOriginalSource();
            let target;
            if (sdk_build_core_1.ts.Node.isNode(source)) {
                target = source;
            }
            else {
                // Avoid creating empty files with undefined shapes or deleted records
                if (shape.isNoOp() || shape.isUndefined() || (shape.isRecord() && shape.isDeleted())) {
                    continue;
                }
                const name = sdk_build_core_1.path.basename(source.path).replace(RegExp(`${sdk_build_core_1.path.extname(source.path)}$`), '');
                context.compiler.getOrCreateSourceFile(sdk_build_core_1.path.resolve(this.getRootDir(), context.config.generatedDir, `${name}.now.ts`));
                const statement = this.addFile(this.resolvePath(context.config.generatedDir, `${name}.now.ts`), {
                    resolveDependencies: false,
                }).addStatement(shape.getCode());
                target = statement.isKind(sdk_build_core_1.ts.SyntaxKind.ExpressionStatement) ? statement.getExpression() : statement;
            }
            this.logger.debug(`Committing shape: ${shape.getDescription()}`);
            await context.commit(shape, target);
        }
        this.logger.debug(`Finished committing shapes in ${Date.now() - shapeCommitStartTime}ms`);
        const affectedFiles = [];
        for (const file of this.getFiles()) {
            if (!beforeFileHashes[file.getPath()]) {
                affectedFiles.push(file);
                continue;
            }
            const beforeHash = beforeFileHashes[file.getPath()];
            const afterHash = (0, md5_1.default)(file.getContent()).toString();
            if (beforeHash !== afterHash) {
                affectedFiles.push(file);
            }
        }
        for (const file of affectedFiles) {
            file.fix();
            if (format) {
                await file.format();
            }
            file.reload(false);
        }
        this.logger.debug(`Transform completed in ${Date.now() - transformStartTime}ms`);
        return {
            changedFiles: affectedFiles,
            handledPaths: [...handledPaths],
        };
    }
    registerExplicitId(table, key, guidOverride) {
        return this.keys.registerExplicitId(table, key, guidOverride);
    }
    registerCoalesceId(table, key, guidOverride) {
        return this.keys.registerCoalesceId(table, key, guidOverride);
    }
    async getOutput() {
        this.pluginUsageTracker.clearPluginToRecordUsage();
        const output = await this.getOutput0();
        const sysApp = output.find((f) => isSysAppXml(f.path, this.config.scopeId));
        if (sysApp) {
            const packageJsonPath = sdk_build_core_1.path.join(this.config.scope, this.package.name, this.package.version, 'package.json');
            if (updateSysAppWithPackageJsonPath(sysApp, packageJsonPath, this.package.version)) {
                this.logger.warn(`Fixed package and version in sys_app output file: ${this.relativePath(sysApp.path)}\n` +
                    `This is likely due to a static sys_app XML file in the metadata directory. It is recommended to remove this file and allow the build system to generate one.`);
            }
        }
        await this.telemetryClient.sendEvent(this.pluginUsageTracker.getRecordCountPerPlugin().map((data) => ({
            name: 'build.plugin',
            appInfo: { scopeId: this.config.scopeId },
            data,
        })));
        return output;
    }
    async getOutput0() {
        this.pluginUsageTracker.clearPluginToRecordUsage();
        const records = await this.getRecords();
        const nonMetadataDirRecords = new sdk_build_core_1.Database(records.query().filter((r) => !this.isInMetadataDir(r.getOriginalFilePath())));
        const files = Object.fromEntries((await (0, util_2.getOutput)(nonMetadataDirRecords, this.getContext())).map((f) => [f.path, f.content]));
        for (const file of this.getFiles().filter((f) => f.isInMetadataDir())) {
            const relativePath = sdk_build_core_1.path.relative(this.getMetadataDir(), file.getPath());
            files[this.resolvePath(this.config.appOutputDir, relativePath)] = file.getContent();
        }
        return Object.entries(files).map(([path, content]) => ({ path, content }));
    }
    async getRecords() {
        this.pluginUsageTracker.clearPluginToRecordUsage();
        // Collect all the defined records up front, BEFORE generating deletes
        const definedRecords = [];
        // Sort metadata dir records first so their sys IDs get registered, followed by server modules to ensure we compute their diagnostics first
        const projectFiles = (await this.getEntryPoints()).sort((f1, f2) => (f1.isInMetadataDir() ? 0 : f1.isInServerModulesDir() ? 1 : 2) -
            (f2.isInMetadataDir() ? 0 : f2.isInServerModulesDir() ? 1 : 2));
        for (const file of projectFiles) {
            // Reversing the array is a hack to preserve existing behavior for cases where plugins were implicitly dependent on ordering
            for (const record of (await file.getRecordsNoDedupe(false)).reverse()) {
                definedRecords.push(record);
            }
        }
        //FIXME: reiterate over files to recompute the typescript diagnostics now that we have processed all table entities
        const fluentFiles = projectFiles.filter((f) => sdk_build_core_1.path.basename(f.getPath()).endsWith(sdk_build_core_1.NOW_FILE_EXTENSION));
        for (const file of fluentFiles) {
            this.compiler.getDiagnosticsForFluentFile(file.getPath()).forEach((diagnostic) => {
                this.diagnostics.add(diagnostic);
            });
        }
        const warnings = this.diagnostics.getWarnings();
        warnings.forEach((w) => this.logger.warn(w.getFormattedText()));
        const errors = this.diagnostics.getErrors();
        if (errors.length > 0) {
            errors.forEach((e) => this.logger.error(e.getFormattedText()));
            throw new Error(`Found ${errors.length} diagnostic error(s) while building the project.`);
        }
        // Now it's safe to generate deletes since all keys should be registered at this point
        const records = this.generateRecordsFromDeletedKeys();
        const generatedDeletes = new WeakSet(records.query());
        // Deletes in the metadata dir can conflict with themselves, so we need to check for that scenario
        const isSelfConflicting = (record, conflict) => this.isInMetadataDir(record.getOriginalFilePath()) && record.isDeleted() && generatedDeletes.has(conflict);
        // Metadata dir records can conflict with other metadata dir records, but this information is not helpful to the user
        const isMetadataDirOnlyConflict = (record, conflict) => this.isInMetadataDir(record.getOriginalFilePath()) && this.isInMetadataDir(conflict.getOriginalFilePath());
        const isModuleConflict = (record, conflict) => record.getTable() === 'sys_module' && conflict.getTable() === 'sys_module';
        // Insert the defined records in reverse order so that metadata dir records come last and take precedence
        const conflicts = {};
        for (const record of definedRecords.reverse()) {
            const conflict = records.resolve(record.getId());
            if (conflict &&
                !isSelfConflicting(record, conflict) &&
                !isMetadataDirOnlyConflict(record, conflict) &&
                !isModuleConflict(record, conflict)) {
                ;
                (conflicts[conflict.getUpdateName()] ??= [conflict]).push(record);
            }
            records.insert(record);
        }
        for (const [updateName, conflictingRecords] of Object.entries(conflicts)) {
            this.logger.warn(`Record "${updateName}" is defined ${conflictingRecords.length} times in the project:\n    ${conflictingRecords
                .map((r, i) => {
                const path = this.relativePath(r.getOriginalFilePath());
                const source = r.getOriginalSource();
                const deleted = r.isDeleted() ? ' (delete)' : '';
                const line = sdk_build_core_1.ts.Node.isNode(source) ? `:${source.getStartLineNumber(false)}` : '';
                return `${i + 1}. ${path}${line}${deleted}`;
            })
                .join('\n    ')}`);
        }
        const conflictCount = Object.keys(conflicts).length;
        if (conflictCount > 0) {
            this.logger.warn(`Total of ${conflictCount} conflicts found. The last entry from each conflict will take precedence.`);
        }
        await this.getKeys().commit();
        return records;
    }
    generateRecordsFromDeletedKeys() {
        const database = new sdk_build_core_1.Database();
        const source = this.getKeys().getSourceFile();
        for (const { table, id, key: rawKey } of this.getKeys().getEffectiveDeletedKeys()) {
            if (table === 'sys_ui_view') {
                continue; // TODO: When the installer is fixed to prevent out-of-scope deletion, we can stop being so cautious here
            }
            const key = Object.fromEntries(Object.entries(rawKey ?? {}).map(([k, v]) => [
                k,
                typeof v === 'string'
                    ? v
                    : new sdk_build_core_1.RecordId({
                        source,
                        guid: v.id,
                        table: k,
                        keys: Object.fromEntries(Object.entries(v.key).map(([k, v]) => [k, typeof v === 'string' ? v : v.id])),
                    }),
            ]));
            database.insert(new sdk_build_core_1.Record({
                source,
                action: 'DELETE',
                installCategory: 'author_elective_update',
                properties: key,
                id: new sdk_build_core_1.RecordId({
                    source,
                    table,
                    guid: id,
                }),
            }));
        }
        return database;
    }
    async getDiagnostics() {
        this.pluginUsageTracker.clearPluginToRecordUsage();
        const diagnostics = new context_1.Diagnostics();
        const entryPoints = await this.getEntryPoints();
        entryPoints.sort((a, _b) => {
            return this.isInServerModulesDir(a.getPath()) ? -1 : 1;
        });
        for (const file of entryPoints) {
            if (file.isInMetadataDir()) {
                continue;
            }
            for (const diagnostic of await file.getDiagnostics()) {
                diagnostics.add(diagnostic);
            }
        }
        //FIXME: reiterate over files to recompute the typescript diagnostics now that we have processed all table entities
        const fluentFiles = entryPoints.filter((f) => sdk_build_core_1.path.basename(f.getPath()).endsWith(sdk_build_core_1.NOW_FILE_EXTENSION));
        for (const file of fluentFiles) {
            this.compiler.getDiagnosticsForFluentFile(file.getPath()).forEach((diagnostic) => {
                diagnostics.add(diagnostic);
            });
        }
        return diagnostics.getAll();
    }
    isInDir(dir, path) {
        const relativePath = sdk_build_core_1.path.relative(this.resolvePath(dir), this.resolvePath(path));
        return !relativePath.startsWith('..');
    }
    getRootDir() {
        return this.rootDir;
    }
    isInRootDir(path) {
        return this.isInDir(this.getRootDir(), path);
    }
    getMetadataDir() {
        return this.resolvePath(this.config.metadataDir);
    }
    isInMetadataDir(path) {
        return this.isInDir(this.getMetadataDir(), path);
    }
    isInServerModulesDir(path) {
        return this.isInDir(this.getServerModulesDir(), path);
    }
    getSnDirName(path) {
        const dirName = sdk_build_core_1.path.basename(sdk_build_core_1.path.dirname(path));
        const snDirNames = [
            'update',
            'author_elective_update',
            'dictionary',
            'scope',
            'demo',
            'unload',
            'unload.demo',
            'apply_once',
            'if',
        ];
        return snDirNames.includes(dirName) ? dirName : '';
    }
    getFluentDir() {
        return this.resolvePath(this.config.fluentDir);
    }
    getServerModulesDir() {
        return this.resolvePath(this.config.serverModulesDir);
    }
    isInFluentDir(path) {
        return this.isInDir(this.getFluentDir(), path);
    }
    resolvePath(...paths) {
        const path = sdk_build_core_1.path.join(...paths);
        return sdk_build_core_1.path.isAbsolute(path) ? sdk_build_core_1.path.normalize(path) : sdk_build_core_1.path.resolve(this.rootDir, path);
    }
    relativePath(...paths) {
        return sdk_build_core_1.path.relative(this.rootDir, this.resolvePath(...paths));
    }
    dispose() {
        this.compiler.getLanguageService().compilerObject.dispose();
    }
    async fix() {
        return Promise.all(this.getFiles().map((file) => file.fix()));
    }
    async format() {
        const formatter = new sdk_build_core_1.Formatter(this.fileSystem);
        return Promise.all(this.getFiles().map((file) => file.format(formatter)));
    }
    save() {
        this.getFiles().forEach((file) => file.save());
        this.filesForDeletion.forEach((path) => this.fileSystem.rmSync(path, { force: true }));
    }
    async saveOutput() {
        const output = await this.getOutput();
        output.forEach((file) => (0, util_1.writeFileWithParentDirs)(this.fileSystem, file));
        return output;
    }
    deleteFile(path) {
        this.removeFile(path);
        this.filesForDeletion.add(path);
    }
    handleMetadataCopy(file, metadataDirRecordPath) {
        let destinationPath;
        if (metadataDirRecordPath && file.getName() === sdk_build_core_1.path.basename(metadataDirRecordPath)) {
            // Update an existing record in metadata folder
            destinationPath = metadataDirRecordPath;
        }
        else {
            // Preserve directory from incoming metadata record if there is one
            destinationPath = sdk_build_core_1.path.join(this.getMetadataDir(), this.getSnDirName(file.getPath()), sdk_build_core_1.path.basename(file.getPath()));
        }
        return this.addFile({
            content: file.getContent(),
            path: destinationPath,
        });
    }
}
exports.Project = Project;
function updateSysAppWithPackageJsonPath(sysAppFile, packageJsonPath, sysAppVersion) {
    const parser = new fast_xml_parser_1.XMLParser({
        ignoreAttributes: false,
        ignoreDeclaration: false,
    });
    const parsedSysAppXml = parser.parse(sysAppFile.content);
    const appElement = parsedSysAppXml['record_update']['sys_app'] || parsedSysAppXml['record_update']['sys_store_app'];
    if (appElement.version && appElement.version === sysAppVersion && appElement.package_json === packageJsonPath) {
        return false;
    }
    appElement.package_json = packageJsonPath;
    if (sysAppVersion) {
        appElement.version = sysAppVersion;
    }
    const builder = new fast_xml_parser_1.XMLBuilder({
        format: true,
        indentBy: '    ',
        ignoreAttributes: false,
        suppressEmptyNode: true,
    });
    //fxp adds new line after xml declaration while instance doesn't
    sysAppFile.content = builder.build(parsedSysAppXml).replace(/(<\?xml[^>]*\?>)\s*/, '$1');
    return true;
}
function overwriteObject(target, source) {
    for (const key in target) {
        delete target[key];
    }
    Object.assign(target, source);
}
//# sourceMappingURL=project.js.map