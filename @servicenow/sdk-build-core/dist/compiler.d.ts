import { type SupportedNode, ts } from './typescript';
import { Diagnostic } from './diagnostic';
import { FileSystem } from './fs';
import type { Diagnostics } from './plugins/context';
export type CompilerOptions = ts.CompilerOptions;
export declare const DEFAULT_COMPILER_OPTIONS: CompilerOptions;
export declare class Compiler extends ts.Project {
    private readonly fs;
    private readonly rootDir;
    private readonly sourceFileToRelativeModuleSpecifier;
    private readonly generatedTableFilePath;
    private moduleProject;
    constructor(fs: FileSystem, { rootDir, sourceFilePaths, compilerOptions, }?: {
        rootDir?: string;
        sourceFilePaths?: string[];
        compilerOptions?: CompilerOptions;
    });
    addGlobalTableDefinitionFile(): void;
    addGlobalModuleExtensions(): void;
    /**
     * Recursively adds any source files in the specified directory, and returns the added
     * files. Glob patterns can be supplied to control which files are added. This will also
     * resolve the dependencies of the added files. If the directory does not exist, an empty
     * array will be returned.
     */
    addSourceFilesFromDirectory(dir: string, extensions?: string[], ignore_extensions?: string[]): ts.SourceFile[];
    /**
     * Recursively adds any .now.ts files in the specified directory, and returns the added
     * files. Glob patterns can be supplied to control which files are added. This will also
     * resolve the dependencies of the added files. If the directory does not exist, an empty
     * array will be returned.
     */
    addFluentSourceFilesFromDirectory(dir: string): ts.SourceFile[];
    addFluentSourceFilesAtPaths(paths: string[]): ts.SourceFile[];
    getFluentSourceFilesFromDirectory(dir: string): ts.SourceFile[];
    getDiagnosticsForFluentFile(fileOrPath: string | ts.SourceFile): TypeScriptDiagnostic[];
    getOrCreateSourceFile(path: string, options?: ts.SourceFileCreateOptions): ts.SourceFile;
    visitSupportedNodes(node: ts.Node, visitor: (node: SupportedNode) => void | Promise<void>, unsupportedNodeVisitor?: (node: ts.Node) => void | Promise<void>): Promise<void>;
    private getTableSchemaModule;
    private getTableInterface;
    interfaceExistsInGlobalDeclaration(tableName: string): ts.InterfaceDeclaration | undefined;
    propertyExistsInGlobalDeclaration(tableName: string): ts.PropertySignature | undefined;
    importExistsInGlobalDeclaration(resolvedModuleSpecifier: string): ts.ImportDeclaration | undefined;
    getGeneratedTableFile(): ts.SourceFile | undefined;
    addTableInterfacesToGlobalDeclaration(data: {
        interfaces: any;
        properties: any;
        imports: any;
        namedImports: any;
    }): void;
    removeTableInterfaceFromGlobalDeclaration(sourceFile: string | ts.SourceFile): void;
    isGeneratedTableFile(sourceFile: string | ts.SourceFile): boolean;
    private createModuleProject;
    compileModule(moduleFile: ts.SourceFile, fs: FileSystem, diagnostics: Diagnostics, tsConfigPath?: string): string | undefined;
}
export declare class TypeScriptDiagnostic extends Diagnostic {
    private readonly diagnostic;
    constructor(diagnostic: ts.Diagnostic);
    asTypeScriptDiagnostic(): ts.ts.Diagnostic;
}
