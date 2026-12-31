<!-- servakov: ea02152832c52be8f9eb609e87ad77daf7d1d96a2c927948fe5fe93f6b72b073 -->
---
title: Kova 0.3.0 arrives on Windows and in the browser — KUZNEC
description: The Kova compiler now runs on x86-64 and ARM64 Windows and can produce executables and DLLs.
tag: Language
published: December 27, 2026
iso: 2026-12-27
prevurl: /en/news/kova-0-2-0/
prevtitle: Kova 0.2.0 can compile itself
nexturl: /en/news/kova-0-3-1/
nexttitle: Kova 0.3.1 fixes a release build failure
---
{article}
# Kova 0.3.0 arrives on Windows and in the browser

![](/kova-0-3-0.webp)

The Kova compiler now runs on x86-64 and ARM64 Windows and can produce executables and DLLs. Pure Kova projects need only the Kova distribution. Linux and macOS can also produce Windows builds.

## A package for the web

With the `browser-wasm` target, `kova run` starts a local server and `kova test` runs tests in the browser. To share individual functions, expose them with `export js fn`. The result is a JavaScript module with TypeScript declarations.

## A shorter edit cycle

On a generated 50 000-line Linux benchmark, rebuilding after editing one function took 22 ms, down from 52 ms. Git worktrees of the same repository now share compiled code too, saving time when testing several branches.

## What Windows support includes

A pure Kova application only needs a target to build for another architecture. Here are the two Windows commands.

```sh
kova build --target=windows-x86_64
kova build --target=windows-arm64
```

A project that uses C code or produces a DLL also needs the UCRT distribution of llvm-mingw. Any C compiler can then consume the DLL. This distinction mattered for [Sky Mail](/en/news/sdl/), where Kova reads the SDL3 headers.

## Two paths to the browser

One option is to build the page in Kova. The `std::browser` module can change elements, receive events and call a server. Another is to embed just the computation in an existing page. A WebAssembly module could parse a scene file while the editor UI stays in JavaScript.

In the opposite direction, `import js` calls functions implemented in the package’s `js.js` file. A function taking `io` returns a Promise on the JavaScript side. Browser builds with C code need Emscripten.

## Scaling up the benchmark

![Time to rebuild one million lines after an edit or in a new worktree](/figures/k03-en.svg)

At one million lines, rebuilding after a single edit fell from 889 to 143 ms. A clean development build still takes 6.2 seconds. The former measures the wait while iterating, the latter measures starting from scratch. The team also reports higher memory use for clean builds and a larger disk cache on big projects.

[Kova changelog](https://kovalang.org/changelog/#v0.3.0) · [Kova 0.3.0](https://github.com/kovalang-org/kova/releases/tag/v0.3.0)
{/article}
