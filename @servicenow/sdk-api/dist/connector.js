"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Connector = void 0;
/**
 * This class handles http communication with the ServiceNow instance
 */
class Connector {
    credential;
    constructor(
    /**
     * The credential for authentication with the instance
     */
    credential) {
        this.credential = credential;
    }
    async unload(table, query) {
        const response = await this.fetch(`${table}.do`, {
            method: 'GET',
        }, new URLSearchParams({
            UNL: '',
            sysparm_query: query,
        }));
        if (!response.ok) {
            throw new Error(`Failed to fetch records for table ${table}: ${response.statusText}`);
        }
        const value = await response.text();
        return {
            status: response.status,
            value,
        };
    }
    async getScopeInfo(scope) {
        const scopeInfoResult = await this.fetchApiNowTable('sys_scope', {
            sysparm_query: `scope=${scope}`,
            sysparm_fields: 'sys_id,sys_class_name,active',
            sysparm_limit: '2',
        });
        if (!scopeInfoResult || scopeInfoResult.length === 0) {
            return undefined;
        }
        if (scopeInfoResult.length > 1) {
            throw new Error(`Multiple scopes detected with the scope name ${scope}! Please resolve the multiple application installations and try again.`);
        }
        const scopeInfo = scopeInfoResult[0];
        return {
            appId: scopeInfo.sys_id,
            sysClassName: scopeInfo.sys_class_name,
            active: Boolean(scopeInfo.active),
        };
    }
    async uploadScopedAppPackage(file, options) {
        const form = new FormData();
        form.append('upload_type', 'file');
        form.append('load_demo', options.loadDemoData !== undefined ? options.loadDemoData.toString() : String(true));
        form.append('sysparm_ck', sysParmCk(this.credential));
        form.append('attachFile', file);
        const timeoutSignal = AbortSignal.timeout(options.timeoutMs ?? 300000);
        const params = new URLSearchParams();
        if (!options.isStoreApp) {
            params.set('sysparm_request_type', 'custom_app');
        }
        if (options.registerScope) {
            params.set('sysparm_register_scope', 'true');
        }
        try {
            await this.fetch('sn_appclient_upload_processor.do', {
                method: 'POST',
                body: form,
                signal: timeoutSignal,
            }, params);
        }
        catch (e) {
            if (timeoutSignal.aborted && timeoutSignal.reason.name === 'TimeoutError') {
                throw new Error(`The deployment request timed out waiting for a response.`);
            }
            throw e;
        }
    }
    async setCurrentApplication(scopeId) {
        const response = await this.appsAjaxProcessor({
            sysparm_function: 'changeApplication',
            sysparm_value: scopeId,
        });
        if (!response.ok) {
            throw new Error(`Failed to set current application: ${response.statusText}`);
        }
    }
    async uninstallApplication(scopeId, isStoreApp) {
        return this.appsAjaxProcessor({
            sysparm_function: isStoreApp ? 'uninstallApplication' : 'deleteApplication',
            sysparm_sys_id: scopeId,
            sysparm_fluent_app: 'true',
            sysparm_delete_all: 'true',
        });
    }
    async appUpgradeStatus(scope) {
        const upgradeHistory = await this.fetchApiNowTable('sys_upgrade_history', {
            sysparm_query: `to_version=${scope}^ORDERBYDESCupgrade_started`,
            sysparm_fields: 'upgrade_finished',
            sysparm_limit: '1',
        });
        return {
            finished: !upgradeHistory?.upgrade_finished,
        };
    }
    async getProgress(progressId) {
        const response = await this.fetch(`/api/sn_cicd/progress/${progressId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
            throw new Error(`Failed to fetch progress status: ${response.statusText}`);
        }
        const body = (await response.json());
        return body.result;
    }
    async getUpdateMutex() {
        const r = await this.fetchApiNowTable('sys_mutex', {
            sysparm_fields: 'sys_id',
            sysparm_query: 'name=Update-Mutex^acquiredISNOTEMPTY',
        });
        if (!r || (r && r.length < 1)) {
            return true;
        }
        return false;
    }
    download(scope, options) {
        const params = new URLSearchParams();
        if (options?.method === 'incremental') {
            params.set('sysparam_mode', 'incremental');
            if (options.lastPull) {
                params.set('sysparam_timestamp', options.lastPull);
            }
        }
        else {
            params.set('sysparam_mode', 'complete');
        }
        return this.fetch(`/api/fluent/download/${scope}`, { method: 'GET' }, params);
    }
    async downloadUpdateSet(updateSetId, scopeId) {
        return this.fetch('/fluent_update_set_export.do', { method: 'GET' }, new URLSearchParams({
            sysparm_ck: sysParmCk(this.credential),
            sysparm_sys_id: updateSetId,
            sysparm_app_sys_id: scopeId,
        }));
    }
    async getInstanceBuildName() {
        const response = await this.fetchApiNowTable('sys_cluster_state', {
            sysparm_fields: 'build_name',
        });
        return response ? response[0]?.build_name : undefined;
    }
    async appCreatorVendorPrefix() {
        const response = await this.fetch('/api/now/appcreator/app/vendorprefix');
        const { result } = await response.json();
        return result;
    }
    /**Produces the typescript definition for glide server scriptables */
    async syntaxEditorCompletionDefinitions() {
        const result = await this.fetch('/api/now/syntax_editor/completions?scope=');
        const serverRespose = (await result.json());
        return serverRespose.result.result;
    }
    /**
     * Mapping between script include identifiers and their sys_id
     * @returns Mapping of script to scripd sys_id (Example: { 'global.JSUtil': '1e2e4e24c1af42bea7f0c0f9fa40fbeb' })
     */
    async syntaxEditorCacheScriptIncludes() {
        const scriptsMap = await this.fetch('/api/now/syntax_editor/cache/sys_script_include', {
            headers: { Accept: 'application/json' },
        });
        if (!scriptsMap.ok) {
            throw new Error(`Failed to fetch script includes: ${scriptsMap.statusText}`);
        }
        const bodyJson = await scriptsMap.json();
        return JSON.parse(bodyJson.result.result).sys_script_include;
    }
    /**Produces the definitions for script includes */
    async syntaxEditorDefinitionsScriptIncludes(scriptIncludeIds) {
        const scriptsContent = await this.fetch('/api/now/syntax_editor/intellisense/sys_script_include', {
            method: 'POST',
            body: JSON.stringify({ scriptIncludes: scriptIncludeIds }),
        });
        if (!scriptsContent.ok) {
            throw new Error(`Failed to fetch script include definitions: ${scriptsContent.statusText}`);
        }
        const { result: { result: scripts }, } = (await scriptsContent.json());
        return scripts;
    }
    async appsAjaxProcessor(params) {
        const form = new URLSearchParams({
            sysparm_processor: 'com.snc.apps.AppsAjaxProcessor',
            ...params,
            sysparm_ck: sysParmCk(this.credential),
        });
        return this.fetch('/xmlhttp.do', {
            method: 'POST',
            body: form.toString(),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Accept: '*/*' },
        });
    }
    /**
     * Fetch a resource from the ServiceNow instance
     * @param path Subpath to fetch from the instance (ex: /api/now/table/incident)
     * @param init Request options to pass to fetch (Default: { method: 'GET', headers: { 'Content-Type': 'application/json' } })
     * @returns The response from the fetch request or an error if the request failed
     */
    async fetch(path, init, params) {
        const initDefaults = {
            method: 'GET',
            ...init,
        };
        const authHeaders = this.getCredentialHeaders();
        const url = new URL(path, this.credential.instanceUrl);
        if (params) {
            url.search = params.toString();
        }
        const headers = { ...initDefaults.headers, ...authHeaders };
        return fetch(url, {
            ...initDefaults,
            headers,
        });
    }
    getCredentialHeaders() {
        const headers = {};
        switch (this.credential.type) {
            case 'basic':
                if (this.credential.token) {
                    headers['X-UserToken'] = this.credential.token;
                }
                if (this.credential.cookie) {
                    headers['Cookie'] = this.credential.cookie;
                }
                break;
            case 'oauth':
                headers['Authorization'] = `Bearer ${this.credential.token}`;
                break;
        }
        return headers;
    }
    async fetchApiNowTable(table, options) {
        const response = await this.fetch(`/api/now/table/${table}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        }, new URLSearchParams(options));
        if (!response.ok) {
            throw new Error(response.statusText);
        }
        const body = (await response.json());
        return body.result;
    }
}
exports.Connector = Connector;
function sysParmCk(credential) {
    return credential.type === 'basic' ? credential.token : '';
}
//# sourceMappingURL=connector.js.map