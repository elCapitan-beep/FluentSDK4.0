"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeScriptDiagnostic = exports.Compiler = exports.DEFAULT_COMPILER_OPTIONS = void 0;
const path_1 = require("./path");
const typescript_1 = require("./typescript");
const diagnostic_1 = require("./diagnostic");
const fs_1 = require("./fs");
const fluent_file_1 = require("./fluent-file");
exports.DEFAULT_COMPILER_OPTIONS = {
    noEmit: true,
    lib: ['lib.es5.d.ts'],
    target: typescript_1.ts.ScriptTarget.ES2023,
    module: typescript_1.ts.ModuleKind.NodeNext,
    esModuleInterop: true,
    isolatedModules: true,
    allowJs: true,
    checkJs: false,
    strict: true,
    alwaysStrict: true,
    exactOptionalPropertyTypes: true,
    noEmitOnError: true,
    noFallthroughCasesInSwitch: true,
    noImplicitOverride: true,
    noImplicitReturns: true,
    noImplicitThis: true,
    noImplicitAny: false,
    noUncheckedIndexedAccess: true,
    noUnusedLocals: true,
    noUnusedParameters: true,
    noPropertyAccessFromIndexSignature: true,
    forceConsistentCasingInFileNames: true,
    resolveJsonModule: true,
    skipLibCheck: true,
    skipDefaultLibCheck: true,
    allowImportingTsExtensions: true,
};
const SUPPORTED_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.cts', '.cjs', '.mts', '.mjs', '.json'];
const UNSUPPORTED_EXTENSIONS = ['.test.ts', '.test.js', '.d.ts'];
class Compiler extends typescript_1.ts.Project {
    fs;
    rootDir;
    sourceFileToRelativeModuleSpecifier = {};
    generatedTableFilePath;
    moduleProject;
    constructor(fs, { rootDir = '/', sourceFilePaths = [], compilerOptions = exports.DEFAULT_COMPILER_OPTIONS, } = {}) {
        super({
            compilerOptions,
            fileSystem: new fs_1.TsMorphFileSystemWrapper(fs),
        });
        this.fs = fs;
        this.rootDir = rootDir;
        this.generatedTableFilePath = path_1.path.join(this.rootDir, '$$GENERATED$$_common_table.ts');
        this.addGlobalTableDefinitionFile();
        // TODO: move this somewhere better, it doesn't work when I put the file contents in packages/core/src/global
        this.addGlobalModuleExtensions();
        this.addFluentSourceFilesAtPaths(sourceFilePaths);
    }
    addGlobalTableDefinitionFile() {
        const globalTableDefinitionContent = `
import '@servicenow/sdk/global'
import { Table } from '@servicenow/sdk/core'

declare global {
    namespace Now {
        namespace Internal {
            namespace TableSchemas {
            }

            interface Tables {
            }
        }
    }
}
`;
        this.createSourceFile(this.generatedTableFilePath, globalTableDefinitionContent, {
            overwrite: true,
            scriptKind: typescript_1.ts.ScriptKind.TS,
        });
    }
    addGlobalModuleExtensions() {
        const globalModuleDefinition = `
declare module '*.html' {
    const content: string;
    export default content;
}`;
        this.createSourceFile(path_1.path.join(this.rootDir, '$$GENERATED$$_module_extensions.ts'), globalModuleDefinition, {
            overwrite: true,
            scriptKind: typescript_1.ts.ScriptKind.TS,
        });
    }
    /**
     * Recursively adds any source files in the specified directory, and returns the added
     * files. Glob patterns can be supplied to control which files are added. This will also
     * resolve the dependencies of the added files. If the directory does not exist, an empty
     * array will be returned.
     */
    addSourceFilesFromDirectory(dir, extensions = SUPPORTED_EXTENSIONS, ignore_extensions = UNSUPPORTED_EXTENSIONS) {
        const files = [];
        // Using the filesystem API directly instead of using ts-morph's directory APIs is a
        // workaround for this issue: https://github.com/dsherret/ts-morph/issues/1554
        fs_1.FileSystem.traverseDirectory(this.fs, dir, {
            extensions,
            ignore_extensions,
            visitor: (filePath) => {
                files.push(this.addSourceFileAtPath(filePath));
            },
        });
        return files;
    }
    /**
     * Recursively adds any .now.ts files in the specified directory, and returns the added
     * files. Glob patterns can be supplied to control which files are added. This will also
     * resolve the dependencies of the added files. If the directory does not exist, an empty
     * array will be returned.
     */
    addFluentSourceFilesFromDirectory(dir) {
        return this.addSourceFilesFromDirectory(dir, [fluent_file_1.NOW_FILE_EXTENSION]);
    }
    addFluentSourceFilesAtPaths(paths) {
        return this.addSourceFilesAtPaths(paths).filter((file) => file.getBaseName().endsWith(fluent_file_1.NOW_FILE_EXTENSION));
    }
    getFluentSourceFilesFromDirectory(dir) {
        const directory = this.getDirectoryOrThrow(dir);
        return directory.getDescendantSourceFiles().filter((file) => file.getBaseName().endsWith(fluent_file_1.NOW_FILE_EXTENSION));
    }
    getDiagnosticsForFluentFile(fileOrPath) {
        const file = fileOrPath instanceof typescript_1.ts.SourceFile ? fileOrPath : this.getSourceFileOrThrow(fileOrPath);
        if (!file.getFilePath().endsWith(fluent_file_1.NOW_FILE_EXTENSION)) {
            return [];
        }
        return file
            .getPreEmitDiagnostics()
            .map((diagnostic) => {
            try {
                return new TypeScriptDiagnostic(diagnostic);
            }
            catch (e) {
                return undefined;
            }
        })
            .filter((d) => d);
    }
    getOrCreateSourceFile(path, options) {
        return this.getSourceFile(path) ?? this.createSourceFile(path, '', options);
    }
    async visitSupportedNodes(node, visitor, unsupportedNodeVisitor) {
        if (node.wasForgotten()) {
            return;
        }
        if (!(0, typescript_1.isSupportedNode)(node)) {
            await unsupportedNodeVisitor?.(node);
            return;
        }
        // Surprisingly, forEachChild() is not the same as getChildren().forEach() so we need to
        // collect all the children using forEachChild() and then iterate
        const children = [];
        node.forEachChild((child) => {
            children.push(child);
        });
        for (const child of children) {
            await this.visitSupportedNodes(child, visitor, unsupportedNodeVisitor);
        }
        await visitor(node);
    }
    getTableSchemaModule(sourceFile) {
        return sourceFile?.getModule('global')?.getModule('Now')?.getModule('Internal')?.getModule('TableSchemas');
    }
    getTableInterface(sourceFile) {
        return sourceFile?.getModule('global')?.getModule('Now')?.getModule('Internal')?.getInterface('Tables');
    }
    interfaceExistsInGlobalDeclaration(tableName) {
        const generatedTableFile = this.getSourceFile(this.generatedTableFilePath);
        const tableSchema = this.getTableSchemaModule(generatedTableFile);
        return tableSchema?.getInterfaces().find((value) => value.getName() === tableName);
    }
    propertyExistsInGlobalDeclaration(tableName) {
        const generatedTableFile = this.getSourceFile(this.generatedTableFilePath);
        const tableInterface = this.getTableInterface(generatedTableFile);
        return tableInterface?.getProperties().find((value) => value.getName() === tableName);
    }
    importExistsInGlobalDeclaration(resolvedModuleSpecifier) {
        const generatedTableFile = this.getSourceFile(this.generatedTableFilePath);
        return generatedTableFile
            ?.getImportDeclarations()
            .find((value) => value.getModuleSpecifierValue() === resolvedModuleSpecifier);
    }
    getGeneratedTableFile() {
        return this.getSourceFile(this.generatedTableFilePath);
    }
    addTableInterfacesToGlobalDeclaration(data) {
        const { interfaces, properties, imports, namedImports } = data;
        const generatedTableFile = this.getSourceFile(this.generatedTableFilePath);
        const tableSchema = this.getTableSchemaModule(generatedTableFile);
        const tableInterface = this.getTableInterface(generatedTableFile);
        tableSchema?.addInterfaces(interfaces);
        tableInterface?.addProperties(properties);
        generatedTableFile?.addImportDeclarations(Object.values(imports));
        namedImports.forEach((i) => {
            i.existingImport.addNamedImport({
                name: i.name,
            });
        });
        Object.keys(imports).forEach((filePath) => {
            this.sourceFileToRelativeModuleSpecifier[filePath] = imports[filePath].moduleSpecifier;
        });
    }
    removeTableInterfaceFromGlobalDeclaration(sourceFile) {
        const filePath = sourceFile instanceof typescript_1.ts.SourceFile ? sourceFile.getFilePath() : sourceFile;
        const generatedTableFile = this.getSourceFile(this.generatedTableFilePath);
        const relativeModuleSpecifier = this.sourceFileToRelativeModuleSpecifier[filePath];
        if (relativeModuleSpecifier) {
            const foundDecl = generatedTableFile
                ?.getImportDeclarations()
                .find((v) => v.getModuleSpecifierValue() === relativeModuleSpecifier);
            if (foundDecl) {
                const tables = foundDecl.getNamedImports().map((v) => v.getName());
                const tableSchema = this.getTableSchemaModule(generatedTableFile);
                const tableInterface = this.getTableInterface(generatedTableFile);
                tables.forEach((table) => {
                    tableSchema?.getInterface(table)?.remove();
                    tableInterface?.getProperty(table)?.remove();
                });
                foundDecl.remove();
            }
        }
    }
    isGeneratedTableFile(sourceFile) {
        const sourcePath = sourceFile instanceof typescript_1.ts.SourceFile ? sourceFile.getFilePath() : sourceFile;
        return this.generatedTableFilePath === sourcePath;
    }
    createModuleProject(fs, tsConfigPath) {
        return new typescript_1.ts.Project({
            fileSystem: new fs_1.TsMorphFileSystemWrapper(fs),
            ...(tsConfigPath
                ? {
                    tsConfigFilePath: tsConfigPath,
                    // We always want to emit files even if the user config says not to
                    compilerOptions: { noEmit: false },
                }
                : {
                    compilerOptions: {
                        target: typescript_1.ts.ScriptTarget.ES2022,
                        module: typescript_1.ts.ModuleKind.ES2022,
                        moduleResolution: typescript_1.ts.ModuleResolutionKind.Bundler,
                        allowImportingTsExtensions: true,
                        declaration: false,
                        sourceMap: false,
                        skipDefaultLibCheck: true,
                        skipLibCheck: true,
                    },
                }),
        });
    }
    compileModule(moduleFile, fs, diagnostics, tsConfigPath) {
        if (!this.moduleProject) {
            this.moduleProject = this.createModuleProject(fs, tsConfigPath);
        }
        const modulePath = moduleFile.getFilePath();
        let sourceFile;
        if (tsConfigPath) {
            sourceFile = this.moduleProject.getSourceFile(modulePath);
            if (!sourceFile) {
                diagnostics.error(moduleFile, `${path_1.path} not included in project. Check your tsconfig: ${tsConfigPath}`);
                return undefined;
            }
        }
        else {
            sourceFile = this.moduleProject.createSourceFile(modulePath, moduleFile.getFullText(), {
                overwrite: true,
                scriptKind: typescript_1.ts.ScriptKind.TS,
            });
        }
        sourceFile.getPreEmitDiagnostics().forEach((diagnostic) => {
            try {
                diagnostics.add(new TypeScriptDiagnostic(diagnostic));
            }
            catch (e) {
                //ignore
            }
        });
        const emitResult = sourceFile.getEmitOutput();
        emitResult.getDiagnostics().forEach((d) => {
            try {
                const diagnostic = new TypeScriptDiagnostic(d);
                if (diagnostic.level === diagnostic_1.Diagnostic.Level.Error) {
                    diagnostics.add(diagnostic);
                }
            }
            catch (e) {
                //ignore
            }
        });
        const output = emitResult.getOutputFiles()[0];
        if (!output) {
            diagnostics.error(moduleFile, `Failed to get emit output for module: ${modulePath}`);
        }
        return output?.getText();
    }
}
exports.Compiler = Compiler;
class TypeScriptDiagnostic extends diagnostic_1.Diagnostic {
    diagnostic;
    constructor(diagnostic) {
        const message = diagnostic.getMessageText();
        const messageText = typeof message === 'string' ? message : message.getMessageText();
        const start = diagnostic.getStart() ?? 0;
        const end = start + (diagnostic.getLength() ?? 0);
        const file = diagnostic.getSourceFile();
        if (!file) {
            throw new Error(`TypeScript diagnostic does not have a source file (Message: ${messageText})`);
        }
        super(messageText, file, { start, end }, diagnostic.getCode(), 'ts', diagnostic_1.Diagnostic.Level.fromCategory(diagnostic.getCategory()));
        this.diagnostic = diagnostic;
    }
    asTypeScriptDiagnostic() {
        return this.diagnostic.compilerObject;
    }
}
exports.TypeScriptDiagnostic = TypeScriptDiagnostic;
//# sourceMappingURL=compiler.js.map