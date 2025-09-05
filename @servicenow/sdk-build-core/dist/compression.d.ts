import { gzipSync } from 'fflate';
import { FileSystem } from './fs';
export declare const unzipAppPackage: (fs: FileSystem, zipPath: string, targetPath: string) => Promise<{
    files: string[];
}>;
export declare const zipDirectory: (fs: FileSystem, source: string, destination: string) => Promise<string>;
export { gzipSync };
