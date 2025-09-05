import type { DependencyNode, RepackOptions } from '@servicenow/sdk-repack';
export declare const REPACK_OUTPUT_DIR: string;
export declare class RepackService {
    private repack;
    private logger;
    private fs;
    private workingDir;
    private constructor();
    static create(logger: RepackOptions['logger'], fs: RepackOptions['fs'], workingDir: RepackOptions['workingDir']): Promise<RepackService>;
    execute(input: Omit<RepackOptions, 'logger' | 'fs' | 'workingDir'>): Promise<DependencyNode[] | undefined>;
    getResolvedDepDetails(dependency: string): Promise<{
        name: any;
        version: any;
    }>;
}
