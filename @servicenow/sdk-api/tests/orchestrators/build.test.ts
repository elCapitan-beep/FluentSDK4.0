import { Orchestrator, Project } from '../../src'
import { FileSystem, unzipAppPackage, path, type Logger } from '@servicenow/sdk-build-core'
import memfs from 'memfs'
import * as fs from 'fs'

function loadNodeModules(directories: { from: string; to: string }[], vol: memfs.Volume) {
    function copyRecursive(srcDir: string, destDir: string) {
        if (destDir.endsWith('/node_modules')) {
            return
        }

        if (!fs.existsSync(srcDir)) {
            return
        }
        if (!vol.existsSync(destDir)) {
            vol.mkdirSync(destDir, { recursive: true })
        }

        for (const entry of fs.readdirSync(srcDir)) {
            const srcPath = path.join(srcDir, entry)
            const destPath = path.join(destDir, entry)
            const stat = fs.statSync(srcPath)
            if (stat.isDirectory()) {
                copyRecursive(srcPath, destPath)
            } else if (stat.isFile()) {
                const data = fs.readFileSync(srcPath)
                vol.writeFileSync(destPath, data)
            }
        }
    }

    directories.forEach((directory) => {
        const srcDir = path.join(__dirname, directory.from)
        copyRecursive(srcDir, directory.to)
    })
}

function loadsdkNodeModules(volume: memfs.Volume) {
    loadNodeModules(
        [
            { from: '../../../sdk', to: '/node_modules/@servicenow/sdk' },
            { from: '../../../core', to: '/node_modules/@servicenow/sdk-core' },
            { from: '../../../api', to: '/node_modules/@servicenow/sdk-api' },
        ],
        volume
    )
}

function createProject(options?: { workingDir?: string; loadNodeModules?: boolean; logger?: Logger }): Project {
    const volume = new memfs.Volume()
    if (loadNodeModules) {
        loadsdkNodeModules(volume)
    }

    const fileSystem = memfs.createFsFromVolume(volume) as FileSystem
    // Create a new project with an in-memory file system
    return new Project({
        fileSystem,
        logger: options?.logger || console,
        rootDir: options?.workingDir || '/',
        config: {
            scope: 'x_snc_test',
            scopeId: 'aaaa1111bbbb2222cccc3333dddd4444',
            clientDir: '', //TODO: Fix the dynamic import issue
        },
        packageJson: {
            name: 'x_snc_test',
            version: '1.0.0',
        },
    })
}

describe('Build', () => {
    describe('build', () => {
        test('should build project successfully without errors', async () => {
            const project = createProject({ loadNodeModules: true })
            const config = project.getConfig()
            const pj = path.join(project.getRootDir(), config.fluentDir, 'test.now.ts')
            project.addFile({
                path: pj,
                content: `import { Record } from '@servicenow/sdk/core'
                
                Record({
                    $id: Now.ID['44ccb790d721020092610eca5e61030e'],
                    table: 'x_snc_testapp_demo',
                    data: {
                        active: false,
                        description: 'Demo data for the transform test',
                        category: 'one',
                        price: 100.34,
                        },
                    })`,
            })
            project.save()

            const orchestrator = new Orchestrator(project)

            try {
                const { success } = await orchestrator.build({ frozenKeys: false })
                expect(success).toBe(true)
            } catch (e) {
                fail(`Expected promise to resolve but it rejected with: ${e}`)
            }
        })

        test('should throw error if frozenKeys is true and keys file is out-of-date', async () => {
            const project = createProject({ loadNodeModules: true })
            const config = project.getConfig()
            const pj = path.join(project.getRootDir(), config.fluentDir, 'test.now.ts')
            project.addFile({
                path: pj,
                content: `import { Record } from '@servicenow/sdk/core'
                
                Record({
                    $id: Now.ID['44ccb790d721020092610eca5e61030e'],
                    table: 'x_snc_testapp_demo',
                    data: {
                        active: false,
                        description: 'Demo data for the transform test',
                        category: 'one',
                        price: 100.34,
                        },
                    })`,
            })
            project.save()

            const orchestrator = new Orchestrator(project)

            await expect(orchestrator.build({ frozenKeys: true })).rejects.toThrow()
        })
    })

    describe('Diagnostics', () => {
        test('should fail if there are diagnostic errors', async () => {
            const project = createProject({ loadNodeModules: true })
            const config = project.getConfig()
            project.addFile({
                path: path.join(project.getRootDir(), config.fluentDir, 'test.now.ts'),
                content: `import { Table, Record, StringColumn } from '@servicenow/sdk/core'
                
                export const x_snc_test_app_demo = Table({
                    name: 'x_snc_test_app_demo',
                    schema: {
                        name: StringColumn({})
                    }
                })

                Record({
                    $id: Now.ID['44ccb790d721020092610eca5e61030e'],
                    table: 'x_snc_test_app_demo',
                    data: {
                        name: 0,
                    },
                })`,
            })

            const orchestrator = new Orchestrator(project)

            const result = await orchestrator.build({ frozenKeys: false })
            expect(result.success).toBe(false)

            const errors = project.getDiagnosticsService().getErrors()
            expect(errors).toHaveLength(1)
            expect(errors[0].message).toBe("Type 'number' is not assignable to type 'string'.")
        })

        test('should capture module diagnostics', async () => {
            const errorLogs: string[] = []
            const project = createProject({
                loadNodeModules: true,
                logger: { ...console, error: (message: string) => errorLogs.push(message) },
            })
            const config = project.getConfig()
            project.addFile({
                path: path.join(project.getRootDir(), config.serverModulesDir, 'script.ts'),
                content: `
export function execute() {
    callAnother(1)
}

function callAnother(x: string) { return x}
`,
            })
            project.addFile({
                path: path.join(project.getRootDir(), config.fluentDir, 'test.now.ts'),
                content: `import { BusinessRule } from '@servicenow/sdk/core'
                import { execute } from '../server/script.js'
                
                BusinessRule({
                    $id: Now.ID['br0'],
                    name: 'CoolBR',
                    table: 'incident',
                    action: ['update', 'insert'],
                    script: execute,
                    when: 'before',
                })
                `,
            })

            const orchestrator = new Orchestrator(project)

            const result = await orchestrator.build({ frozenKeys: false })
            expect(result.success).toBe(false)

            expect(errorLogs).toHaveLength(2)
            expect(errorLogs[0]).toContain("Argument of type 'number' is not assignable to parameter of type 'string'.")
        })

        test('Should print diagnostics for all files', async () => {
            const errors: string[] = []
            const project = new Project({
                config: { clientDir: '' },
                logger: { ...console, error: (e) => errors.push(e instanceof Error ? e.message : e) },
            })

            project.addFile({
                path: 'src/fluent/one.now.ts',
                content: `import { Record } from '@servicenow/sdk/core'`,
            })

            project.addFile({
                path: 'src/fluent/two.now.ts',
                content: `import { Record } from '@servicenow/sdk/core'`,
            })

            await new Orchestrator(project).build()

            expect(errors[0]).toMatch("'Record' is declared but its value is never read.")
            expect(errors[1]).toMatch("'Record' is declared but its value is never read.")
            expect(errors[2]).toMatch(`Found 2 diagnostic error(s) while building the project.`)
            expect(errors).toHaveLength(3)
        })
    })

    describe('clean', () => {
        test('should remove appOutputDir, packOutputDir, and staticContentDir', () => {
            const project = createProject()
            const orchestrator = new Orchestrator(project)

            const fs = project.getFileSystem()
            const config = project.getConfig()
            const rootDir = project.getRootDir()
            const appOutputDir = path.join(rootDir, config.appOutputDir)
            const packOutputDir = path.join(rootDir, config.packOutputDir)
            const staticContentDir = path.join(rootDir, config.staticContentDir)

            FileSystem.ensureDirSync(fs, appOutputDir)
            FileSystem.ensureDirSync(fs, packOutputDir)
            FileSystem.ensureDirSync(fs, staticContentDir)

            orchestrator.clean()

            expect(FileSystem.existsSync(fs, appOutputDir)).toBeFalsy()
            expect(FileSystem.existsSync(fs, packOutputDir)).toBeFalsy()
            expect(FileSystem.existsSync(fs, staticContentDir)).toBeFalsy()
        })
    })

    describe('pack', () => {
        test('should pack directory', async () => {
            const project = createProject()
            const workingDir = project.getRootDir()
            const config = project.getConfig()

            const fs = project.getFileSystem()
            const outputDir = path.join(workingDir, config.appOutputDir)
            fs.mkdirSync(path.join(outputDir, 'subfolder', 'level2'), { recursive: true })
            fs.writeFileSync(path.join(outputDir, 'test1.xml'), '<xmltest>test file content1</xmltest>')
            fs.writeFileSync(path.join(outputDir, 'test2.xml'), '<xmltest>test file content2</xmltest>')
            fs.writeFileSync(path.join(outputDir, 'test3.xml'), '<xmltest>test file content3</xmltest>')
            fs.writeFileSync(path.join(outputDir, 'subfolder', 'testsub1.xml'), '<xmltest>test file content3</xmltest>')
            fs.writeFileSync(
                path.join(outputDir, 'subfolder', 'level2', 'testsub2.xml'),
                '<xmltest>test file content3</xmltest>'
            )

            const orchestrator = new Orchestrator(project)
            const output = await orchestrator.pack()

            expect(output.endsWith('.zip')).toBe(true)

            const fileSystem = project.getFileSystem()

            await unzipAppPackage(fileSystem, output, '/unzip')

            expect(FileSystem.existsSync(fileSystem, '/unzip/test1.xml')).toBeTruthy()
            expect(FileSystem.existsSync(fileSystem, '/unzip/test2.xml')).toBeTruthy()
            expect(FileSystem.existsSync(fileSystem, '/unzip/test3.xml')).toBeTruthy()
            expect(FileSystem.existsSync(fileSystem, '/unzip/subfolder/testsub1.xml')).toBeTruthy()
            expect(FileSystem.existsSync(fileSystem, '/unzip/subfolder/level2/testsub2.xml')).toBeTruthy()
        })
    })
})
