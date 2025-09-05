import type { CommandModule } from 'yargs';
interface Arguments {
    directory: string;
    auth: string | undefined;
}
export declare const dependencies: CommandModule<unknown, Arguments>;
export {};
