import { GUID } from '@servicenow/sdk-build-core'
import memfs from 'memfs'
import { createConsoleLogger, NowConfig, type FileSystem } from '@servicenow/sdk-build-core'
import { Orchestrator, Project } from '../../src'
import { MockConnector } from './mock-connector'

describe('Orchestrator.types Test Suite', () => {
    const logger = createConsoleLogger()

    test('types', async () => {
        const vol = memfs.Volume.fromJSON({
            '/src/fluent/si.server.js': `function sample() { global.JSUtil(); }`,
        })
        const fs = memfs.createFsFromVolume(vol)

        const project = new Project({
            fileSystem: fs as FileSystem,
            logger,
            rootDir: '/',
            config: NowConfig.parse({ scope: 'x_test', scopeId: GUID() }, logger),
        })

        const orchestrator = new Orchestrator(
            project,
            new MockConnector({
                syntaxEditorCompletionDefinitions: () => Promise.resolve('declare class GlideScopedEvaluator { }'),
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

        await expect(orchestrator.types()).resolves.not.toThrow()

        const clientFile = fs.readFileSync('/@types/servicenow/glide.client.d.ts', 'utf-8')
        expect(clientFile).toBeDefined()
        expect(clientFile).toContain('g_form')

        const serverFile = fs.readFileSync('/@types/servicenow/glide.server.d.ts', 'utf-8')
        expect(serverFile).toBeDefined()
        expect(serverFile).toContain('GlideScopedEvaluator')

        const scriptIncludeFile = fs.readFileSync('/@types/servicenow/script-includes.server.d.ts', 'utf-8')
        expect(scriptIncludeFile).toBeDefined()
        expect(scriptIncludeFile).toContain('JSUtil')
    })
})
