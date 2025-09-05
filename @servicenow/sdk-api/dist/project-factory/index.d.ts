import { FileSystem, type NowConfig } from '@servicenow/sdk-build-core';
import type { IConnector } from '../connector';
import { Project } from '../project';
import { templates, type Templates, type TemplateFile, type TemplateInfo, type TemplateLeaf } from './templates';
export declare class ProjectFactory {
    private readonly fs;
    constructor(fs: FileSystem);
    getProjectTemplates(): (TemplateInfo & {
        id: keyof Templates;
    })[];
    getOriginalFiles(workingDir: string): Record<string, string>;
    createProjectFromApp(workingDir: string, scopeId: string, connector: IConnector, options: Partial<Pick<InitOptions, 'sdkVersion' | 'packageName'>>): Promise<Project>;
    createProjectFromDirectory(workingDir: string, metadataDir: string, options: Partial<Pick<InitOptions, 'sdkVersion' | 'packageName'>>): Project;
    private findPackageJsonModule;
    createProject(workingDir: string, options: InitOptions): Project;
    private findSysAppXmlInformation;
    private getSysAppXML;
    private writeTemplates;
    static createNpmPackageName(appName: string): string;
}
export type InitOptions = Pick<NowConfig, 'name' | 'scope'> & {
    scopeId?: string;
    packageName: string;
    description: string;
    sdkVersion?: string;
    projectVersion?: string;
    templateId?: keyof Templates;
};
export declare const ProjectInitValidation: {
    validateInitOptions(options: InitOptions): string[];
    validateAppName(name: string | undefined): string | void;
    validateScopeName(name: string | undefined, requiredPrefix?: string | undefined): string | void;
    validateNpmPackageName(name: string | undefined): string | void;
};
export declare const renderTemplates: (templates: TemplateFile[], data: Record<string, unknown>, originalFiles: Record<string, string>) => TemplateFile[];
export { templates };
export type { Templates, TemplateFile, TemplateInfo, TemplateLeaf };
