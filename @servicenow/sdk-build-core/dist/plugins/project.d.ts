export interface ProjectFile {
    getPath(): string;
    getName(): string;
    getContent(): string;
    setContent(content: string): void;
}
export interface Project {
    getFiles(): ProjectFile[];
    getFileIfExists(path: string): ProjectFile | undefined;
    getFile(path: string): ProjectFile;
    findFile(nameOrPredicate: string | ((entry: [path: string, file: ProjectFile]) => boolean)): ProjectFile | undefined;
    addFile(path: string, options?: {
        resolveDependencies?: boolean;
        excludeFromCompiler?: boolean;
    }): ProjectFile;
    removeFile(fileOrPath: ProjectFile | string): void;
    isInDir(dir: string, path: string): boolean;
    getRootDir(): string;
    isInRootDir(path: string): boolean;
    getMetadataDir(): string;
    isInMetadataDir(path: string): boolean;
    getFluentDir(): string;
    isInFluentDir(path: string): boolean;
    resolvePath(...paths: string[]): string;
}
