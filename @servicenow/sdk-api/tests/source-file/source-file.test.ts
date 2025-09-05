import { path } from '@servicenow/sdk-build-core'
import { Project } from '../../src'
import { rmSync } from 'fs'

describe('SourceFile tests', () => {
    const baseDir = path.join(__dirname, 'sourcefile_tests')
    const randomString = () => Math.random().toString(36).substring(2)
    const createFolderName = () => path.join(baseDir, randomString())

    afterAll(() => {
        rmSync(baseDir, { recursive: true, force: true })
    })

    test(`does not format non .ts files, such as .css files`, async () => {
        const rootDir = createFolderName()
        const project = new Project({
            rootDir,
            packageJson: { name: 'test', version: '1.0.0' },
            config: { scope: 'x_test', scopeId: '12345' },
        })

        const css = `.my-class {
    background: red;
}
`
        const cssFile = project.addFile({ path: 'src/fluent/generated/my-widget.css', content: css })
        project.save()
        cssFile.reload()

        expect(cssFile.getContent()).toEqual(css)
    })
})
