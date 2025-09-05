"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationDependencies = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
const fast_xml_parser_1 = require("fast-xml-parser");
const util_1 = require("../util");
const ts_glide_client_1 = require("../util/ts-glide-client");
const types_generation_1 = require("./types-generation");
const GENERATED_PREFIX = '___schema_generated___';
class ApplicationDependencies {
    project;
    connector;
    constructor(project, connector) {
        this.project = project;
        this.connector = connector;
    }
    /**
     * Converts the configuration object to a map of dependencies.
     * @param config The configuration object containing dependencies.
     * @returns A map where the keys are dependency types and the values are arrays of dependency sys_id.
     */
    static configurationToRecordsFetch(config) {
        const dependencies = new Map();
        if (config.applications) {
            Object.keys(config.applications).forEach((app) => {
                const { tables } = config.applications[app];
                if (!tables) {
                    return;
                }
                let dbObjects = dependencies.get('sys_db_object');
                if (!dbObjects) {
                    dbObjects = { ids: [], field: 'name' };
                    dependencies.set('sys_db_object', dbObjects);
                }
                dbObjects.ids.push(...tables);
            });
        }
        return Array.from(dependencies.entries()).map(([table, { ids, field }]) => ({ table, ids, field }));
    }
    /**
     * Adds the application dependencies defined in now.config.json to the current project
     */
    async addToProject() {
        await this.scriptingTypeDefinitions();
        const config = this.project.getConfig();
        if (!config.dependencies) {
            return;
        }
        //clean out existing schema files
        const fs = this.project.getFileSystem();
        const schemaTypeDir = this.project.resolvePath(this.project.getConfig().typesDir, 'schema');
        fs.rmSync(schemaTypeDir, { recursive: true, force: true });
        (0, util_1.createDirIfNotExists)(schemaTypeDir, fs);
        const logger = this.project.getLogger();
        logger.info('Fetching configured dependencies');
        const recordsFetch = ApplicationDependencies.configurationToRecordsFetch(config.dependencies);
        if (recordsFetch.length > 0) {
            const result = await this.fetchRecordsToProject(recordsFetch, { saveToPath: schemaTypeDir, format: true });
            if (!result.success) {
                logger.error(`Adding dependencies failed: ${result.error.message}`);
            }
        }
    }
    async fetchRecordsToProject(records, transformOptions = { format: true }) {
        const logger = this.project.getLogger();
        const prefix = transformOptions.saveToPath ? GENERATED_PREFIX : '';
        let files = [];
        for (const record of records) {
            const { table, ids, field } = record;
            for (const id of ids) {
                const tr = await this.getRecordAndRelationship(table, { field: field || 'sys_id', value: id }, undefined, prefix);
                files = files.concat(tr);
            }
        }
        if (files.length === 0) {
            return { success: false, error: new Error('No files fetched from dependencies'), files };
        }
        logger.debug(`Transforming ${files.length} metadata files...`);
        const tmpDir = sdk_build_core_1.path.join(this.project.getRootDir(), (0, sdk_build_core_1.GUID)());
        files.forEach((file) => {
            file.path = sdk_build_core_1.path.join(tmpDir, file.path);
        });
        try {
            const results = await this.project.transform(files, { format: !!transformOptions.format });
            if (transformOptions.saveToPath) {
                //Move all the generated files to the types directory and change extension to d.now.ts
                results.changedFiles
                    .filter((t) => t.getPath().match(new RegExp(`${prefix}(\\w)+.now.ts$`, 'g')))
                    .forEach((file) => {
                    const movedFile = this.project.addFile({
                        path: sdk_build_core_1.path.join(transformOptions.saveToPath, file
                            .getName()
                            .replace(prefix, '')
                            .replace(/.now.ts$/, '.d.now.ts')),
                        content: file.getContent(),
                    });
                    movedFile.save();
                    file.remove();
                });
            }
        }
        catch (e) {
            return {
                files,
                error: e,
                success: false,
            };
        }
        return {
            files,
            success: true,
        };
    }
    async scriptingTypeDefinitions() {
        //Generate the server definitions
        const definitions = await this.connector.syntaxEditorCompletionDefinitions();
        //Clean up the server definitions
        const optionalTypes = definitions.replaceAll(/(\w+ )*\w+([^)? ]):/g, (value) => {
            if (!(value.includes('const ') || value.includes('let ') || value.includes('var '))) {
                return value.replaceAll(':', '?:');
            }
            return value;
        });
        const fs = this.project.getFileSystem();
        const { typesDir } = this.project.getConfig();
        const typesPath = this.project.resolvePath(typesDir);
        (0, util_1.createDirIfNotExists)(typesPath, fs);
        fs.writeFileSync(sdk_build_core_1.path.join(typesPath, 'glide.server.d.ts'), optionalTypes);
        //Write the client definitions
        fs.writeFileSync(sdk_build_core_1.path.join(typesPath, 'glide.client.d.ts'), ts_glide_client_1.GLIDE_CLIENT_D_TS);
        //Generate script include type definitions
        const siTypesContent = await (0, types_generation_1.createScriptIncludeTypeDefinitions)(this.project, this.connector);
        if (siTypesContent) {
            const pathToWrite = sdk_build_core_1.path.join(typesPath, 'script-includes.server.d.ts');
            fs.writeFileSync(pathToWrite, siTypesContent);
        }
    }
    async queryRecords(table, sysQuery) {
        let count = 1;
        while (count < 50) {
            const response = await this.connector.unload(table, sysQuery);
            // If the response is 202 the server is saying to wait and try again
            if (response.status !== 202) {
                return response.value;
            }
            //Stagger the timeouts
            await new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * (500 - 250 + 1)) + 250));
            count++;
        }
        throw new Error(`Failed to fetch records for table ${table} with query ${sysQuery} after 50 attempts`);
    }
    /**
     * Fetches a record and its relationships defined in plugins
     */
    async getRecordAndRelationship(table, query, relationships, filePrefix = GENERATED_PREFIX) {
        const recordQuery = Array.isArray(query) ? query : [query];
        const recordContent = await this.queryRecords(table, recordQuery.map((q) => `${q.field}=${q.value}`).join('^'));
        if (!recordContent) {
            return [];
        }
        const parser = new fast_xml_parser_1.XMLParser();
        const xml = parser.parse(recordContent);
        if (!xml.unload || !xml.unload[table]) {
            return [];
        }
        let records = xml.unload[table];
        if (!Array.isArray(records)) {
            records = [records];
        }
        if (records.length === 0) {
            return [];
        }
        const allRecords = [
            {
                path: `${filePrefix}${table}_${(0, sdk_build_core_1.GUID)()}.xml`,
                content: recordContent,
            },
        ];
        if (!relationships) {
            // Check if the relationships are defined in the plugins
            const plugins = this.project.getPlugins();
            const relationshipPlugin = plugins.toArray().find((t) => t.getRelationships()[table] !== undefined);
            if (relationshipPlugin) {
                relationships = relationshipPlugin.getRelationships()[table];
            }
        }
        if (relationships) {
            const childRecords = await Promise.all(Object.entries(relationships).map(async ([relationshipTable, r]) => {
                const fileRecords = await Promise.all(records.map(async (record) => {
                    let queryRelationships = r.relationships;
                    let recordQuery;
                    if (r.descendant) {
                        if (typeof r.via === 'object') {
                            recordQuery = Object.entries(r.via).map(([field, value]) => {
                                return { field, value: record[value] };
                            });
                        }
                        else if (typeof r.via === 'string') {
                            if (r.inverse) {
                                recordQuery = { field: 'sys_id', value: record[r.via] };
                            }
                            else {
                                recordQuery = { field: r.via, value: record['sys_id'] };
                            }
                        }
                    }
                    else {
                        queryRelationships = relationships;
                        recordQuery = { field: 'sys_id', value: record[r.via] };
                    }
                    if (!recordQuery) {
                        return [];
                    }
                    return this.getRecordAndRelationship(relationshipTable, recordQuery, queryRelationships);
                }));
                return fileRecords.flat();
            }));
            allRecords.push(...childRecords.flat());
        }
        return allRecords;
    }
}
exports.ApplicationDependencies = ApplicationDependencies;
//# sourceMappingURL=application-dependencies.js.map