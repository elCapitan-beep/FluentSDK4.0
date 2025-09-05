import resolve from "resolve/async";
import { promisify } from "util";
const resolvePromisify = promisify(resolve);

const onError = (error) => {
  if (error.code === "ENOENT") {
    return false;
  }
  throw error;
};

const realPathCb = (fs) => (file, cb) => {
  fs.realpath(file)
    .then((p) => cb(undefined, p))
    .catch((err) => cb(err));
};

const isFile = (fs) => (file, cb) => {
  fs.stat(file)
    .then((stats) => cb(undefined, stats.isFile()))
    .catch((err) => cb(onError(err)));
};

const isDir = (fs) => (file, cb) => {
  fs.stat(file)
    .then((stats) => cb(undefined, stats.isDirectory()))
    .catch((err) => cb(onError(err)));
};

const readFileCb = (fs) => (file, cb) => {
  fs.readFile(file)
    .then((data) => cb(undefined, data))
    .catch((err) => cb(err));
};

export const createResolve =
  (fs) =>
  async (target, options = {}) => {
    const resolveOptions = {
      readFile: readFileCb(fs),
      isFile: isFile(fs),
      isDirectory: isDir(fs),
      realpath: realPathCb(fs),
      includeCoreModules: false,
      ...options,
    };
    return await resolvePromisify(target, resolveOptions);
  };
