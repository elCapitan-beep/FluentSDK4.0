"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobStack = void 0;
const package_json_1 = require("./support/package-json");
const resolver_1 = require("./support/resolver");
const getVersion = (realPkgJson) => realPkgJson?.packageJson['version'] || package_json_1.FALLBACK_VERSION;
class JobStack {
    rollUpFS;
    // Used for keeping track of what dependencies need to be built and which ones have alread been built
    currentJobs = [];
    finishedJobs = [];
    stagedJobs = [];
    constructor(rollUpFS) {
        this.rollUpFS = rollUpFS;
    }
    // Callback for adding a dependency to our job list as we see new imports
    pushJob(addedDep) {
        this.stagedJobs.push(addedDep);
    }
    hasJobsInQueue() {
        return this.currentJobs.length > 0 || this.stagedJobs.length > 0;
    }
    async processStagedJobs() {
        while (this.stagedJobs.length > 0) {
            const addedDep = this.stagedJobs.shift();
            if (addedDep) {
                const { dependencyId = '', ...rest } = addedDep;
                const EXTERNAL_SUFFIX = '?commonjs-external';
                /**
                 * The below condition ignores "injected modules" which are basically shims used for interop between esm <-> cjs
                 * Sample input (js-doc):
                 * dependencyId: "array-back",
                 * moduleRoot: "path_to_node_modules/jsdoc"
                 * importer: "\0array-back?commonjs-external"
                 * subPaths: ["."]
                 */
                if (rest.importer?.endsWith(EXTERNAL_SUFFIX)) {
                    continue;
                }
                const realPkgJson = await (0, resolver_1.getRealPkgJson)(dependencyId, rest.importer || rest.moduleRoot, this.rollUpFS);
                const version = getVersion(realPkgJson);
                // Make sure to allow building new entries for existing dependencies
                const entryList = rest.subPaths?.length ? rest.subPaths : [package_json_1.DEFAULT_EXPORTS_DIR];
                const buildableEntries = entryList
                    .map((s) => `${dependencyId}/${version}/${s}`)
                    // If every entry we want to build is spoken for, the list will be empty
                    .filter((be) => !this.finishedJobs.includes(be));
                if (buildableEntries.length > 0) {
                    const idx = this.currentJobs.findIndex((e) => e.dependencyId === dependencyId && e.version === version);
                    if (idx > -1 && this.currentJobs[idx]) {
                        this.currentJobs[idx] = {
                            ...this.currentJobs[idx],
                            subPaths: [...(this.currentJobs[idx]?.subPaths || []), ...(rest.subPaths || [])],
                        };
                    }
                    else {
                        this.currentJobs.push({ ...addedDep, version });
                    }
                    this.finishedJobs.push(...buildableEntries);
                }
            }
        }
    }
    async popJob() {
        await this.processStagedJobs();
        return this.currentJobs.pop();
    }
}
exports.JobStack = JobStack;
//# sourceMappingURL=build-queue.js.map