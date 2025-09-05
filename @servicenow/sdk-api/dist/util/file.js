"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.writeFileWithParentDirs = writeFileWithParentDirs;
exports.createDirIfNotExists = createDirIfNotExists;
exports.writeFileStream = writeFileStream;
const sdk_build_core_1 = require("@servicenow/sdk-build-core");
function writeFileWithParentDirs(fs, { path, content }) {
    const parentDirectory = sdk_build_core_1.path.dirname(path);
    if (!sdk_build_core_1.FileSystem.existsSync(fs, parentDirectory)) {
        fs.mkdirSync(parentDirectory, { recursive: true });
    }
    fs.writeFileSync(path, content, { encoding: 'utf-8' });
}
function createDirIfNotExists(dirPath, fs) {
    if (!sdk_build_core_1.FileSystem.existsSync(fs, dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}
function writeFileStream(fs, filePath, content) {
    const fileStream = sdk_build_core_1.FileSystem.createWriteStream(fs, filePath);
    // `createWriteStream` returns a Node-like Writable,
    // but we need a browser-like WritableStream 🙃
    return content.pipeTo(new WritableStream({
        write: (chunk) => {
            return new Promise((resolve, reject) => {
                fileStream.write(chunk, (error) => {
                    if (error) {
                        reject(error);
                    }
                    else {
                        resolve();
                    }
                });
            });
        },
        close: () => {
            return new Promise((resolve, reject) => {
                fileStream.end((error) => {
                    if (error) {
                        reject(error);
                    }
                    else {
                        resolve();
                    }
                });
            });
        },
        abort: (reason) => {
            return new Promise((_, reject) => {
                fileStream.end((error) => {
                    reject(reason ?? error);
                });
            });
        },
    }));
}
//# sourceMappingURL=file.js.map