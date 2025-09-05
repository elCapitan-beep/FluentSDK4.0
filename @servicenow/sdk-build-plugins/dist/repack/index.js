"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RepackService = exports.REPACK_OUTPUT_DIR = void 0;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
exports.REPACK_OUTPUT_DIR = sdk_build_core_1.path.join('.now', '.output');
class RepackService {
    repack;
    logger;
    fs;
    workingDir;
    constructor(repack, logger, fs, workingDir) {
        this.repack = repack;
        this.logger = logger;
        this.fs = fs;
        this.workingDir = workingDir;
    }
    static async create(logger, fs, workingDir) {
        const repack = await import('@servicenow/sdk-repack');
        return new RepackService(repack, logger, fs, workingDir);
    }
    async execute(input) {
        return this.repack.build({
            ...input,
            logger: this.logger,
            fs: this.fs,
            workingDir: this.workingDir,
            outputDir: exports.REPACK_OUTPUT_DIR,
        });
    }
    async getResolvedDepDetails(dependency) {
        return this.repack.getPkgInfo({
            dependencyName: dependency,
            workingDir: this.workingDir,
            fs: this.fs,
            logger: this.logger,
        });
    }
}
exports.RepackService = RepackService;
//# sourceMappingURL=index.js.map