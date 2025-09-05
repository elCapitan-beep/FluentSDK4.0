import type { InputPluginOption } from "rollup";
import path from "path";
import {
  minify,
  uiPage,
  sass,
  seismic,
  json,
  swc,
  replace,
  commonjs,
  nodeResolve,
  url,
  header,
  sourcemapUrl,
  outputOptions,
  cssUrl,
} from "../index";

const extractQueryParams = (url: string) => {
  const match = url.match(/(\?.*)/);
  return match ? match[1] : "";
};

interface ReactPluginsOptions {
  scope: string;
  rootDir: string;
  registerExplicitId: (
    table: string,
    key: string | number,
    guidOverride?: string,
  ) => string;
  preserveSrc?: boolean;
  noSelfClosingTags?: boolean;
  preserveSourceMapUrl?: boolean;
}

export default ({
  scope,
  rootDir,
  registerExplicitId,
  preserveSrc = false,
  noSelfClosingTags = false,
  preserveSourceMapUrl = false,
}: ReactPluginsOptions): InputPluginOption => {
  return [
    !preserveSrc &&
      outputOptions((rawOptions) => {
        const entryFileNames = "[name].jsdbx";
        const chunkFileNames = "[name]-[hash].jsdbx";
        if (Array.isArray(rawOptions)) {
          for (const output of rawOptions) {
            output.entryFileNames = entryFileNames;
            output.chunkFileNames = chunkFileNames;
          }
        } else {
          rawOptions.entryFileNames = entryFileNames;
          rawOptions.chunkFileNames = chunkFileNames;
        }
        return rawOptions;
      }),
    uiPage({
      rootDir,
      serializerOptions: noSelfClosingTags ? { selfClosingTags: false } : {},
      entryPath(entry: string, { fullPath }: { fullPath: string }) {
        const entryWithoutQueryParams = entry.replace(/\?.+/, "");
        const fullPathWithoutQueryParams = fullPath.replace(/\?.+/, "");
        const normalizedPath = path.normalize(
          entryWithoutQueryParams.replace(/^(?:\.\.\/)+/, ""),
        );
        const ext = path.extname(normalizedPath);
        const outName = normalizedPath.substring(
          0,
          normalizedPath.length - ext.length,
        );
        return {
          [`${outName}`]: fullPathWithoutQueryParams,
        };
      },
      updateSrcPath(originalPath: string, emittedFileName: string): string {
        if (preserveSrc) {
          return emittedFileName;
        }
        const queryParamsFromOriginalPath = extractQueryParams(originalPath);
        const ext = path.extname(emittedFileName);
        const outName = emittedFileName.substring(
          0,
          emittedFileName.length - ext.length,
        );
        return `/uxasset/externals/${scope}/${outName}.jsdbx${queryParamsFromOriginalPath}`;
      },
    }),
    seismic(),
    replace({
      process: "undefined",
      "process.env.NODE_ENV": "'production'",
      preventAssignment: true,
    }),
    url({
      sourceDir: rootDir,
      fileName: "[dirname][name][extname]",
      updateExport: (data: string) => {
        if (preserveSrc || data.startsWith("data:")) {
          return data;
        }
        return path.join(scope, data);
      },
    }),
    json(),
    cssUrl({
      shouldExtract: (_, fileContent, mimeType) => {
        if (mimeType.startsWith("image/") || mimeType.startsWith("font/")) {
          return fileContent.length > 14 * 1024;
        }
        return false;
      },
      getExtractNameAndUrl(url, filePath, mimeType) {
        const relativePath = path.relative(rootDir, filePath);
        if (preserveSrc) {
          return { name: relativePath, url: relativePath };
        }
        if (mimeType.startsWith("image/")) {
          return {
            name: relativePath,
            url: path.join(scope, relativePath),
          };
        }
        if (mimeType.startsWith("font/")) {
          const explicitId = registerExplicitId(
            "sys_ux_theme_asset",
            relativePath,
          );
          return {
            name: relativePath,
            url: `/uxta/${explicitId}.assetx?path=${relativePath}`,
          };
        }
        throw Error(
          `Unexpected mime type ${mimeType} for extracted url ${url}`,
        );
      },
    }),
    sass({
      insert: true,
      shouldExtract(_, fileContent) {
        return fileContent.length > 14 * 1024;
      },
      getExtractNameAndUrl(filePath) {
        const relativePath = path.relative(rootDir, filePath);
        const ext = path.extname(relativePath);
        const relativePathWithoutExt = relativePath.substring(
          0,
          relativePath.length - ext.length,
        );
        const resultRelativePath = `${relativePathWithoutExt}.css`;
        if (preserveSrc) {
          return { name: resultRelativePath, url: resultRelativePath };
        }
        const explicitId = registerExplicitId(
          "sys_ux_theme_asset",
          resultRelativePath,
        );
        return {
          name: resultRelativePath,
          url: `/uxta/${explicitId}.assetx?path=${relativePath}`,
        };
      },
    }),
    nodeResolve({
      preferBuiltins: false,
      browser: true,
      extensions: [
        ".cjs",
        ".mjs",
        ".js",
        ".json",
        ".node",
        ".jsx",
        ".ts",
        ".tsx",
      ],
    }),
    swc({
      swc: {
        jsc: {
          parser: {
            tsx: true,
            syntax: "typescript",
          },
          transform: {
            react: {
              runtime: "automatic",
            },
          },
        },
      },
    }),
    commonjs(),
    minify({ compress: true, mangle: false }),
    // working around issue in UXF where assets ending in index are wrapped with a try-catch breaking import/exports
    header("/*__ESM_BODY_START__*/"),
    !preserveSourceMapUrl &&
      sourcemapUrl({
        replaceUrl: (url) => `${url.replace("dbx", "")}.jsdbx`,
      }),
  ];
};
