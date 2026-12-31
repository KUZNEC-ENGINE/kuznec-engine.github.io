<!-- servakov: 4794cab20fde727a0bffbe6a319832464b2edceb6612a91e79e6aee8e3f443fe -->
---
title: Kova 0.2.0 can compile itself — KUZNEC
description: The Kova team replaced the Zig compiler implementation with one written in Kova.
tag: Language
published: December 24, 2026
iso: 2026-12-24
prevurl: /en/news/kova-0-1-0/
prevtitle: Kova makes its debut with 0.1.0
nexturl: /en/news/kova-0-3-0/
nexttitle: Kova 0.3.0 arrives on Windows and in the browser
---
{article}
# Kova 0.2.0 can compile itself

![](/kova-0-2-0.webp)

The Kova team replaced the Zig compiler implementation with one written in Kova. An existing Kova installation can now build the compiler from source. The C header reader still uses Zig and ships as a prebuilt library.

## The cost of building the compiler

The team measured a drop from 470 to 12.8 seconds for a release build of the compiler itself. Peak memory fell from 9.10 to 1.68 GiB. Those numbers describe the specific workload of building Kova.

There are everyday gains too. With 16 worktrees of a 50,000-line project, incremental builds took 35 MiB of disk space rather than 72. This release also fixes a field comparison issue in ARM64 release programs.

## Why measure 16 copies of a project?

In each worktree the team made 20 edits, running tests after each one. The 320 cycles on a single 12-thread machine took 7.79 seconds, almost unchanged. The main gain in this scenario was halving the space needed for intermediate results.

Package-wide reuse in development starts at 64 KiB of source. To see the effect on your project compare `kova build` with `kova build --no-cache`. A small sample may show no difference.

## Faster code at runtime

![CPU time spent formatting prices and passing messages](/figures/k02-en.svg)

A separate Linux x86-64 benchmark shows the impact on running programs. Formatting five million lines with a fixed number of decimal places took 0.77 seconds of CPU time, down from 2.27. Passing messages between tasks on one worker took 1.23 seconds instead of 3.81.

## A migration detail

In `xs[next(mut n)] = next(mut n)` both sides change the same counter. Previously the right side ran first. Now the index is evaluated first. When the result depends on the order, make each step explicit.

```kova
let value: usize = next(mut n)
xs[next(mut n)] = value
```

This preserves the old order. Only assignments where computing one side affects the other need attention.

[Kova changelog](https://kovalang.org/changelog/#v0.2.0) · [Kova 0.2.0](https://github.com/kovalang-org/kova/releases/tag/v0.2.0)
{/article}
