import { InputOptions, OutputOptions } from "rollup";
export declare const inputOptions: (updateOptions: (options: InputOptions) => InputOptions | null) => {
    name: string;
    options(rawOptions: InputOptions): InputOptions | null;
};
export declare const outputOptions: (updateOptions: (options: OutputOptions) => OutputOptions | null) => {
    name: string;
    outputOptions(rawOptions: OutputOptions): OutputOptions | null;
};
