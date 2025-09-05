import type { ResolveIdResult, Plugin as RollupPlugin } from "rollup";

export default function plugin(): RollupPlugin {
  return {
    name: "seismic",
    version: "1.0.0",

    async resolveId(importer: string): Promise<ResolveIdResult> {
      const match = /^@(?:servicenow|devsnc)\/(.+)$/.test(importer);
      if (match) {
        const resolvedPath = `/uxasset/externals/${importer}/index.jsdbx`;
        return {
          id: resolvedPath,
          external: true,
          resolvedBy: "seismic",
        };
      }
      return null;
    },
  };
}
