import type { File, Record, Parser as IParser } from '@servicenow/sdk-build-core';
import type { Project } from '../project';
export declare class Parser implements IParser {
    private readonly project;
    private readonly ignoredElements;
    private readonly ignoredTables;
    constructor(project: Project, ignoredElements?: string[], ignoredTables?: string[]);
    parsePayload(file: File): Record[];
    private processPayload;
    private processRecord;
    private processReference;
}
