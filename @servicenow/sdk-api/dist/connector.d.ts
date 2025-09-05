import type { Credential } from './credentials';
export interface IConnector {
    setCurrentApplication(scopeId: string): Promise<void>;
    download(scope: string, options?: {
        method: 'complete';
    } | {
        method: 'incremental';
        lastPull?: string;
    }): Promise<Response>;
    uploadScopedAppPackage(file: Blob, options: {
        timeoutMs?: number | undefined;
        loadDemoData?: boolean;
        isStoreApp?: boolean;
        registerScope?: boolean;
    }): Promise<void>;
    uninstallApplication(scopeId: string, isStoreApp: boolean): Promise<Response>;
    appUpgradeStatus(scope: string): Promise<{
        finished: boolean;
    }>;
    getProgress(progressId: string): Promise<{
        status: string;
        percent_complete: number;
        status_message: string;
    }>;
    getUpdateMutex(): Promise<boolean>;
    getInstanceBuildName(): Promise<string | undefined>;
    appCreatorVendorPrefix(): Promise<string>;
    getScopeInfo(scope: string): Promise<undefined | {
        appId: string;
        sysClassName: string;
        active: boolean;
    }>;
    downloadUpdateSet(updateSetId: string, scopeId: string): Promise<Response>;
    syntaxEditorCacheScriptIncludes(): Promise<Record<string, string>>;
    syntaxEditorCompletionDefinitions(): Promise<string>;
    syntaxEditorDefinitionsScriptIncludes(scriptIncludeIds: string[]): Promise<Record<string, string>>;
    unload(table: string, query: string): Promise<{
        status: number;
        value: string;
    }>;
}
/**
 * This class handles http communication with the ServiceNow instance
 */
export declare class Connector implements IConnector {
    /**
     * The credential for authentication with the instance
     */
    private readonly credential;
    constructor(
    /**
     * The credential for authentication with the instance
     */
    credential: Credential);
    unload(table: string, query: string): Promise<{
        status: number;
        value: string;
    }>;
    getScopeInfo(scope: string): Promise<undefined | {
        appId: string;
        sysClassName: string;
        active: boolean;
    }>;
    uploadScopedAppPackage(file: Blob, options: {
        timeoutMs?: number | undefined;
        loadDemoData?: boolean;
        isStoreApp?: boolean;
        registerScope?: boolean;
    }): Promise<void>;
    setCurrentApplication(scopeId: string): Promise<void>;
    uninstallApplication(scopeId: string, isStoreApp: boolean): Promise<Response>;
    appUpgradeStatus(scope: string): Promise<{
        finished: boolean;
    }>;
    getProgress(progressId: string): Promise<{
        status: string;
        percent_complete: number;
        status_message: string;
    }>;
    getUpdateMutex(): Promise<boolean>;
    download(scope: string, options?: {
        method: 'complete';
    } | {
        method: 'incremental';
        lastPull?: string;
    }): Promise<Response>;
    downloadUpdateSet(updateSetId: string, scopeId: string): Promise<Response>;
    getInstanceBuildName(): Promise<string | undefined>;
    appCreatorVendorPrefix(): Promise<string>;
    /**Produces the typescript definition for glide server scriptables */
    syntaxEditorCompletionDefinitions(): Promise<string>;
    /**
     * Mapping between script include identifiers and their sys_id
     * @returns Mapping of script to scripd sys_id (Example: { 'global.JSUtil': '1e2e4e24c1af42bea7f0c0f9fa40fbeb' })
     */
    syntaxEditorCacheScriptIncludes(): Promise<Record<string, string>>;
    /**Produces the definitions for script includes */
    syntaxEditorDefinitionsScriptIncludes(scriptIncludeIds: string[]): Promise<Record<string, string>>;
    private appsAjaxProcessor;
    /**
     * Fetch a resource from the ServiceNow instance
     * @param path Subpath to fetch from the instance (ex: /api/now/table/incident)
     * @param init Request options to pass to fetch (Default: { method: 'GET', headers: { 'Content-Type': 'application/json' } })
     * @returns The response from the fetch request or an error if the request failed
     */
    private fetch;
    private getCredentialHeaders;
    private fetchApiNowTable;
}
