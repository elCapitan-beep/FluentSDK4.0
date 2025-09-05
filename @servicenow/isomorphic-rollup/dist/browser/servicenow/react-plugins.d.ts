import type { InputPluginOption } from "rollup";
interface ReactPluginsOptions {
    scope: string;
    rootDir: string;
    registerExplicitId: (table: string, key: string | number, guidOverride?: string) => string;
    preserveSrc?: boolean;
    noSelfClosingTags?: boolean;
    preserveSourceMapUrl?: boolean;
}
declare const _default: ({ scope, rootDir, registerExplicitId, preserveSrc, noSelfClosingTags, preserveSourceMapUrl, }: ReactPluginsOptions) => InputPluginOption;
export default _default;
