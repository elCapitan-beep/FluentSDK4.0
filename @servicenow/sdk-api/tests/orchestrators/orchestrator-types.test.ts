import memfs from 'memfs'
import { createConsoleLogger, NowConfig, FileSystem, GUID } from '@servicenow/sdk-build-core'
import { Orchestrator, Project } from '../../src'
import { MockConnector } from './mock-connector'
// eslint-disable-next-line no-restricted-imports

describe('Orchestrator.types Test Suite', () => {
    const logger = createConsoleLogger()

    test('downloads d.ts script definition files', async () => {
        const vol = new memfs.Volume()
        const fs = memfs.createFsFromVolume(vol) as FileSystem

        const project = new Project({
            fileSystem: fs as FileSystem,
            logger,
            rootDir: '/',
            config: NowConfig.parse({ scope: 'x_test', scopeId: GUID() }, logger),
        })

        const orchestrator = new Orchestrator(
            project,
            new MockConnector({
                syntaxEditorCompletionDefinitions: () => Promise.resolve(`declare class GlideRecord {}`),
                syntaxEditorCacheScriptIncludes: () => Promise.resolve({}),
            })
        )

        await orchestrator.types()

        const config = project.getConfig()

        const { typesDir } = config
        const serverDts = project.resolvePath(typesDir, 'glide.server.d.ts')
        expect(FileSystem.existsSync(fs, serverDts)).toBeTruthy()
        const clientFile = fs.readFileSync(serverDts, { encoding: 'utf-8' })
        expect(clientFile).toBeDefined()
        expect(clientFile).toContain('declare class GlideRecord {}')

        const clientDts = project.resolvePath(typesDir, 'glide.client.d.ts')
        expect(FileSystem.existsSync(fs, clientDts)).toBeTruthy()
        const clientFileContent = fs.readFileSync(clientDts, { encoding: 'utf-8' })
        expect(clientFileContent).toBeDefined()
        expect(clientFileContent).toContain('g_form')
    })

    test('downlods server script include definitions', async () => {
        const vol = memfs.Volume.fromJSON({
            '/src/fluent/si.server.js': `function sample() { global.JSUtil(); }`,
        })
        const fs = memfs.createFsFromVolume(vol) as FileSystem

        const project = new Project({
            fileSystem: fs as FileSystem,
            logger,
            rootDir: '/',
            config: NowConfig.parse({ scope: 'x_test', scopeId: GUID() }, logger),
        })

        const orchestrator = new Orchestrator(
            project,
            new MockConnector({
                syntaxEditorCompletionDefinitions: () => Promise.resolve(`declare class GlideRecord {}`),
                syntaxEditorCacheScriptIncludes: () =>
                    Promise.resolve({
                        'global.JSUtil': '1e2e4e24c1af42bea7f0c0f9fa40fbeb',
                    }),
                syntaxEditorDefinitionsScriptIncludes: () =>
                    Promise.resolve({
                        '1e2e4e24c1af42bea7f0c0f9fa40fbeb': 'declare class JSUtil{  }',
                    }),
            })
        )

        await orchestrator.types()

        const config = project.getConfig()

        const { typesDir } = config

        const serverDts = project.resolvePath(typesDir, 'script-includes.server.d.ts')
        expect(FileSystem.existsSync(fs, serverDts)).toBeTruthy()
        const serverFileContent = fs.readFileSync(serverDts, { encoding: 'utf-8' })
        expect(serverFileContent).toBeDefined()
        expect(serverFileContent).toContain('JSUtil')
    })
})
