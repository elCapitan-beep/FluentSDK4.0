import { type File, type NowConfig } from '@servicenow/sdk-build-core';
import type { IConnector } from '../connector';
import type { Project } from '../project';
type RecordsFetch = {
    table: string;
    ids: string[];
    field?: string | undefined;
}[];
export declare class ApplicationDependencies {
    private readonly project;
    private readonly connector;
    constructor(project: Project, connector: IConnector);
    /**
     * Converts the configuration object to a map of dependencies.
     * @param config The configuration object containing dependencies.
     * @returns A map where the keys are dependency types and the values are arrays of dependency sys_id.
     */
    static configurationToRecordsFetch(config: NonNullable<NowConfig['dependencies']>): RecordsFetch;
    /**
     * Adds the application dependencies defined in now.config.json to the current project
     */
    addToProject(): Promise<void>;
    fetchRecordsToProject(records: RecordsFetch, transformOptions?: {
        saveToPath?: string;
        format?: boolean;
    }): Promise<{
        success: false;
        error: Error;
        files: File[];
    } | {
        success: true;
        files: File[];
    }>;
    private scriptingTypeDefinitions;
    private queryRecords;
    /**
     * Fetches a record and its relationships defined in plugins
     */
    private getRecordAndRelationship;
}
export {};
