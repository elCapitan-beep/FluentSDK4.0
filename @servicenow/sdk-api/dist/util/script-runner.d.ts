import { FileSystem, type NowConfig, type PosixPathModule, type Logger } from '@servicenow/sdk-build-core';
import type { Project } from '../project';
export interface ScriptContext {
    rootDir: string;
    config: NowConfig;
    fs: FileSystem;
    path: PosixPathModule;
    logger: Logger;
    registerExplicitId: (table: string, key: string | number, guidOverride?: string) => string;
}
export declare function projectHasScript(project: Project, scriptName: string): boolean;
export declare function runScriptInProject({ scriptName, project, throwIfNotFound, }: {
    scriptName: string;
    project: Project;
    throwIfNotFound?: boolean;
}): Promise<void>;
