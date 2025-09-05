import type { CommandModule } from 'yargs';
interface Arguments {
    script: string;
    cwd: string;
}
export declare const run: CommandModule<unknown, Arguments>;
export {};
