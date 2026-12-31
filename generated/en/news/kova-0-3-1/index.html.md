<!-- servakov: e16070f2d45192069d9c206e5ea55adc90b94256adfcfbea2c558fb0a3fae540 -->
---
title: Kova 0.3.1 fixes a release build failure — KUZNEC
description: A project could pass checks and run in development, then stop with `InvalidGraph` during a build with `--release`.
tag: Language
published: December 27, 2026
iso: 2026-12-27
prevurl: /en/news/kova-0-3-0/
prevtitle: Kova 0.3.0 arrives on Windows and in the browser
nexturl: /en/news/sdl/
nexttitle: KUZNEC will run on SDL3
---
{article}
# Kova 0.3.1 fixes a release build failure

![](/kova-0-3-1.webp)

A project could pass checks and run in development, then stop with `InvalidGraph` during a build with `--release`. The team shipped a focused fix the same day as Kova 0.3.0.

## What triggered it

A loop accessed a `Map` or `Set`. Entry into that loop depended on a boolean flag set by an earlier conditional. This combination could trip the compiler in both 0.2.0 and 0.3.0.

Programs that compiled successfully were unaffected by this bug. If the build failed, updating the compiler lets you retry without rewriting the loop.

## What the code looks like

Imagine an editor looking for an object on the current layer. If the lookup fails, it scans other layers using a table of identifiers. The relevant part might look like this.

```kova
if !found {
    for id in ids {
        total += counts.get(id) ?? 0
    }
}
```

An earlier condition has already changed `found`. A missing entry from `counts.get(id)` contributes zero. The lookup is valid. The failure occurred when the optimizer processed the combination of branches and a loop.

![Release build outcome for the affected loop before and after the fix](/figures/k031-en.svg)

## Recognizing this particular bug

The compiler could print `a value used before the rebuild bound it` instead of `InvalidGraph`. When the problem appeared only in release builds, these four steps helped isolate the difference.

```sh
kova version
kova check
kova build
kova build --release
```

The first three record the tool version, check the types and produce a development executable. The last one exercises the optimizer. Compare the results using the same source revision.

## Two releases on one day

Version 0.3.0 introduced Windows and WebAssembly. Just 46 minutes after that GitHub release, the team published 0.3.1 with a single fix. When moving from 0.2.0, review the [changes in 0.3.0](/en/news/kova-0-3-0/) as well.

[Kova changelog](https://kovalang.org/changelog/#v0.3.1) · [Kova 0.3.1](https://github.com/kovalang-org/kova/releases/tag/v0.3.1)
{/article}
