import * as z from 'zod';
import { FileSystem } from './fs';
import type { Logger } from './logger';
import { Compiler } from './compiler';
export type NowConfig = z.output<typeof NowConfigSchema>;
export type NowConfigOptions = z.input<typeof NowConfigSchema>;
declare const NowConfigSchema: z.ZodEffects<z.ZodObject<{
    scope: z.ZodString;
    scopeId: z.ZodString;
    name: z.ZodOptional<z.ZodString>;
    serverModulesDir: z.ZodDefault<z.ZodString>;
    modulePaths: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    metadataDir: z.ZodDefault<z.ZodString>;
    fluentDir: z.ZodDefault<z.ZodString>;
    clientDir: z.ZodDefault<z.ZodString>;
    typesDir: z.ZodDefault<z.ZodString>;
    generatedDir: z.ZodDefault<z.ZodString>;
    staticContentDir: z.ZodDefault<z.ZodString>;
    staticContentPaths: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    appOutputDir: z.ZodDefault<z.ZodString>;
    packOutputDir: z.ZodDefault<z.ZodString>;
    npmUpdateCheck: z.ZodDefault<z.ZodUnion<[z.ZodLiteral<false>, z.ZodNumber]>>;
    dependencies: z.ZodOptional<z.ZodObject<{
        applications: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
            tables: z.ZodOptional<z.ZodUnion<[z.ZodArray<z.ZodString, "many">, z.ZodLiteral<"*">]>>;
        }, "strip", z.ZodTypeAny, {
            tables?: string[] | "*" | undefined;
        }, {
            tables?: string[] | "*" | undefined;
        }>>>;
    }, "strip", z.ZodTypeAny, {
        applications?: Record<string, {
            tables?: string[] | "*" | undefined;
        }> | undefined;
    }, {
        applications?: Record<string, {
            tables?: string[] | "*" | undefined;
        }> | undefined;
    }>>;
    ignoreTransformTableList: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    tsconfigPath: z.ZodOptional<z.ZodString>;
    scripts: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    tableOutputFormat: z.ZodDefault<z.ZodEnum<["bootstrap", "component"]>>;
    moduleDir: z.ZodOptional<z.ZodString>;
    compileOutputDir: z.ZodOptional<z.ZodString>;
    sourceDir: z.ZodOptional<z.ZodString>;
    transpiledSourceDir: z.ZodOptional<z.ZodString>;
    active: z.ZodOptional<z.ZodBoolean>;
    accessControls: z.ZodOptional<z.ZodObject<{
        scopedAdministration: z.ZodOptional<z.ZodBoolean>;
        canEditInStudio: z.ZodOptional<z.ZodBoolean>;
        runtimeAccessTracking: z.ZodOptional<z.ZodString>;
        restrictTableAccess: z.ZodOptional<z.ZodBoolean>;
        userRole: z.ZodOptional<z.ZodString>;
        private: z.ZodOptional<z.ZodBoolean>;
        trackable: z.ZodOptional<z.ZodBoolean>;
        uninstallBlocked: z.ZodOptional<z.ZodBoolean>;
        hideOnUI: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        scopedAdministration?: boolean | undefined;
        canEditInStudio?: boolean | undefined;
        runtimeAccessTracking?: string | undefined;
        restrictTableAccess?: boolean | undefined;
        userRole?: string | undefined;
        private?: boolean | undefined;
        trackable?: boolean | undefined;
        uninstallBlocked?: boolean | undefined;
        hideOnUI?: boolean | undefined;
    }, {
        scopedAdministration?: boolean | undefined;
        canEditInStudio?: boolean | undefined;
        runtimeAccessTracking?: string | undefined;
        restrictTableAccess?: boolean | undefined;
        userRole?: string | undefined;
        private?: boolean | undefined;
        trackable?: boolean | undefined;
        uninstallBlocked?: boolean | undefined;
        hideOnUI?: boolean | undefined;
    }>>;
    licensing: z.ZodOptional<z.ZodObject<{
        licensable: z.ZodOptional<z.ZodBoolean>;
        enforceLicense: z.ZodOptional<z.ZodString>;
        licenseModel: z.ZodOptional<z.ZodString>;
        licenseCategory: z.ZodOptional<z.ZodString>;
        subscriptionEntitlement: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        licensable?: boolean | undefined;
        enforceLicense?: string | undefined;
        licenseModel?: string | undefined;
        licenseCategory?: string | undefined;
        subscriptionEntitlement?: string | undefined;
    }, {
        licensable?: boolean | undefined;
        enforceLicense?: string | undefined;
        licenseModel?: string | undefined;
        licenseCategory?: string | undefined;
        subscriptionEntitlement?: string | undefined;
    }>>;
    jsLevel: z.ZodOptional<z.ZodString>;
    menu: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    logo: z.ZodOptional<z.ZodString>;
    guidedSetupGuid: z.ZodOptional<z.ZodString>;
    installedAsDependency: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    scope: string;
    scopeId: string;
    serverModulesDir: string;
    modulePaths: Record<string, string>;
    metadataDir: string;
    fluentDir: string;
    clientDir: string;
    typesDir: string;
    generatedDir: string;
    staticContentDir: string;
    staticContentPaths: Record<string, string>;
    appOutputDir: string;
    packOutputDir: string;
    npmUpdateCheck: number | false;
    ignoreTransformTableList: string[];
    scripts: Record<string, string>;
    tableOutputFormat: "bootstrap" | "component";
    name?: string | undefined;
    dependencies?: {
        applications?: Record<string, {
            tables?: string[] | "*" | undefined;
        }> | undefined;
    } | undefined;
    tsconfigPath?: string | undefined;
    moduleDir?: string | undefined;
    compileOutputDir?: string | undefined;
    sourceDir?: string | undefined;
    transpiledSourceDir?: string | undefined;
    active?: boolean | undefined;
    accessControls?: {
        scopedAdministration?: boolean | undefined;
        canEditInStudio?: boolean | undefined;
        runtimeAccessTracking?: string | undefined;
        restrictTableAccess?: boolean | undefined;
        userRole?: string | undefined;
        private?: boolean | undefined;
        trackable?: boolean | undefined;
        uninstallBlocked?: boolean | undefined;
        hideOnUI?: boolean | undefined;
    } | undefined;
    licensing?: {
        licensable?: boolean | undefined;
        enforceLicense?: string | undefined;
        licenseModel?: string | undefined;
        licenseCategory?: string | undefined;
        subscriptionEntitlement?: string | undefined;
    } | undefined;
    jsLevel?: string | undefined;
    menu?: string | undefined;
    description?: string | undefined;
    logo?: string | undefined;
    guidedSetupGuid?: string | undefined;
    installedAsDependency?: boolean | undefined;
}, {
    scope: string;
    scopeId: string;
    name?: string | undefined;
    serverModulesDir?: string | undefined;
    modulePaths?: Record<string, string> | undefined;
    metadataDir?: string | undefined;
    fluentDir?: string | undefined;
    clientDir?: string | undefined;
    typesDir?: string | undefined;
    generatedDir?: string | undefined;
    staticContentDir?: string | undefined;
    staticContentPaths?: Record<string, string> | undefined;
    appOutputDir?: string | undefined;
    packOutputDir?: string | undefined;
    npmUpdateCheck?: number | false | undefined;
    dependencies?: {
        applications?: Record<string, {
            tables?: string[] | "*" | undefined;
        }> | undefined;
    } | undefined;
    ignoreTransformTableList?: string[] | undefined;
    tsconfigPath?: string | undefined;
    scripts?: Record<string, string> | undefined;
    tableOutputFormat?: "bootstrap" | "component" | undefined;
    moduleDir?: string | undefined;
    compileOutputDir?: string | undefined;
    sourceDir?: string | undefined;
    transpiledSourceDir?: string | undefined;
    active?: boolean | undefined;
    accessControls?: {
        scopedAdministration?: boolean | undefined;
        canEditInStudio?: boolean | undefined;
        runtimeAccessTracking?: string | undefined;
        restrictTableAccess?: boolean | undefined;
        userRole?: string | undefined;
        private?: boolean | undefined;
        trackable?: boolean | undefined;
        uninstallBlocked?: boolean | undefined;
        hideOnUI?: boolean | undefined;
    } | undefined;
    licensing?: {
        licensable?: boolean | undefined;
        enforceLicense?: string | undefined;
        licenseModel?: string | undefined;
        licenseCategory?: string | undefined;
        subscriptionEntitlement?: string | undefined;
    } | undefined;
    jsLevel?: string | undefined;
    menu?: string | undefined;
    description?: string | undefined;
    logo?: string | undefined;
    guidedSetupGuid?: string | undefined;
    installedAsDependency?: boolean | undefined;
}>, {
    scope: string;
    scopeId: string;
    serverModulesDir: string;
    modulePaths: Record<string, string>;
    metadataDir: string;
    fluentDir: string;
    clientDir: string;
    typesDir: string;
    generatedDir: string;
    staticContentDir: string;
    staticContentPaths: Record<string, string>;
    appOutputDir: string;
    packOutputDir: string;
    npmUpdateCheck: number | false;
    ignoreTransformTableList: string[];
    scripts: Record<string, string>;
    tableOutputFormat: "bootstrap" | "component";
    name?: string | undefined;
    dependencies?: {
        applications?: Record<string, {
            tables?: string[] | "*" | undefined;
        }> | undefined;
    } | undefined;
    tsconfigPath?: string | undefined;
    moduleDir?: string | undefined;
    compileOutputDir?: string | undefined;
    sourceDir?: string | undefined;
    transpiledSourceDir?: string | undefined;
    active?: boolean | undefined;
    accessControls?: {
        scopedAdministration?: boolean | undefined;
        canEditInStudio?: boolean | undefined;
        runtimeAccessTracking?: string | undefined;
        restrictTableAccess?: boolean | undefined;
        userRole?: string | undefined;
        private?: boolean | undefined;
        trackable?: boolean | undefined;
        uninstallBlocked?: boolean | undefined;
        hideOnUI?: boolean | undefined;
    } | undefined;
    licensing?: {
        licensable?: boolean | undefined;
        enforceLicense?: string | undefined;
        licenseModel?: string | undefined;
        licenseCategory?: string | undefined;
        subscriptionEntitlement?: string | undefined;
    } | undefined;
    jsLevel?: string | undefined;
    menu?: string | undefined;
    description?: string | undefined;
    logo?: string | undefined;
    guidedSetupGuid?: string | undefined;
    installedAsDependency?: boolean | undefined;
}, {
    scope: string;
    scopeId: string;
    name?: string | undefined;
    serverModulesDir?: string | undefined;
    modulePaths?: Record<string, string> | undefined;
    metadataDir?: string | undefined;
    fluentDir?: string | undefined;
    clientDir?: string | undefined;
    typesDir?: string | undefined;
    generatedDir?: string | undefined;
    staticContentDir?: string | undefined;
    staticContentPaths?: Record<string, string> | undefined;
    appOutputDir?: string | undefined;
    packOutputDir?: string | undefined;
    npmUpdateCheck?: number | false | undefined;
    dependencies?: {
        applications?: Record<string, {
            tables?: string[] | "*" | undefined;
        }> | undefined;
    } | undefined;
    ignoreTransformTableList?: string[] | undefined;
    tsconfigPath?: string | undefined;
    scripts?: Record<string, string> | undefined;
    tableOutputFormat?: "bootstrap" | "component" | undefined;
    moduleDir?: string | undefined;
    compileOutputDir?: string | undefined;
    sourceDir?: string | undefined;
    transpiledSourceDir?: string | undefined;
    active?: boolean | undefined;
    accessControls?: {
        scopedAdministration?: boolean | undefined;
        canEditInStudio?: boolean | undefined;
        runtimeAccessTracking?: string | undefined;
        restrictTableAccess?: boolean | undefined;
        userRole?: string | undefined;
        private?: boolean | undefined;
        trackable?: boolean | undefined;
        uninstallBlocked?: boolean | undefined;
        hideOnUI?: boolean | undefined;
    } | undefined;
    licensing?: {
        licensable?: boolean | undefined;
        enforceLicense?: string | undefined;
        licenseModel?: string | undefined;
        licenseCategory?: string | undefined;
        subscriptionEntitlement?: string | undefined;
    } | undefined;
    jsLevel?: string | undefined;
    menu?: string | undefined;
    description?: string | undefined;
    logo?: string | undefined;
    guidedSetupGuid?: string | undefined;
    installedAsDependency?: boolean | undefined;
}>;
export declare namespace NowConfig {
    const FILE_NAME = "now.config.json";
    const ERROR_ON_DEPRECATED_PROPS: {
        transpiledSourceDir: string;
    };
    /**
     *
     * @param config Configuration Records read from now.config.json
     * @param rootDir Root project directory used to parse tsconfig from tsconfigPath
     * @param fs FileSystem
     * @param logger
     * @returns zod parsed NowConfig
     */
    const parse: (config: Record<string, unknown>, logger: Logger) => NowConfig;
    const parseFromPath: (path: string, fsOrCompiler: FileSystem | Compiler, logger: Logger) => NowConfig;
    const parseFromDirectory: (dir: string, fs: FileSystem, logger: Logger) => NowConfig;
    const exists: (dir: string, fs: FileSystem) => boolean;
    const getFilePath: (rootDir: string) => string;
    function create({ scope, scopeId, ...rest }?: Partial<NowConfigOptions>): NowConfig;
    function load({ rootDir, compiler, fileSystem, logger, }: {
        rootDir: string;
        compiler: Compiler;
        fileSystem: FileSystem;
        logger: Logger;
    }): NowConfig;
}
export {};
