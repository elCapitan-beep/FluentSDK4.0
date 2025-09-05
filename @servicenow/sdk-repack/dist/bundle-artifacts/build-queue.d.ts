import type { RollupFs } from './file-system-adapter/rollup-fs-adapter';
import type { Dependency, ResolvedDependency } from './types';
export declare class JobStack {
    private readonly rollUpFS;
    private currentJobs;
    private finishedJobs;
    private stagedJobs;
    constructor(rollUpFS: RollupFs);
    pushJob(addedDep: Dependency): void;
    hasJobsInQueue(): boolean;
    private processStagedJobs;
    popJob(): Promise<ResolvedDependency | undefined>;
}
