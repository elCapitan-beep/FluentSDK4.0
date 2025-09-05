"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isNodeBuiltIn = void 0;
const isomorphic_rollup_1 = require("@servicenow/isomorphic-rollup");
const PREFIX = `\0polyfill-node.`;
const isNodeBuiltIn = (module) => {
    const result = (0, isomorphic_rollup_1.polyfill)()?.resolveId(module);
    if (result && result.id) {
        return result.id.startsWith(PREFIX);
    }
    return false;
};
exports.isNodeBuiltIn = isNodeBuiltIn;
//# sourceMappingURL=is_node_builtins.js.map