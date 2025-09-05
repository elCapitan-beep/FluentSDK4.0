import {
    type FileSystem,
    type Logger,
    path as pathModule,
    Plugin,
    type ObjectShape,
    Shape,
} from '@servicenow/sdk-build-core'
import { RepackService } from './repack'
import { JsonFileShape } from './json-plugin'

export const PackageJsonPlugin = Plugin.create({
    name: 'PackageJsonPlugin',
    shapes: [
        {
            shape: JsonFileShape,
            async toRecord(file, { config, packageJson, project, factory, fs, logger }) {
                if (file.getBaseName() !== 'package.json') {
                    return { success: false }
                }

                const relativePath = pathModule.relative(project.getRootDir(), file.getPath())
                const sysModulePath = pathModule.join(config.scope, packageJson.name, packageJson.version, relativePath)

                const sbomRecord = factory.createRecord({
                    source: file,
                    table: 'sys_module',
                    explicitId: 'bom_json',
                    properties: {
                        path: pathModule.join(config.scope, packageJson.name, packageJson.version, 'bom.json'),
                        external_source: false,
                    },
                })

                return {
                    success: true,
                    value: factory
                        .createRecord({
                            source: file,
                            table: 'sys_module',
                            explicitId: relativePath.replaceAll(/[./\\]/g, '_'),
                            properties: {
                                // Module resolution at runtime requires this format
                                path: sysModulePath,
                                content: Shape.from(
                                    file,
                                    await fixDependencyVersion(file.getJson(), {
                                        fs,
                                        logger,
                                        rootDir: project.getRootDir(),
                                    })
                                )
                                    .asString()
                                    .withContentType('cdata'),
                                external_source: false,
                                sys_name: sysModulePath,
                            },
                        })
                        .with(sbomRecord),
                }
            },
        },
    ],
})

async function fixDependencyVersion(json: ObjectShape, context: { fs: FileSystem; logger: Logger; rootDir: string }) {
    const deps = json.get('dependencies').ifObject()
    if (!deps) {
        return JSON.stringify(json.getValue(), null, 2)
    }

    const repack = await RepackService.create(context.logger, context.fs, context.rootDir)
    const resolvedDeps = {}
    for (const dep of deps.keys()) {
        const { name, version } = await repack.getResolvedDepDetails(dep)
        resolvedDeps[name] = version
    }

    return JSON.stringify(
        {
            ...json.getValue(),
            dependencies: resolvedDeps,
        },
        null,
        2
    )
}
