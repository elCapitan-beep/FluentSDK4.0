import type { InputPluginOption } from "rollup";
import reactPlugins from "./react-plugins";

interface ServicenowFrontEndPluginsOptions {
  type?: "react";
  scope: string;
  rootDir: string;
  registerExplicitId: (
    table: string,
    key: string | number,
    guidOverride?: string,
  ) => string;
  dev?: boolean;
}

export const servicenowFrontEndPlugins = ({
  type = "react",
  scope,
  rootDir,
  registerExplicitId,
  dev = false,
}: ServicenowFrontEndPluginsOptions): InputPluginOption => {
  switch (type) {
    case "react": {
      return reactPlugins({
        scope,
        rootDir,
        registerExplicitId,
        preserveSrc: dev,
        noSelfClosingTags: dev,
        preserveSourceMapUrl: dev,
      });
    }
    default: {
      return [];
    }
  }
};
