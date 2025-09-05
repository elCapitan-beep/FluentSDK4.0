import type { CommandModule } from 'yargs';
interface Arguments {
    source: string;
    reinstall: boolean;
    'open-browser': boolean;
    auth: string | undefined;
    info: boolean;
    store: boolean;
    maven: boolean;
}
export declare const install: CommandModule<unknown, Arguments>;
export declare function getSummaryURL(host: URL, sysId?: string): string;
export {};
