import type { CommandModule } from 'yargs';
type TransformArguments = {
    directory: string;
    from?: string;
    preview?: boolean;
    mode?: 'incremental' | 'complete' | undefined;
    credentials?: unknown;
    auth?: string;
    format?: boolean;
};
export declare const transform: CommandModule<unknown, TransformArguments>;
export {};
