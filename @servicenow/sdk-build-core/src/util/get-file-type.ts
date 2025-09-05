import type { FileType } from '../plugins'

export function getFileType(filePath: string): FileType {
    return filePath.endsWith('.now.ts')
        ? 'fluent'
        : filePath.endsWith('.ts') || filePath.endsWith('.js')
          ? 'module'
          : filePath.endsWith('.json') || filePath.endsWith('.jsonc')
            ? 'json'
            : 'unknown'
}
