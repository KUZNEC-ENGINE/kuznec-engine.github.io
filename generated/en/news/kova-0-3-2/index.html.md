<!-- servakov: d4824376bb28e710f038656a9d75eee460f41274fdbe9cc2706b07eb114b3922 -->
---
title: Kova 0.3.2 brings suggestions to your editor — KUZNEC
description: Kova now ships its own language server.
tag: Language
published: December 28, 2026
iso: 2026-12-28
prevurl: /en/news/sdl/
prevtitle: KUZNEC will run on SDL3
nexturl: /en/news/kova-0-3-3/
nexttitle: Kova 0.3.3 speeds up programs and shrinks browser builds
---
{article}
# Kova 0.3.2 brings suggestions to your editor

![](/kova-0-3-2.webp)

Kova now ships its own language server. Set the command to `kova lsp` in any editor with LSP support to get feedback as you type. The server communicates over standard input and output.

## From completion to safe renames

Completion can add a missing import. Hovering over a name brings up documentation, and you can jump from a call to its definition. Before renaming a symbol the server checks the whole package. If a name would point to a different object, it leaves your files untouched.

## Changes on disk

When a call has only one valid interpretation, Kova tools can supply a missing `mut`, `own` or `->`. The formatter now wraps long comments too. A separate commit for that first formatting pass keeps the changes easy to review.

## Try the server on a project

Set the executable to `kova`, use `lsp` as its single argument and choose `stdio` as the transport. Open the package directory containing `kova.toml`. Zed users can start with the [KUZNEC extension](https://github.com/KUZNEC-ENGINE/kova-zed).

Try renaming a field used by several modules. Look at its references first and then invoke rename. The server checks whether the edited code would accidentally refer to another name in any file. This is especially helpful when the scene and editor modules use the same short names.

## What the arrow means

A dot reads a value and an arrow marks a method that changes it. Adding a vertex changes the length of the list.

```kova
vertices->push(vertex)
```

Write a dot here and `kova check` can replace it with an arrow. Choosing whether to copy a value or transfer ownership still requires a developer. The `--release` mode makes no automatic edits, so a missing mark still fails a CI build.

## Feedback after saving

![Linux check and build times for 0.3.1 and 0.3.2](/figures/k032-en.svg)

The team measured projects ranging from a few hundred to 30 000 lines on Linux x86-64. The plot shows geometric means. For an editor, the most relevant measurement is the next check after a change. That fell from 18.3 to 13.9 ms, while the development build after an edit went from 52.1 to 40.9 ms.

[Kova changelog](https://kovalang.org/changelog/#v0.3.2) · [Kova 0.3.2](https://github.com/kovalang-org/kova/releases/tag/v0.3.2)
{/article}
