import type { Credential } from './credentials'

export interface IConnector {
    setCurrentApplication(scopeId: string): Promise<void>
    download(
        scope: string,
        options?: { method: 'complete' } | { method: 'incremental'; lastPull?: string }
    ): Promise<Response>
    uploadScopedAppPackage(
        file: Blob,
        options: {
            timeoutMs?: number | undefined
            loadDemoData?: boolean
            isStoreApp?: boolean
            registerScope?: boolean
        }
    ): Promise<void>
    uninstallApplication(scopeId: string, isStoreApp: boolean): Promise<Response>
    appUpgradeStatus(scope: string): Promise<{ finished: boolean }>
    getProgress(progressId: string): Promise<{ status: string; percent_complete: number; status_message: string }>
    getUpdateMutex(): Promise<boolean>
    getInstanceBuildName(): Promise<string | undefined>
    appCreatorVendorPrefix(): Promise<string>
    getScopeInfo(scope: string): Promise<undefined | { appId: string; sysClassName: string; active: boolean }>
    downloadUpdateSet(updateSetId: string, scopeId: string): Promise<Response>
    syntaxEditorCacheScriptIncludes(): Promise<Record<string, string>>
    syntaxEditorCompletionDefinitions(): Promise<string>
    syntaxEditorDefinitionsScriptIncludes(scriptIncludeIds: string[]): Promise<Record<string, string>>
    unload(table: string, query: string): Promise<{ status: number; value: string }>
}

/**
 * This class handles http communication with the ServiceNow instance
 */
export class Connector implements IConnector {
    constructor(
        /**
         * The credential for authentication with the instance
         */
        private readonly credential: Credential
    ) {}

    public async unload(table: string, query: string): Promise<{ status: number; value: string }> {
        const response = await this.fetch(
            `${table}.do`,
            {
                method: 'GET',
            },
            new URLSearchParams({
                UNL: '',
                sysparm_query: query,
            })
        )

        if (!response.ok) {
            throw new Error(`Failed to fetch records for table ${table}: ${response.statusText}`)
        }

        const value = await response.text()

        return {
            status: response.status,
            value,
        }
    }

    public async getScopeInfo(
        scope: string
    ): Promise<undefined | { appId: string; sysClassName: string; active: boolean }> {
        const scopeInfoResult = await this.fetchApiNowTable<
            {
                sys_id: string
                sys_class_name: string
                active: string
            }[]
        >('sys_scope', {
            sysparm_query: `scope=${scope}`,
            sysparm_fields: 'sys_id,sys_class_name,active',
            sysparm_limit: '2',
        })

        if (!scopeInfoResult || scopeInfoResult.length === 0) {
            return undefined
        }

        if (scopeInfoResult.length > 1) {
            throw new Error(
                `Multiple scopes detected with the scope name ${scope}! Please resolve the multiple application installations and try again.`
            )
        }

        const scopeInfo = scopeInfoResult[0]!

        return {
            appId: scopeInfo.sys_id,
            sysClassName: scopeInfo.sys_class_name,
            active: Boolean(scopeInfo.active),
        }
    }

    public async uploadScopedAppPackage(
        file: Blob,
        options: {
            timeoutMs?: number | undefined
            loadDemoData?: boolean
            isStoreApp?: boolean
            registerScope?: boolean
        }
    ): Promise<void> {
        const form = new FormData()
        form.append('upload_type', 'file')
        form.append('load_demo', options.loadDemoData !== undefined ? options.loadDemoData.toString() : String(true))
        form.append('sysparm_ck', sysParmCk(this.credential))
        form.append('attachFile', file)

        const timeoutSignal = AbortSignal.timeout(options.timeoutMs ?? 300000)

        const params = new URLSearchParams()
        if (!options.isStoreApp) {
            params.set('sysparm_request_type', 'custom_app')
        }

        if (options.registerScope) {
            params.set('sysparm_register_scope', 'true')
        }

        try {
            await this.fetch(
                'sn_appclient_upload_processor.do',
                {
                    method: 'POST',
                    body: form,
                    signal: timeoutSignal,
                },
                params
            )
        } catch (e) {
            if (timeoutSignal.aborted && timeoutSignal.reason.name === 'TimeoutError') {
                throw new Error(`The deployment request timed out waiting for a response.`)
            }
            throw e
        }
    }

    public async setCurrentApplication(scopeId: string): Promise<void> {
        const response = await this.appsAjaxProcessor({
            sysparm_function: 'changeApplication',
            sysparm_value: scopeId,
        })

        if (!response.ok) {
            throw new Error(`Failed to set current application: ${response.statusText}`)
        }
    }

    public async uninstallApplication(scopeId: string, isStoreApp: boolean): Promise<Response> {
        return this.appsAjaxProcessor({
            sysparm_function: isStoreApp ? 'uninstallApplication' : 'deleteApplication',
            sysparm_sys_id: scopeId,
            sysparm_fluent_app: 'true',
            sysparm_delete_all: 'true',
        })
    }

    public async appUpgradeStatus(scope: string): Promise<{ finished: boolean }> {
        const upgradeHistory = await this.fetchApiNowTable<{ upgrade_finished: boolean }>('sys_upgrade_history', {
            sysparm_query: `to_version=${scope}^ORDERBYDESCupgrade_started`,
            sysparm_fields: 'upgrade_finished',
            sysparm_limit: '1',
        })

        return {
            finished: !upgradeHistory?.upgrade_finished,
        }
    }

    public async getProgress(
        progressId: string
    ): Promise<{ status: string; percent_complete: number; status_message: string }> {
        const response = await this.fetch(`/api/sn_cicd/progress/${progressId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        })
        if (!response.ok) {
            throw new Error(`Failed to fetch progress status: ${response.statusText}`)
        }
        const body = (await response.json()) as {
            result: { status: string; percent_complete: number; status_message: string }
        }
        return body.result
    }

    public async getUpdateMutex(): Promise<boolean> {
        const r = await this.fetchApiNowTable<{ sys_id: string }[]>('sys_mutex', {
            sysparm_fields: 'sys_id',
            sysparm_query: 'name=Update-Mutex^acquiredISNOTEMPTY',
        })

        if (!r || (r && r.length < 1)) {
            return true
        }
        return false
    }

    public download(
        scope: string,
        options?: { method: 'complete' } | { method: 'incremental'; lastPull?: string }
    ): Promise<Response> {
        const params = new URLSearchParams()
        if (options?.method === 'incremental') {
            params.set('sysparam_mode', 'incremental')
            if (options.lastPull) {
                params.set('sysparam_timestamp', options.lastPull)
            }
        } else {
            params.set('sysparam_mode', 'complete')
        }

        return this.fetch(`/api/fluent/download/${scope}`, { method: 'GET' }, params)
    }

    public async downloadUpdateSet(updateSetId: string, scopeId: string): Promise<Response> {
        return this.fetch(
            '/fluent_update_set_export.do',
            { method: 'GET' },
            new URLSearchParams({
                sysparm_ck: sysParmCk(this.credential),
                sysparm_sys_id: updateSetId,
                sysparm_app_sys_id: scopeId,
            })
        )
    }

    public async getInstanceBuildName(): Promise<string | undefined> {
        const response = await this.fetchApiNowTable<{ build_name: string }[]>('sys_cluster_state', {
            sysparm_fields: 'build_name',
        })

        return response ? response[0]?.build_name : undefined
    }

    public async appCreatorVendorPrefix(): Promise<string> {
        const response = await this.fetch('/api/now/appcreator/app/vendorprefix')

        const { result } = await response.json()
        return result
    }

    /**Produces the typescript definition for glide server scriptables */
    public async syntaxEditorCompletionDefinitions(): Promise<string> {
        const result = await this.fetch('/api/now/syntax_editor/completions?scope=')

        const serverRespose = (await result.json()) as { result: { result: string } }
        return serverRespose.result.result
    }

    /**
     * Mapping between script include identifiers and their sys_id
     * @returns Mapping of script to scripd sys_id (Example: { 'global.JSUtil': '1e2e4e24c1af42bea7f0c0f9fa40fbeb' })
     */
    public async syntaxEditorCacheScriptIncludes(): Promise<Record<string, string>> {
        const scriptsMap = await this.fetch('/api/now/syntax_editor/cache/sys_script_include', {
            headers: { Accept: 'application/json' },
        })

        if (!scriptsMap.ok) {
            throw new Error(`Failed to fetch script includes: ${scriptsMap.statusText}`)
        }

        const bodyJson = await scriptsMap.json()
        return JSON.parse(bodyJson.result.result).sys_script_include
    }

    /**Produces the definitions for script includes */
    public async syntaxEditorDefinitionsScriptIncludes(scriptIncludeIds: string[]): Promise<Record<string, string>> {
        const scriptsContent = await this.fetch('/api/now/syntax_editor/intellisense/sys_script_include', {
            method: 'POST',
            body: JSON.stringify({ scriptIncludes: scriptIncludeIds }),
        })

        if (!scriptsContent.ok) {
            throw new Error(`Failed to fetch script include definitions: ${scriptsContent.statusText}`)
        }

        const {
            result: { result: scripts },
        } = (await scriptsContent.json()) as { result: { result: Record<string, string> } }

        return scripts
    }

    private async appsAjaxProcessor(params: Record<`sysparm_${string}`, string>): Promise<Response> {
        const form = new URLSearchParams({
            sysparm_processor: 'com.snc.apps.AppsAjaxProcessor',
            ...params,
            sysparm_ck: sysParmCk(this.credential),
        })

        return this.fetch('/xmlhttp.do', {
            method: 'POST',
            body: form.toString(),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Accept: '*/*' },
        })
    }

    /**
     * Fetch a resource from the ServiceNow instance
     * @param path Subpath to fetch from the instance (ex: /api/now/table/incident)
     * @param init Request options to pass to fetch (Default: { method: 'GET', headers: { 'Content-Type': 'application/json' } })
     * @returns The response from the fetch request or an error if the request failed
     */
    private async fetch(path: string, init?: RequestInit, params?: URLSearchParams): Promise<Response> {
        const initDefaults: RequestInit = {
            method: 'GET',
            ...init,
        }

        const authHeaders = this.getCredentialHeaders()
        const url = new URL(path, this.credential.instanceUrl)
        if (params) {
            url.search = params.toString()
        }

        const headers = { ...initDefaults.headers, ...authHeaders }

        return fetch(url, {
            ...initDefaults,
            headers,
        })
    }

    private getCredentialHeaders(): Record<string, string> {
        const headers: Record<string, string> = {}

        switch (this.credential.type) {
            case 'basic':
                if (this.credential.token) {
                    headers['X-UserToken'] = this.credential.token
                }
                if (this.credential.cookie) {
                    headers['Cookie'] = this.credential.cookie
                }
                break
            case 'oauth':
                headers['Authorization'] = `Bearer ${this.credential.token}`
                break
        }

        return headers
    }

    private async fetchApiNowTable<T extends object | object[]>(
        table: string,
        options: {
            sysparm_fields?: string
            sysparm_query?: string
            sysparm_limit?: `${number}`
            sysparm_offset?: `${number}`
            sysparm_display_value?: 'true' | 'false' | 'all'
            sysparm_no_count?: 'true' | 'false'
            sysparm_exclude_reference_link?: 'true' | 'false'
        }
    ): Promise<T | undefined> {
        const response = await this.fetch(
            `/api/now/table/${table}`,
            {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
            },
            new URLSearchParams(options)
        )
        if (!response.ok) {
            throw new Error(response.statusText)
        }

        const body = (await response.json()) as { result: T }

        return body.result
    }
}

function sysParmCk(credential: Credential): string {
    return credential.type === 'basic' ? credential.token! : ''
}
