import { type FileSystem, type Logger } from '@servicenow/sdk-build-core';
export declare const emptyLogger: {
    info: (..._: string[]) => void;
    warn: (..._: string[]) => void;
    error: (..._: string[]) => void;
    debug: (..._: string[]) => void;
};
export type RepackOptions = {
    id: string;
    bundle?: boolean;
    minify?: boolean;
    entry: string[] | undefined;
    logger?: Logger;
    workingDir: string;
    fs: FileSystem;
    useWebFsLoader?: boolean | undefined;
    outputDir?: string;
};
export type PkgInfoOptions = {
    dependencyName: string;
    workingDir: string;
    fs: FileSystem;
    logger?: Logger;
};
export type { DependencyDeclaration, DependencyManifest, DependencyNode } from './bundle-artifacts/types';
export declare const build: ({ id, minify, entry, logger, workingDir, fs, useWebFsLoader, outputDir, }: RepackOptions) => Promise<import("./bundle-artifacts/types").DependencyNode[] | undefined>;
export declare const getPkgInfo: ({ dependencyName, fs, workingDir, logger }: PkgInfoOptions) => Promise<{
    name: any;
    version: any;
}>;
