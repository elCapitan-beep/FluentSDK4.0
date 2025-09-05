import {
    type Diagnostic,
    type File,
    FileSystem,
    GUID,
    path,
    unzipAppPackage,
    zipDirectory,
} from '@servicenow/sdk-build-core'
import { REPACK_OUTPUT_DIR } from '@servicenow/sdk-build-plugins'
import Handlebars from 'handlebars'
import snakeCase from 'lodash/snakeCase'
import * as os from 'os'
import type { IConnector } from './connector'
import { ApplicationDependencies } from './orchestrator/application-dependencies'
import { Uninstaller } from './orchestrator/uninstaller'
import type { Project, TransformResult } from './project'
import { ProjectFactory, renderTemplates, type TemplateFile, templates, type Templates } from './project-factory'
import {
    createDirIfNotExists,
    hasModuleLoader,
    isWebWorker,
    projectHasScript,
    runScriptInProject,
    type TransformOptions,
    writeFileStream,
} from './util'

/**
 * The Orchestrator class is responsible for managing and coordinating the lifecycle of
 * a project, including the build, packaging, and installation processes.
 */
export class Orchestrator {
    constructor(
        private readonly project: Project,
        private readonly connector?: IConnector
    ) {}

    private getConnector() {
        if (!this.connector) {
            throw new Error('connector is not defined')
        }

        return this.connector
    }

    /**
     * Build the project, generate the output files, and save the keys registry.
     *
     * @param frozenKeys If true, an error will be thrown if any changes to the keys registry are detected.
     * @returns The output files.
     */
    public async build(options: { frozenKeys?: boolean } = {}): Promise<BuildResult> {
        const { frozenKeys = false } = options

        this.clean()

        const rootDir = this.project.getRootDir()
        const logger = this.project.getLogger()
        const config = this.project.getConfig()
        const fs = this.project.getFileSystem()

        const hasPrebuildScript = projectHasScript(this.project, 'prebuild')
        const supportsTaskScripts = !isWebWorker || hasModuleLoader()
        if (supportsTaskScripts && hasPrebuildScript) {
            await runScriptInProject({
                scriptName: 'prebuild',
                project: this.project,
                throwIfNotFound: false,
            })
        } else if (config.clientDir) {
            if (hasPrebuildScript) {
                logger.debug('Custom scripts are not supported, so using the default UI build')
            }
            //This needs to be imported dynamically to avoid sass bundling issues
            const { defaultUiBuild } = await import('./util/default-ui-build.js')
            await defaultUiBuild({ project: this.project })
        }
        if (FileSystem.existsSync(fs, path.join(rootDir, config.staticContentDir))) {
            for (const file of this.project.reloadDirectory(config.staticContentDir)) {
                // static content files are output from the prebuild process
                // and should be treated as read-only by the project
                file.setReadOnly(true)
            }
        }

        const keysFile = this.project.getKeys().getSourceFile()
        const keysContentBefore = keysFile.getFullText()

        let files: File[]
        try {
            files = await this.project.saveOutput()
        } catch (e) {
            logger.error(e)
            return {
                success: false,
                diagnostics: [],
            }
        }

        this.project
            .getPlugins()
            .toArray()
            .forEach((plugin) => {
                plugin.flushCache()
            })

        if (frozenKeys) {
            const keysContentAfter = keysFile.getFullText()

            // In CI Mode, we want to ensure that the keys file is up-to-date.
            // Keys.ts file is reconstructed during build process even if there are no changes
            // to the keys file, that's why we need to compare the content of the keys file
            if (keysContentBefore !== keysContentAfter) {
                throw new Error('Keys file is out-of-date. To update it, run the build again without frozen keys.')
            }
        }

        await this.project.getKeys().getSourceFile().save() // Saves the keys file

        if (supportsTaskScripts) {
            await runScriptInProject({
                scriptName: 'postbuild',
                project: this.project,
                throwIfNotFound: false,
            })
        } else if (projectHasScript(this.project, 'postbuild')) {
            logger.warn('Custom scripts are not supported, skipping postbuild script')
        }

        return {
            success: true,
            files,
            packOutput: this.project.resolvePath(this.project.getConfig().packOutputDir), // TODO: Remove after 4.0
            diagnostics: [],
        }
    }

    /**
     * Cleans the build appOutDir and packOutputDir of the project.
     */
    public clean(): void {
        const { appOutputDir, packOutputDir, staticContentDir } = this.project.getConfig()
        const workingDir = this.project.getRootDir()
        const fs = this.project.getFileSystem()

        /**
         * Clean REPACK_OUTPUT_DIR at the beginning of the build so,
         * - DEF0676063 - we don't package stale data from older builds
         * - DEF0702536 - we don't clean up the build files between subsequent `toRecord` calls inside server-module plugin
         */
        fs.rmSync(path.join(workingDir, REPACK_OUTPUT_DIR), { recursive: true, force: true })
        fs.rmSync(path.join(workingDir, appOutputDir), { recursive: true, force: true })
        fs.rmSync(path.join(workingDir, packOutputDir), { recursive: true, force: true })
        fs.rmSync(path.join(workingDir, staticContentDir), { recursive: true, force: true })
    }

    /**
     * Generate a ZIP archive containing the project's output which can be installed with `install` method
     * @param packagePath The path where the ZIP archive will be saved. Defaults to `packOutputDir/{package name_version}.zip`.
     * @returns The path to the generated ZIP archive.
     */
    public async pack(
        packagePath: string = this.project.resolvePath(
            this.project.getConfig().packOutputDir,
            `${snakeCase(`${this.project.getPackage().name}_${this.project.getPackage().version}`)}.zip`
        )
    ): Promise<string> {
        const { appOutputDir } = this.project.getConfig()
        const workingDir = this.project.getRootDir()

        const logger = this.project.getLogger()
        logger.debug(`packing directory ${appOutputDir} to ${packagePath}`)

        const fs = this.project.getFileSystem()
        if (FileSystem.existsSync(fs, packagePath)) {
            fs.rmSync(packagePath, { recursive: true, force: true })
        }

        fs.mkdirSync(path.dirname(packagePath), { recursive: true })

        await zipDirectory(fs, path.join(workingDir, appOutputDir), packagePath)
        return packagePath
    }

    /**
     * Unpacks a ZIP archive containing ServiceNow application files
     *
     * @param zipPath The path to the ZIP archive.
     * @param targetPath The path where the files will be extracted.
     * @returns The list of files extracted from the ZIP archive.
     */
    public unpack(zipPath: string, targetPath: string): Promise<{ files: string[] }> {
        const fs = this.project.getFileSystem()
        const logger = this.project.getLogger()
        logger.debug(`unpacking directory ${zipPath} to ${targetPath}`)
        return unzipAppPackage(fs, zipPath, targetPath)
    }

    /**
     * Transforms the project's metadata files.
     *
     * @param options Options for the transform process
     * @returns The transformed files
     */
    public async transform(options?: TransformPaths | DownloadOptions | TransformOptions): Promise<TransformResult> {
        let files: string[]
        let tempMetaFiles: string | undefined

        const fileSystem = this.project.getFileSystem()

        if (options && 'paths' in options) {
            files = Array.isArray(options.paths) ? options.paths : [options.paths]
        } else {
            const metadataPack = options && 'method' in options ? await this.download(options) : await this.download()

            //Generate a unique temporary path for unpacking to avoid collisions
            tempMetaFiles = path.join(os.tmpdir(), '.now/metadata', GUID())

            const metadataFiles = await this.unpack(metadataPack, tempMetaFiles)

            fileSystem.rmSync(metadataPack, { recursive: true, force: true })

            files = metadataFiles.files
        }

        const transformResult = await this.project.transform(files, options)

        if (tempMetaFiles) {
            fileSystem.rmSync(tempMetaFiles, { recursive: true, force: true })
        } else {
            for (const path of transformResult.handledPaths) {
                // Delete xml sources only if transforming from path in metadata dir
                if (this.project.isInMetadataDir(path)) {
                    this.project.removeFile(path)
                    fileSystem.rmSync(path, { recursive: true, force: true })
                }
            }
        }

        this.project.save()
        return transformResult
    }

    /**
     * Install the project on the connected ServiceNow instance.
     *
     * @param clean If true, the app will be removed from the instance before being installed again.
     * @param packageZipPath The path to the package zip file to install. If not provided, the project will be packed first.
     */
    public async install(options?: {
        clean?: boolean
        packageZipPath?: string
        installAsStoreApp?: boolean
    }): Promise<void> {
        const { scope, scopeId } = this.project.getConfig()

        const connector = this.getConnector()
        const scopeInfo = await connector.getScopeInfo(scope)
        const isStoreApp = scopeInfo?.sysClassName === 'sys_store_app'
        const logger = this.project.getLogger()

        if (scopeInfo && !options?.clean && Boolean(options?.installAsStoreApp) !== isStoreApp) {
            throw new Error(
                `Attempting to install ${options?.installAsStoreApp ? 'a store app' : 'an app'} record but there is already a ${isStoreApp ? 'sys_store_app' : 'sys_app'} record for this scope present on the instance. Install with flag '--reinstall' (-r) to delete existing app and reinstall`
            )
        }

        // if the app is not installed, we can skip the uninstall step
        if (scopeInfo && options?.clean) {
            logger.info(`Uninstalling application ${scopeInfo?.appId ?? ''} for clean installation...`)
            logger.warn(
                `This operation may cause unintended removal of metadata created by other developers on your instance. When reinstalling, any application metadata on your instance that isn't present in the local application installation package generated by $now-sdk build will be removed during the uninstall process. If there is metadata that's out of sync with your local application, use $now-sdk transform to synchronize your local metadata with the metadata on your instance.`
            )
            await new Uninstaller(connector, logger).process(scopeId, isStoreApp)
        }

        let packageZipPath = options?.packageZipPath
        if (!packageZipPath) {
            packageZipPath = await this.pack()
        }

        const fs = this.project.getFileSystem()

        const file = new Blob([fs.readFileSync(packageZipPath)])

        logger.debug(`installing package ${packageZipPath}`)

        await connector.uploadScopedAppPackage(file, {
            loadDemoData: true,
            isStoreApp: isStoreApp || !!options?.installAsStoreApp,
            registerScope: false, // FIXME: Does not work on earlier glide builds
        })
    }

    /**
     * Returns the last status of the app upgrade.
     */
    public installStatus(): Promise<{ finished: boolean }> {
        const { scope } = this.project.getConfig()

        const connector = this.getConnector()

        return connector.appUpgradeStatus(scope)
    }

    /**
     * Download the app contents from the connected ServiceNow instance.
     *
     * @param options Options for the download process, defaults to `{ method: 'complete' }`
     * @param downloadPath The path where the downloaded files will be saved. Defaults to `os.tmpdir()/servicenow/download/GUID()`.
     * @returns The path to the downloaded zip file.
     */
    public async download(
        options: DownloadOptions = { method: 'complete' },
        downloadPath: string = path.join(os.tmpdir(), 'servicenow/download', GUID())
    ): Promise<string> {
        const connector = this.getConnector()

        const { scope, scopeId } = this.project.getConfig()

        let result: Response

        const logger = this.project.getLogger()

        if (options.method === 'update-set') {
            logger.debug(`downloading update set ${options.updateSetId}`)
            result = await connector.downloadUpdateSet(options.updateSetId, scopeId)
        } else {
            logger.debug(`downloading package for ${scope} ${options.method}`)
            result = await connector.download(scope, options)
        }

        if (!result.ok || !result.body) {
            const body = await result.json()
            if (body && typeof body.result === 'string') {
                throw new Error(body.result)
            }
            throw new Error(`Failed to download package for ${scope}`)
        }

        const fs = this.project.getFileSystem()

        const writePath = path.join(downloadPath, `${scope}-${options.method}.zip`)

        createDirIfNotExists(downloadPath, fs)

        await writeFileStream(fs, writePath, result.body)

        return writePath
    }

    /**
     * Creates development type definitions for the project from a SN instance
     */
    public async types(): Promise<void> {
        const logger = this.project.getLogger()
        logger.info('Processing dependencies...')

        const appDependencies = new ApplicationDependencies(this.project, this.getConnector())

        await appDependencies.addToProject()
    }

    public async run(options: { script: string }): Promise<void> {
        const scriptName = options.script
        await runScriptInProject({
            scriptName,
            project: this.project,
            throwIfNotFound: true,
        })
    }

    /**
     * Applies a template to the project.
     * @param id The ID of the template to apply.
     * @returns The temlate files that were applied to the project
     */
    public async applyTemplate(id: keyof Templates): Promise<TemplateFile[]> {
        const config = this.project.getConfig()
        const template = templates[id]
        if (!template) {
            throw new Error(`Template ${id} not found`)
        }
        const projectFactory = new ProjectFactory(this.project.getFileSystem())

        const renderedTemplates = renderTemplates(
            template.files,
            config,
            projectFactory.getOriginalFiles(this.project.getRootDir())
        )
        for (const { path, content } of renderedTemplates) {
            const existing = this.project.getFileIfExists(path)
            if (existing) {
                const templateFile = template.files.find((f) => f.path === path)

                if (templateFile) {
                    //Check if the template can be merged and throw if not
                    const params = Handlebars.parseWithoutProcessing(templateFile.content)
                    if (!params.body.some((b) => (b as hbs.AST.BlockStatement).path?.original === 'mergeJsonFiles')) {
                        throw new Error(`Collision detected with template file that is not mergable: ${path}`)
                    }
                }
                existing.setContent(content)
            } else {
                this.project.addFile({ path, content })
            }
        }
        this.project.save()
        return renderedTemplates
    }

    /**
     * @deprecated Diagnostics are logged automatically
     */
    public logDiagnostics(_diagnostics: Diagnostic[], _options: { colors?: boolean } = { colors: true }): void {}
}

export type DownloadCompleteOptions = {
    method: 'complete'
}

export type DownloadIncrementalOptions = {
    method: 'incremental'
    lastPull?: string
}

export type DownloadUpdateSetOptions = {
    method: 'update-set'
    updateSetId: string
}

export type TransformPaths = TransformOptions & {
    paths: string[] | string
}

export type DownloadOptions = TransformOptions &
    (DownloadCompleteOptions | DownloadIncrementalOptions | DownloadUpdateSetOptions)

export type BuildResult = BuildResultSuccess | BuildResultError

export type BuildResultSuccess = {
    success: true
    files: File[]
    packOutput: string

    /**
     * @deprecated
     */
    diagnostics: Diagnostic[]
}

export type BuildResultError = {
    success: false

    /**
     * @deprecated
     */
    diagnostics: Diagnostic[]
}
