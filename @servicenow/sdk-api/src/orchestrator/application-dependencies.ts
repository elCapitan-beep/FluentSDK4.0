import { type File, GUID, type NowConfig, path, type Relationships } from '@servicenow/sdk-build-core'
import { XMLParser } from 'fast-xml-parser'
import type { IConnector } from '../connector'
import type { Project } from '../project'
import { createDirIfNotExists } from '../util'
import { GLIDE_CLIENT_D_TS } from '../util/ts-glide-client'
import { createScriptIncludeTypeDefinitions } from './types-generation'

const GENERATED_PREFIX = '___schema_generated___'

type RecordsFetch = {
    table: string
    ids: string[]
    field?: string | undefined
}[]

type RecordQuery = { field: string; value: string }

export class ApplicationDependencies {
    constructor(
        private readonly project: Project,
        private readonly connector: IConnector
    ) {}

    /**
     * Converts the configuration object to a map of dependencies.
     * @param config The configuration object containing dependencies.
     * @returns A map where the keys are dependency types and the values are arrays of dependency sys_id.
     */
    public static configurationToRecordsFetch(config: NonNullable<NowConfig['dependencies']>): RecordsFetch {
        const dependencies: Map<string, { ids: string[]; field?: string | undefined }> = new Map()

        if (config.applications) {
            Object.keys(config.applications).forEach((app) => {
                const { tables } = config.applications![app]!
                if (!tables) {
                    return
                }
                let dbObjects = dependencies.get('sys_db_object')

                if (!dbObjects) {
                    dbObjects = { ids: [], field: 'name' }
                    dependencies.set('sys_db_object', dbObjects)
                }

                dbObjects.ids.push(...tables)
            })
        }

        return Array.from(dependencies.entries()).map(([table, { ids, field }]) => ({ table, ids, field }))
    }

    /**
     * Adds the application dependencies defined in now.config.json to the current project
     */
    public async addToProject(): Promise<void> {
        await this.scriptingTypeDefinitions()

        const config = this.project.getConfig()
        if (!config.dependencies) {
            return
        }

        //clean out existing schema files
        const fs = this.project.getFileSystem()
        const schemaTypeDir = this.project.resolvePath(this.project.getConfig().typesDir, 'schema')

        fs.rmSync(schemaTypeDir, { recursive: true, force: true })

        createDirIfNotExists(schemaTypeDir, fs)

        const logger = this.project.getLogger()
        logger.info('Fetching configured dependencies')

        const recordsFetch = ApplicationDependencies.configurationToRecordsFetch(config.dependencies)
        if (recordsFetch.length > 0) {
            const result = await this.fetchRecordsToProject(recordsFetch, { saveToPath: schemaTypeDir, format: true })
            if (!result.success) {
                logger.error(`Adding dependencies failed: ${result.error.message}`)
            }
        }
    }

    public async fetchRecordsToProject(
        records: RecordsFetch,
        transformOptions: {
            saveToPath?: string
            format?: boolean
        } = { format: true }
    ): Promise<{ success: false; error: Error; files: File[] } | { success: true; files: File[] }> {
        const logger = this.project.getLogger()

        const prefix = transformOptions.saveToPath ? GENERATED_PREFIX : ''

        let files: File[] = []
        for (const record of records) {
            const { table, ids, field } = record
            for (const id of ids) {
                const tr = await this.getRecordAndRelationship(
                    table,
                    { field: field || 'sys_id', value: id },
                    undefined,
                    prefix
                )
                files = files.concat(tr)
            }
        }

        if (files.length === 0) {
            return { success: false, error: new Error('No files fetched from dependencies'), files }
        }

        logger.debug(`Transforming ${files.length} metadata files...`)

        const tmpDir = path.join(this.project.getRootDir(), GUID())
        files.forEach((file) => {
            file.path = path.join(tmpDir, file.path)
        })

        try {
            const results = await this.project.transform(files, { format: !!transformOptions.format })

            if (transformOptions.saveToPath) {
                //Move all the generated files to the types directory and change extension to d.now.ts
                results.changedFiles
                    .filter((t) => t.getPath().match(new RegExp(`${prefix}(\\w)+.now.ts$`, 'g')))
                    .forEach((file) => {
                        const movedFile = this.project.addFile({
                            path: path.join(
                                transformOptions.saveToPath!,
                                file
                                    .getName()
                                    .replace(prefix, '')
                                    .replace(/.now.ts$/, '.d.now.ts')
                            ),
                            content: file.getContent(),
                        })
                        movedFile.save()
                        file.remove()
                    })
            }
        } catch (e) {
            return {
                files,
                error: e as Error,
                success: false,
            }
        }

        return {
            files,
            success: true,
        }
    }

    private async scriptingTypeDefinitions(): Promise<void> {
        //Generate the server definitions
        const definitions = await this.connector.syntaxEditorCompletionDefinitions()

        //Clean up the server definitions
        const optionalTypes = definitions.replaceAll(/(\w+ )*\w+([^)? ]):/g, (value: string) => {
            if (!(value.includes('const ') || value.includes('let ') || value.includes('var '))) {
                return value.replaceAll(':', '?:')
            }
            return value
        })

        const fs = this.project.getFileSystem()

        const { typesDir } = this.project.getConfig()

        const typesPath = this.project.resolvePath(typesDir)

        createDirIfNotExists(typesPath, fs)

        fs.writeFileSync(path.join(typesPath, 'glide.server.d.ts'), optionalTypes)

        //Write the client definitions
        fs.writeFileSync(path.join(typesPath, 'glide.client.d.ts'), GLIDE_CLIENT_D_TS)

        //Generate script include type definitions
        const siTypesContent = await createScriptIncludeTypeDefinitions(this.project, this.connector)

        if (siTypesContent) {
            const pathToWrite = path.join(typesPath, 'script-includes.server.d.ts')
            fs.writeFileSync(pathToWrite, siTypesContent)
        }
    }

    private async queryRecords(table: string, sysQuery: string): Promise<string> {
        let count = 1
        while (count < 50) {
            const response = await this.connector.unload(table, sysQuery)

            // If the response is 202 the server is saying to wait and try again
            if (response.status !== 202) {
                return response.value
            }

            //Stagger the timeouts
            await new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * (500 - 250 + 1)) + 250))
            count++
        }

        throw new Error(`Failed to fetch records for table ${table} with query ${sysQuery} after 50 attempts`)
    }

    /**
     * Fetches a record and its relationships defined in plugins
     */
    private async getRecordAndRelationship(
        table: string,
        query: RecordQuery | RecordQuery[],
        relationships?: Relationships | undefined,
        filePrefix: string = GENERATED_PREFIX
    ): Promise<File[]> {
        const recordQuery = Array.isArray(query) ? query : [query]

        const recordContent = await this.queryRecords(table, recordQuery.map((q) => `${q.field}=${q.value}`).join('^'))

        if (!recordContent) {
            return []
        }

        type UnloadXml = {
            unload: {
                [key: string]: any | any[]
            }
        }

        const parser = new XMLParser()
        const xml = parser.parse(recordContent) as UnloadXml

        if (!xml.unload || !xml.unload[table]) {
            return []
        }

        let records = xml.unload[table] as Record<string, unknown>[] | Record<string, unknown>
        if (!Array.isArray(records)) {
            records = [records]
        }

        if (records.length === 0) {
            return []
        }

        const allRecords: File[] = [
            {
                path: `${filePrefix}${table}_${GUID()}.xml`,
                content: recordContent,
            },
        ]

        if (!relationships) {
            // Check if the relationships are defined in the plugins
            const plugins = this.project.getPlugins()
            const relationshipPlugin = plugins.toArray().find((t) => t.getRelationships()[table] !== undefined)
            if (relationshipPlugin) {
                relationships = relationshipPlugin.getRelationships()[table]
            }
        }

        if (relationships) {
            const childRecords = await Promise.all(
                Object.entries(relationships).map<Promise<File[]>>(async ([relationshipTable, r]) => {
                    const fileRecords = await Promise.all(
                        records.map(async (record) => {
                            let queryRelationships = r.relationships

                            let recordQuery: RecordQuery | RecordQuery[] | undefined
                            if (r.descendant) {
                                if (typeof r.via === 'object') {
                                    recordQuery = Object.entries(r.via).map(([field, value]) => {
                                        return { field, value: record[value] as string }
                                    })
                                } else if (typeof r.via === 'string') {
                                    if (r.inverse) {
                                        recordQuery = { field: 'sys_id', value: record[r.via] as string }
                                    } else {
                                        recordQuery = { field: r.via, value: record['sys_id'] as string }
                                    }
                                }
                            } else {
                                queryRelationships = relationships
                                recordQuery = { field: 'sys_id', value: record[r.via as string] as string }
                            }

                            if (!recordQuery) {
                                return []
                            }

                            return this.getRecordAndRelationship(relationshipTable, recordQuery, queryRelationships)
                        })
                    )

                    return fileRecords.flat()
                })
            )

            allRecords.push(...childRecords.flat())
        }

        return allRecords
    }
}
