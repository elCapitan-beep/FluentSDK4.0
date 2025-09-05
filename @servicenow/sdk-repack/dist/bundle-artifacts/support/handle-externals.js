"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const resolver_1 = require("./resolver");
exports.default = (options) => {
    const { addDependency, dependencyId } = options;
    const handler = (id, parentId, isResolved) => {
        const { moduleName, entry } = (0, resolver_1.splitModuleRequest)(id);
        if (moduleName && moduleName !== dependencyId && !isResolved) {
            if (options?.cb) {
                options.cb({ moduleName });
            }
            addDependency({
                dependencyId: moduleName,
                moduleRoot: options.moduleRoot,
                importer: parentId,
                subPaths: [entry || '.'],
            });
            return true;
        }
        return false;
    };
    return handler;
};
//# sourceMappingURL=handle-externals.js.map