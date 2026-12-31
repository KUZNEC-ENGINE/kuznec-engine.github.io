<!-- servakov: 8f23516b2f0149e2c9d2bf63f740c699b2046b7043058ca1af503f8ccb44c1cc -->
---
title: Kova makes its debut with 0.1.0 — KUZNEC
description: The first Kova release offers prebuilt packages for Linux and macOS.
tag: Language
published: December 15, 2026
iso: 2026-12-15
nexturl: /en/news/kova-0-2-0/
nexttitle: Kova 0.2.0 can compile itself
---
{article}
# Kova makes its debut with 0.1.0

![](/kova-0-1-0.webp)

The first Kova release offers prebuilt packages for Linux and macOS. To get started, unpack the archive for your platform. If you move the compiler, keep the accompanying `kova-runtime` directory beside it.

## What could you build on day one?

The initial targets were Linux on x86-64 and ARM64, plus macOS on Apple silicon. The `kova` executable combined compilation, formatting, tests, package management and documentation. A pure Kova program needed no separate LLVM installation. A fresh project was enough to try the full cycle.

```sh
kova init hello
cd hello
kova run
kova test
```

Use `kova doc` to read the bundled documentation. When syntax is evolving from release to release, local documentation has a useful property. It matches the installed compiler.

## Reading Kova code

Suppose an editor loads a scene name from a file. If the scene should take ownership of the string, `own` makes the transfer visible. When the editor needs its own copy, `.clone()` makes the cost explicit. You can see the choice at the call site.

![For a string, own transfers ownership and clone makes a separate copy](/figures/k01-en.svg)

State changes also show up in the syntax. A dot calls a read method and an arrow `->` indicates a change. File operations take `std::Io` and `try` marks a possible failure.

## Why this matters for engines

The first release already offered direct access to C through `import c` and a `c.h` file, opening up libraries with C headers. Another useful feature was `testing::World`. A test can control virtual time, disk and task scheduling. If a failure needs a particular order of events, the same seed lets you replay it.

[Language overview at launch](https://github.com/kovalang-org/kova/blob/v0.1.0/README.md)

## A note for ARM64 users

After launch the team identified an optimization bug. Comparing two structs field by field could yield a wrong answer when the compiler knew that one of the first fields was zero.

This affected ARM64 release builds on Linux and macOS. Development builds and x86-64 produced the correct result. The fix landed in Kova 0.2.0, so optimized ARM64 programs made with the first compiler should be rebuilt.

[Kova changelog](https://kovalang.org/changelog/#v0.1.0) · [Kova 0.1.0](https://github.com/kovalang-org/kova/releases/tag/v0.1.0)
{/article}
