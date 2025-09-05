import { path } from '@servicenow/sdk-build-core'
import type { DependencyNode, RepackOptions } from '@servicenow/sdk-repack'

export const REPACK_OUTPUT_DIR = path.join('.now', '.output')

export class RepackService {
    private constructor(
        private repack: typeof import('@servicenow/sdk-repack'),
        private logger: RepackOptions['logger'],
        private fs: RepackOptions['fs'],
        private workingDir: RepackOptions['workingDir']
    ) {}

    static async create(
        logger: RepackOptions['logger'],
        fs: RepackOptions['fs'],
        workingDir: RepackOptions['workingDir']
    ) {
        const repack = await import('@servicenow/sdk-repack')
        return new RepackService(repack, logger, fs, workingDir)
    }

    async execute(input: Omit<RepackOptions, 'logger' | 'fs' | 'workingDir'>): Promise<DependencyNode[] | undefined> {
        return this.repack.build({
            ...input,
            logger: this.logger!,
            fs: this.fs,
            workingDir: this.workingDir,
            outputDir: REPACK_OUTPUT_DIR,
        })
    }

    async getResolvedDepDetails(dependency: string) {
        return this.repack.getPkgInfo({
            dependencyName: dependency,
            workingDir: this.workingDir,
            fs: this.fs,
            logger: this.logger!,
        })
    }
}
