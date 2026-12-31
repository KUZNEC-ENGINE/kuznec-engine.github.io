<!-- servakov: 8e28fb54442bc230514f3ec646e4f4a558dc58cf13a1ff3a111ec368156bad06 -->
---
title: Kova 0.3.3 speeds up programs and shrinks browser builds — KUZNEC
description: A flat-grid Game of Life simulation went from 207.7 to 139.4 ms.
tag: Language
published: December 29, 2026
iso: 2026-12-29
prevurl: /en/news/kova-0-3-2/
prevtitle: Kova 0.3.2 brings suggestions to your editor
nexturl: /en/news/kova-0-4-0/
nexttitle: Kova 0.4.0 reaches iOS and Android
---
{article}
# Kova 0.3.3 speeds up programs and shrinks browser builds

![](/kova-0-3-3.webp)

A flat-grid Game of Life simulation went from 207.7 to 139.4 ms. That was one of 29 benchmarks run by the Kova team on Linux x86-64. Across the suite, release programs used 6.6% less CPU time on average.

## Where the savings come from

Browser builds no longer store a separate location string for every check. Panic messages stay intact. A terminal library dropped from 363 to 270 KB, with a smaller change after compression, from 108 to 99 KB.

## Which workloads benefit most?

Passing structs of 64 to 256 bytes through functions that can fail took about a quarter of the CPU time. Numerical tests such as `nbody` and `spectralnorm` barely changed. Two tasks passing one value back and forth actually took about 6% longer.

| Test | 0.3.2 | 0.3.3 |
| --- | ---: | ---: |
| Passing structs | 114.8 ms | 28.8 ms |
| Sorting | 545.4 ms | 380.4 ms |
| Formatting and parsing prices | 434.8 ms | 359.3 ms |
| LRU cache | 427.7 ms | 390.6 ms |
| JSON | 229.9 ms | 218.9 ms |

## Comparing complete programs

In a separate study the Kova team measured the wall time for a clean release build and the time it took to run the resulting program. This comparison uses different implementations of the same workload. Switch datasets to see how the points move.

{chart}
![Build and run speed of JSON filters relative to jq in C](/figures/JSON-en.svg)
{/chart}

Farther right means faster execution. Higher means a faster build. Both axes are logarithmic. Each workload uses its C program as the baseline at 1×. The upper right region contains implementations ahead of that reference on both measures.

**JSON.** A clean build of `kjq` took 0.1784 s and execution took 0.02732 s. For `jq` the figures were 12.15 s and 0.3691 s. That is roughly 68 times faster to build and 13.5 times faster to run. Correctness matters too. `kjq` passed all 38 filters while `jq`, `gojq` and `bjq` passed 37. The CPU limit on `gojq` means its speed is an upper bound.

**Terminal and Markdown.** The terminal benchmark uses 12 vtebench workloads. `cvt` passed 11, the others passed all 12. The Markdown test converts the text of Pro Git to HTML. There the run speed gap between `kmark` and `md4c` narrows to 2.125×.

These are medians of three runs on a Ryzen 5 8600G running Fedora 43. Builds had four logical CPUs available and executions had one. The results describe these programs and workloads. They cannot predict frame rates in a game.

[Kova data](https://kovalang.org/#chart) · [Methodology and raw times](https://github.com/kovalang-org/kova/tree/31c00f8b4547a5196520f0e54bd61dd9599ba8b4/bench/build_vs_run)

## Why rebuild

Operand order could affect the result of a calculation. When the right side of an expression changed a struct, the left side sometimes saw the updated data. The compiler now reads the left operand first. The release also fixes errors involving loops and copies from C memory.

[Kova changelog](https://kovalang.org/changelog/#v0.3.3) · [Kova 0.3.3](https://github.com/kovalang-org/kova/releases/tag/v0.3.3)
{/article}
