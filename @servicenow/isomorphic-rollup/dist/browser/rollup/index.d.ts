import { RollupBuild, InputOptions, OutputOptions } from "rollup";
import { FileSystem } from "@servicenow/sdk-build-core";
import { IsomorphicRollupFs } from "../fs-iface";
interface InputOptionsWithFluent extends Omit<InputOptions, "fs"> {
    fs: FileSystem;
}
interface RollupOptions extends InputOptionsWithFluent {
    output?: OutputOptions | OutputOptions[];
}
declare global {
    var __rollupFs: IsomorphicRollupFs | undefined;
}
export declare const rollup: (options: RollupOptions) => Promise<RollupBuild>;
export { defineConfig, VERSION, watch } from "rollup";
