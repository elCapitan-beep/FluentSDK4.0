import {
  rollup as bareRollup,
  RollupBuild,
  InputOptions,
  OutputOptions,
  InputPluginOption,
} from "rollup";
import { FileSystem } from "@servicenow/sdk-build-core";
import fluentToRollupfs from "./fluent-to-rollupfs";
import { RollupFsAdapter } from "./rollup-fs-adapter";
import { IsomorphicRollupFs } from "../fs-iface";
import webFsLoader from "../web-fs-loader";
import { isBrowserOrWorkerEnvironment } from "../utils/browser";

interface InputOptionsWithFluent extends Omit<InputOptions, "fs"> {
  fs: FileSystem;
}
interface RollupOptions extends InputOptionsWithFluent {
  // This is included for compatibility with config files but ignored by rollup.rollup
  output?: OutputOptions | OutputOptions[];
}

declare global {
  var __rollupFs: IsomorphicRollupFs | undefined;
}

const invokeRollup = (options: RollupOptions): Promise<RollupBuild> => {
  const rollupFs = fluentToRollupfs(options.fs);
  /**
   * Creates a global that's accessible to all other plugins that we know of
   * that can use our passed in filesystem.
   */
  globalThis.__rollupFs = new RollupFsAdapter(options.fs);
  // If we're running in the browser, add the fs loader as a plugin (should be the last plugin)
  if (isBrowserOrWorkerEnvironment()) {
    let plugins: InputPluginOption = [];
    if (Array.isArray(options.plugins)) {
      plugins = options.plugins;
    } else if (options.plugins) {
      plugins = [options.plugins];
    }
    plugins.push(webFsLoader());
  }

  return bareRollup({
    ...options,
    fs: rollupFs,
  });
};

export const rollup = (options: RollupOptions): Promise<RollupBuild> => {
  return invokeRollup(options);
};

export { defineConfig, VERSION, watch } from "rollup";
