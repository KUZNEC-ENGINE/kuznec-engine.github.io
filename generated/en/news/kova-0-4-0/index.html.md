<!-- servakov: 46a76fef449c1c85834e8bc2debf1c2e2496c0c6e499377be66712722062d775 -->
---
title: Kova 0.4.0 reaches iOS and Android — KUZNEC
description: A mobile app can now call a library written in Kova.
tag: Language
published: December 31, 2026
iso: 2026-12-31
prevurl: /en/news/kova-0-3-3/
prevtitle: Kova 0.3.3 speeds up programs and shrinks browser builds
---
{article}
# Kova 0.4.0 reaches iOS and Android

![](/kova-0-4-0.webp)

A mobile app can now call a library written in Kova. The app still starts the process and draws the interface. Shared logic, such as motion calculations, can live in Kova behind functions marked `export c fn`.

## What the compiler produces

For iOS, one XCFramework covers both the device and the Apple silicon simulator. Android builds produce a header and both static and shared libraries. This is a preview. Neither platform supports running programs or tests through the Kova CLI yet.

A package can now list its targets in `kova.toml` and select files and C libraries for each. Windows and Linux window code, for example, can live side by side in one package.

## Where the app and library meet

Consider a level editor on a phone. Native UI code handles gestures and the file picker. A shared module can find every object inside a selection rectangle. It takes coordinates and exposes the result through a C interface, so both apps use the same algorithm.

![A Kova package produces an iOS XCFramework and Android libraries](/figures/k04-en.svg)

Leave out `main` and programs under `cmd/` when building a library. Keep expensive work off the UI thread. A panic in Kova terminates the entire app process.

- **iOS 17.4 and later.** Build on an Apple silicon Mac with Xcode. The `ios-arm64` target checks C headers with both device and simulator SDKs.
- **Android 10 and later.** Use a stable NDK r28 or newer. The targets are `android-arm64` and `android-x86_64`. Package the shared library with the app or link the static archive.

## Selecting files by platform

Take a desktop clock as a small example. Keep the common logic in `clock.kova` and put the two native time sources in `native.linux.kova` and `native.macos.kova`. The package needs a list of supported targets.

```toml
name = "clock"
version = "0.1.0"
targets = ["linux-x86_64", "macos-arm64"]
```

A file without a suffix participates in every build. Adding another Linux implementation there would define the function twice on Linux. Check both branches separately.

```sh
kova check --target=linux-x86_64
kova check --target=macos-arm64
```

Type checking skips linking, so a missing system library may only surface at build time. Mobile targets also need runtime tests. The team used Android emulators and the iOS simulator. Running KUZNEC on physical phones will require separate testing.

## New library tools

Kova can now parse CSV in memory, process the rows and log JSON to standard error. An editor could import a table of level parameters and keep any diagnostic messages separate from the resulting scene data.

## Upgrading

A release build made with 0.3.3 could read an outdated field after a write. The team recommends rebuilding and redeploying programs and libraries. Check imports too. After `import std::http`, the request type is now spelled `http::Request`.

[Kova changelog](https://kovalang.org/changelog/#v0.4.0) · [Kova 0.4.0](https://github.com/kovalang-org/kova/releases/tag/v0.4.0)
{/article}
