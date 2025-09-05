import type { Project } from '../project'
import { servicenowFrontEndPlugins, rollup, glob } from '@servicenow/isomorphic-rollup'
import { path, FileSystem } from '@servicenow/sdk-build-core'

export async function defaultUiBuild({ project }: { project: Project }): Promise<void> {
    const fs = project.getFileSystem()
    const config = project.getConfig()
    const logger = project.getLogger()
    const rootDir = project.getRootDir()
    const clientDir = path.join(rootDir, config.clientDir)
    const registerExplicitId = project.registerExplicitId.bind(project)

    if (!FileSystem.existsSync(fs, clientDir)) {
        logger.debug(`No client files in ${clientDir} found, skipping UI build.`)
        return
    }

    const htmlFilePattern = path.join('**', '*.html')
    const htmlFiles = await glob(htmlFilePattern, { cwd: clientDir, fs })
    if (!htmlFiles.length) {
        logger.warn(`No HTML files found in ${clientDir}, skipping UI build.`)
        return
    }

    const staticContentDir = path.join(rootDir, config.staticContentDir)
    fs.rmSync(staticContentDir, { recursive: true, force: true })

    const rollupBundle = await rollup({
        fs,
        input: path.join(clientDir, '**', '*.html'),
        plugins: servicenowFrontEndPlugins({ scope: config.scope, rootDir: clientDir, registerExplicitId }),
    })
    const rollupOutput = await rollupBundle.write({
        dir: staticContentDir,
        sourcemap: true,
    })
    rollupOutput.output.forEach((file) => {
        if (file.type === 'asset') {
            logger.info(`Bundled asset: ${file.fileName} (${file.source.length} bytes)`)
        } else if (file.type === 'chunk') {
            logger.info(`Bundled chunk: ${file.fileName} (${file.code.length} bytes)`)
        }
    })
}
