declare class SuccessEntry<T = unknown> {
    private readonly value;
    constructor(value: T);
    unwrap(): T;
    isError(): this is ErrorEntry;
}
declare class ErrorEntry {
    private readonly error;
    constructor(error: unknown);
    unwrap(): unknown;
    isError(): this is ErrorEntry;
}
export declare class Cache<K extends object, V> {
    private cache;
    get(key: K): SuccessEntry<V> | ErrorEntry | undefined;
    put<const T extends V>(key: K, value: T): T;
    error<const T>(key: K, error: T): T;
    clear(): void;
}
export {};
