class SuccessEntry<T = unknown> {
    constructor(private readonly value: T) {}

    unwrap(): T {
        return this.value
    }

    isError(): this is ErrorEntry {
        return false
    }
}

class ErrorEntry {
    constructor(private readonly error: unknown) {}

    unwrap(): unknown {
        return this.error
    }

    isError(): this is ErrorEntry {
        return true
    }
}

export class Cache<K extends object, V> {
    private cache = new WeakMap()

    get(key: K): SuccessEntry<V> | ErrorEntry | undefined {
        return this.cache.get(key)
    }

    put<const T extends V>(key: K, value: T): T {
        this.cache.set(key, new SuccessEntry(value))
        return value
    }

    error<const T>(key: K, error: T): T {
        this.cache.set(key, new ErrorEntry(error))
        return error
    }

    clear(): void {
        this.cache = new WeakMap()
    }
}
