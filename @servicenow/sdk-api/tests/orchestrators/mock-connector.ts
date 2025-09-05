import type { IConnector } from '../../src'

export class MockConnector implements IConnector {
    constructor(implementation: Partial<IConnector>) {
        Object.assign(this, implementation)
    }

    unload(_table: string, _query: string): Promise<{ status: number; value: string }> {
        throw new Error('MockConnector: unload not implemented.')
    }

    getScopeInfo(_scope: string): Promise<undefined | { appId: string; sysClassName: string; active: boolean }> {
        throw new Error('MockConnector: getScopeInfo not implemented.')
    }

    download(
        _scope: string,
        _options?: { method: 'complete' } | { method: 'incremental'; lastPull?: string }
    ): Promise<Response> {
        throw new Error('MockConnector: download not implemented.')
    }

    uploadScopedAppPackage(
        _file: Blob,
        _options: {
            timeoutMs?: number | undefined
            loadDemoData?: boolean
            isStoreApp?: boolean
            registerScope?: boolean
        }
    ): Promise<void> {
        throw new Error('MockConnector: uploadScopedAppPackage not implemented.')
    }
    uninstallApplication(_scopeId: string, _isStoreApp: boolean): Promise<Response> {
        throw new Error('MockConnector: uninstallApplication not implemented.')
    }
    appUpgradeStatus(_scope: string): Promise<{ finished: boolean }> {
        throw new Error('MockConnector: appUpgradeStatus not implemented.')
    }
    getInstanceBuildName(): Promise<string | undefined> {
        throw new Error('MockConnector: getInstanceBuildName not implemented.')
    }
    appCreatorVendorPrefix(): Promise<string> {
        throw new Error('MockConnector: appCreatorVendorPrefix not implemented.')
    }
    downloadUpdateSet(_updateSetId: string, _scopeId: string): Promise<Response> {
        throw new Error('MockConnector: downloadUpdateSet not implemented.')
    }
    syntaxEditorCompletionDefinitions(): Promise<string> {
        throw new Error('MockConnector: syntaxEditorCompletionDefinitions not implemented.')
    }
    syntaxEditorCacheScriptIncludes(): Promise<Record<string, string>> {
        throw new Error('MockConnector: syntaxEditorCacheScriptIncludes not implemented.')
    }
    syntaxEditorDefinitionsScriptIncludes(_scriptIncludeIds: string[]): Promise<Record<string, string>> {
        throw new Error('MockConnector: syntaxEditorDefinitionsScriptIncludes not implemented.')
    }
    setCurrentApplication(_scopeId: string): Promise<void> {
        throw new Error('MockConnector: setCurrentApplication not implemented.')
    }
    getProgress(_progressId: string): Promise<{ status: string; percent_complete: number; status_message: string }> {
        throw new Error('MockConnector: getProgress not implemented.')
    }
    getUpdateMutex(): Promise<boolean> {
        throw new Error('MockConnector: getUpdateMutex not implemented.')
    }
}
