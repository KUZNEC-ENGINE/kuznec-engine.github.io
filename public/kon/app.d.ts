// The types of app.js, the library `kon`, written by `kova build`.
/// <reference lib="esnext.disposable" />

/**
 * Loads the library, whose module is app.wasm, beside app.js. Each call gives a program of its own, with its
 * own memory. A panic ends one: every later call of it throws, and another `instantiate()` gives a new one.
 */
export function instantiate(): Promise<Library>;

/** What the library offers. */
export interface Library {
    /** @throws an `Error` with the name "ParseError". */
    snapshot(source: string): string;
}
