import type { Project } from '../project';
import type { IConnector } from '../connector';
export declare function createScriptIncludeTypeDefinitions(project: Project, connector: IConnector): Promise<string | undefined>;
export type ScriptIncludeResult = {
    id: string;
    script: string;
    name: string | undefined;
};
