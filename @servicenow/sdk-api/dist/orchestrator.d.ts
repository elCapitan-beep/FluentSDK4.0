import { type Diagnostic, type File } from '@servicenow/sdk-build-core';
import type { IConnector } from './connector';
import type { Project, TransformResult } from './project';
import { type TemplateFile, type Templates } from './project-factory';
import { type TransformOptions } from './util';
/**
 * The Orchestrator class is responsible for managing and coordinating the lifecycle of
 * a project, including the build, packaging, and installation processes.
 */
export declare class Orchestrator {
    private readonly project;
    private readonly connector?;
    constructor(project: Project, connector?: IConnector | undefined);
    private getConnector;
    /**
     * Build the project, generate the output files, and save the keys registry.
     *
     * @param frozenKeys If true, an error will be thrown if any changes to the keys registry are detected.
     * @returns The output files.
     */
    build(options?: {
        frozenKeys?: boolean;
    }): Promise<BuildResult>;
    /**
     * Cleans the build appOutDir and packOutputDir of the project.
     */
    clean(): void;
    /**
     * Generate a ZIP archive containing the project's output which can be installed with `install` method
     * @param packagePath The path where the ZIP archive will be saved. Defaults to `packOutputDir/{package name_version}.zip`.
     * @returns The path to the generated ZIP archive.
     */
    pack(packagePath?: string): Promise<string>;
    /**
     * Unpacks a ZIP archive containing ServiceNow application files
     *
     * @param zipPath The path to the ZIP archive.
     * @param targetPath The path where the files will be extracted.
     * @returns The list of files extracted from the ZIP archive.
     */
    unpack(zipPath: string, targetPath: string): Promise<{
        files: string[];
    }>;
    /**
     * Transforms the project's metadata files.
     *
     * @param options Options for the transform process
     * @returns The transformed files
     */
    transform(options?: TransformPaths | DownloadOptions | TransformOptions): Promise<TransformResult>;
    /**
     * Install the project on the connected ServiceNow instance.
     *
     * @param clean If true, the app will be removed from the instance before being installed again.
     * @param packageZipPath The path to the package zip file to install. If not provided, the project will be packed first.
     */
    install(options?: {
        clean?: boolean;
        packageZipPath?: string;
        installAsStoreApp?: boolean;
    }): Promise<void>;
    /**
     * Returns the last status of the app upgrade.
     */
    installStatus(): Promise<{
        finished: boolean;
    }>;
    /**
     * Download the app contents from the connected ServiceNow instance.
     *
     * @param options Options for the download process, defaults to `{ method: 'complete' }`
     * @param downloadPath The path where the downloaded files will be saved. Defaults to `os.tmpdir()/servicenow/download/GUID()`.
     * @returns The path to the downloaded zip file.
     */
    download(options?: DownloadOptions, downloadPath?: string): Promise<string>;
    /**
     * Creates development type definitions for the project from a SN instance
     */
    types(): Promise<void>;
    run(options: {
        script: string;
    }): Promise<void>;
    /**
     * Applies a template to the project.
     * @param id The ID of the template to apply.
     * @returns The temlate files that were applied to the project
     */
    applyTemplate(id: keyof Templates): Promise<TemplateFile[]>;
    /**
     * @deprecated Diagnostics are logged automatically
     */
    logDiagnostics(_diagnostics: Diagnostic[], _options?: {
        colors?: boolean;
    }): void;
}
export type DownloadCompleteOptions = {
    method: 'complete';
};
export type DownloadIncrementalOptions = {
    method: 'incremental';
    lastPull?: string;
};
export type DownloadUpdateSetOptions = {
    method: 'update-set';
    updateSetId: string;
};
export type TransformPaths = TransformOptions & {
    paths: string[] | string;
};
export type DownloadOptions = TransformOptions & (DownloadCompleteOptions | DownloadIncrementalOptions | DownloadUpdateSetOptions);
export type BuildResult = BuildResultSuccess | BuildResultError;
export type BuildResultSuccess = {
    success: true;
    files: File[];
    packOutput: string;
    /**
     * @deprecated
     */
    diagnostics: Diagnostic[];
};
export type BuildResultError = {
    success: false;
    /**
     * @deprecated
     */
    diagnostics: Diagnostic[];
};
