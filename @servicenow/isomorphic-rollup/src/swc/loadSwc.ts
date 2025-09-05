import initSwc, * as swc from "@swc/wasm-web";
//@ts-ignore
import wasmModule from "@swc/wasm-web/wasm_bg.wasm";

let initialized = false;
export const getSwc = async () => {
  if (!initialized) {
    const wasm = await wasmModule();
    await initSwc({ module_or_path: wasm });
    initialized = true;
  }
  return swc;
};
