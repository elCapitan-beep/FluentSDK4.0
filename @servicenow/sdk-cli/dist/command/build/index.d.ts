import type { CommandModule } from 'yargs';
interface Arguments {
    source: string;
    frozenKeys: boolean;
}
export declare const build: CommandModule<unknown, Arguments>;
export {};
