"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Cache = void 0;
class SuccessEntry {
    value;
    constructor(value) {
        this.value = value;
    }
    unwrap() {
        return this.value;
    }
    isError() {
        return false;
    }
}
class ErrorEntry {
    error;
    constructor(error) {
        this.error = error;
    }
    unwrap() {
        return this.error;
    }
    isError() {
        return true;
    }
}
class Cache {
    cache = new WeakMap();
    get(key) {
        return this.cache.get(key);
    }
    put(key, value) {
        this.cache.set(key, new SuccessEntry(value));
        return value;
    }
    error(key, error) {
        this.cache.set(key, new ErrorEntry(error));
        return error;
    }
    clear() {
        this.cache = new WeakMap();
    }
}
exports.Cache = Cache;
//# sourceMappingURL=cache.js.map