"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createScriptIncludeTypeDefinitions = createScriptIncludeTypeDefinitions;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
async function createScriptIncludeTypeDefinitions(project, connector) {
    const { scope } = project.getConfig();
    const scriptIncludeNamespaces = extractScriptIncludeExpressionIdentifiers(project);
    scriptIncludeNamespaces.add(scope);
    const namespaces = Array.from(scriptIncludeNamespaces.values());
    const scriptIncludesMap = await connector.syntaxEditorCacheScriptIncludes();
    //Check the known exressions against the map from the instance
    const foundIncludes = namespaces.reduce((acc, scope) => {
        const includeId = scriptIncludesMap[scope];
        if (includeId) {
            acc.push({ name: scope, id: includeId });
        }
        return acc;
    }, []);
    const logger = project.getLogger();
    logger.debug(`Found script includes: ${foundIncludes.map((i) => i.name).join(', ')}`);
    if (!foundIncludes.length) {
        //No script includes found
        return undefined;
    }
    const scripts = await connector.syntaxEditorDefinitionsScriptIncludes(foundIncludes.map(({ id }) => id));
    const scriptResults = Object.entries(scripts).map(([id, script]) => {
        const fi = foundIncludes.find((i) => i.id === id);
        if (!script) {
            script = `declare const ${fi.name.split('.').pop()}: any`;
        }
        return {
            id,
            script: script,
            name: fi.name,
        };
    });
    if (scriptResults.length < 1) {
        return undefined;
    }
    const siGroups = scriptResults.reduce((acc, si) => {
        const [name] = si.name.split('.');
        if (name) {
            if (!acc[name]) {
                acc[name] = [];
            }
            acc[name].push(si);
        }
        return acc;
    }, {});
    const content = getScriptIncludeDeclarationContent(siGroups, scope);
    return content;
}
function extractScriptIncludeExpressionIdentifiers(project) {
    const fs = project.getFileSystem();
    const workingDir = project.getRootDir();
    const { fluentDir } = project.getConfig();
    const logger = project.getLogger();
    const proj = new sdk_build_core_1.ts.Project({
        fileSystem: new sdk_build_core_1.TsMorphFileSystemWrapper(fs),
        compilerOptions: {
            allowJs: true,
        },
    });
    //Get all js files and inspect them to match against potential script includes
    const glob = sdk_build_core_1.path.normalize(sdk_build_core_1.path.join(workingDir, `${fluentDir}/**/*.js`));
    logger.info(`Searching files for script include usages at path: ${glob}`);
    const addedFiles = proj.addSourceFilesAtPaths(glob);
    logger.debug(`Found ${addedFiles.length} javascript files to inspect`);
    const namespaces = new Set();
    addedFiles.forEach((file) => {
        logger.debug(`inspecting script file: ${file.compilerNode.fileName}`);
        const accessExpressions = file.getDescendantsOfKind(sdk_build_core_1.ts.SyntaxKind.PropertyAccessExpression);
        accessExpressions.forEach((ae) => {
            const identifiers = ae.getChildrenOfKind(sdk_build_core_1.ts.SyntaxKind.Identifier);
            //only care about scripts with namespaces ie (global.Foo, sn_thing.foo)
            if (identifiers.length < 2) {
                return;
            }
            const [first, second] = identifiers;
            namespaces.add(`${first.getText()}.${second.getText()}`);
        });
        const newExpressions = file.getDescendantsOfKind(sdk_build_core_1.ts.SyntaxKind.NewExpression);
        newExpressions.forEach((ne) => {
            const identifiers = ne.getChildrenOfKind(sdk_build_core_1.ts.SyntaxKind.Identifier);
            if (identifiers.length < 1) {
                return;
            }
            namespaces.add(identifiers[0].getText());
        });
        logger.debug(`found expressions: ${Array.from(namespaces.values()).join(', ')}`);
    });
    return namespaces;
}
function getScriptIncludeDeclarationContent(siGroups, scope) {
    const project = new sdk_build_core_1.ts.Project({ useInMemoryFileSystem: true });
    return Object.entries(siGroups).reduce((acc, [group, si]) => {
        const sameScope = group === scope;
        if (!sameScope) {
            acc += `declare namespace ${group} {\n`;
        }
        acc += `${si
            .map((s) => {
            const sf = project.createSourceFile(`${s.id}.d.ts`, s.script, { overwrite: true });
            const cd = sf.getFirstDescendantByKind(sdk_build_core_1.ts.SyntaxKind.ClassDeclaration);
            if (!cd) {
                return s.script;
            }
            const methods = cd.getMethods();
            methods.forEach((method) => {
                method.getParameters().forEach((param) => {
                    if (!param.hasQuestionToken()) {
                        param.setHasQuestionToken(true);
                    }
                });
            });
            const text = sf.getText(true);
            project.removeSourceFile(sf);
            return text;
        })
            .join('\n\n')}\n`;
        if (!sameScope) {
            acc += `}\n`;
        }
        return acc;
    }, '//Generated by ServiceNow SDK\n\ndeclare const Class: any\n\n');
}
//# sourceMappingURL=types-generation.js.map