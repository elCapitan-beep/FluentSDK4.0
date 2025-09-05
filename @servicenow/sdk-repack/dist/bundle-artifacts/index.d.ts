import type { BuildOptions, DependencyNode } from './types';
export declare const runBuild: ({ pkgName, entryPoint, outputDir, rootDir, fs, options, logger, useWebFsLoader, }: BuildOptions) => Promise<DependencyNode[] | undefined>;
