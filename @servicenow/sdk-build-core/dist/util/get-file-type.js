"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFileType = getFileType;
function getFileType(filePath) {
    return filePath.endsWith('.now.ts')
        ? 'fluent'
        : filePath.endsWith('.ts') || filePath.endsWith('.js')
            ? 'module'
            : filePath.endsWith('.json') || filePath.endsWith('.jsonc')
                ? 'json'
                : 'unknown';
}
//# sourceMappingURL=get-file-type.js.map