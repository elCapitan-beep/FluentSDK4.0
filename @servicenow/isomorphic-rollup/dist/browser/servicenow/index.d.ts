import type { InputPluginOption } from "rollup";
interface ServicenowFrontEndPluginsOptions {
    type?: "react";
    scope: string;
    rootDir: string;
    registerExplicitId: (table: string, key: string | number, guidOverride?: string) => string;
    dev?: boolean;
}
export declare const servicenowFrontEndPlugins: ({ type, scope, rootDir, registerExplicitId, dev, }: ServicenowFrontEndPluginsOptions) => InputPluginOption;
export {};
