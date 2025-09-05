import memfs from 'memfs'
import { path, type FileSystem, zipDirectory } from '@servicenow/sdk-build-core'
import fs from 'fs'

export async function packMetadata(files: string[]) {
    const vol = copyMetadataFolderFiles(files, '/', new memfs.Volume())
    const memFileSystem = memfs.createFsFromVolume(vol) as FileSystem

    const zip = await zipDirectory(memFileSystem, '/', '/metadata.zip')
    return vol.readFileSync(zip)
}

function copyMetadataFolderFiles(files: string[], copyToPath: string, vol: memfs.Volume) {
    const json = files.reduce<Record<string, string>>((acc, file) => {
        acc[path.join(copyToPath, file)] = fs.readFileSync(path.join(__dirname, 'metadata', file), 'utf-8')
        return acc
    }, {})

    vol.fromJSON(json)
    return vol
}
