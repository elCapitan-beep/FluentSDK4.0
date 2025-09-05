import { InputOptions, OutputOptions } from "rollup";

export const inputOptions = (
  updateOptions: (options: InputOptions) => InputOptions | null,
) => ({
  name: "input-options",
  options(rawOptions: InputOptions) {
    return updateOptions(rawOptions);
  },
});

export const outputOptions = (
  updateOptions: (options: OutputOptions) => OutputOptions | null,
) => ({
  name: "output-options",
  outputOptions(rawOptions: OutputOptions) {
    return updateOptions(rawOptions);
  },
});
