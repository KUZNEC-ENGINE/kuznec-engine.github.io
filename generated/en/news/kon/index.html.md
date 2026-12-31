<!-- servakov: 2bb00a2f8f9315b7976492d2c0ec72834067e2e64fe1efe10e67e6dc83d7512b -->
---
title: KON brings scenes and resources to a common format — KUZNEC
description: KON 0.1.0 can preview complete objects as scene text arrives. We compare its performance with Godot TRES and TOML++.
tag: Engine
published: December 28, 2026
iso: 2026-12-28
prevurl: /en/news/kova-0-3-2/
prevtitle: Kova 0.3.2 brings suggestions to your editor
nexturl: /en/news/kova-0-3-3/
nexttitle: Kova 0.3.3 speeds up programs and shrinks browser builds
---
{article}
# KON brings scenes and resources to a common format

![A clearing with pine trees on an isometric KON grid](/kon.webp)

How can an editor show the first pine tree while a language model is still describing the sunlight? That question led us to **KON (Kova Object Notation)**, a text format for KUZNEC scenes, resources and settings. The [first version](https://github.com/KUZNEC-ENGINE/KON/commit/f00f70b231a0767b0c68f99cedaa555b4fe85201) includes a Kova library, a command-line validator and a way to preview unfinished documents.

## How software reads a scene

Our clearing contains a pine tree and a light. A few lines describe the tree. The geometry lives in a separate file, so an entire forest can share one copy of `pine.glb`.

```kon
Scene {
    name: "Clearing",
    entities: [
        Entity {
            id: "pine_01",
            mesh: Resource("trees/pine.glb"),
            position: Vec3(2.0, 0.0, 5.0),
        },
        Light {
            id: "sun",
            color: Color(1.0, 0.85, 0.6),
            intensity: 3.0,
        },
    ],
}
```

Each object has a type tag and named fields. A stable `id` will let the editor find the same tree even after the objects change order. To move it, the model only needs to edit `position` on `pine_01`. A Git diff will show exactly which coordinates changed.

The expression `Vec3(2.0, 0.0, 5.0)` holds three numbers tagged `Vec3`. Likewise, `Resource("trees/pine.glb")` holds a path. Parsing KON runs no code and opens no model files. The engine’s loader will need to check whether the path points to an allowed project resource.

The parser stores nodes in a contiguous array. Each node’s `next` index points past its entire subtree. To move from the pine to the light, a program can follow a single index. Strings refer to spans of the original text, and escape sequences are decoded on demand.

## While the model is still writing

As chunks arrive, the editor can pass the text accumulated so far to `kon::preview(source, "entities")`. We tested the example at three points in the stream.

- The stream stops just after `intensity:`. Only the tree is complete, so the light stays out of the preview.
- The closing brace of `Light` arrives. Both objects are available, even though the list and the scene are still open.
- The final brackets arrive. The `complete` flag is now `true`.

Version 0.1.0 parses the accumulated buffer again on every call and returns a snapshot of all complete objects. The editor should replace the previous snapshot, or each update would plant another copy of the same tree. It can keep the last valid preview on error and discard it on cancellation.

Saving requires a strict parse of the entire document with `kon::parse`. Schema validation, resource resolution and applying changes to a running scene are still ahead of us in KUZNEC.

{stream}
Let’s grow the clearing to four pines, add some rocks and turn on the sunlight. In this demo, the code arrives one token at a time. The KON library, compiled for the browser, parses the text after each token.
{/stream}

## How Godot handles the same scene

A [Godot scene](https://docs.godotengine.org/en/stable/engine_details/file_formats/tscn.html) stores a node tree in a `.tscn` file. A model can be declared in an `[ext_resource]` section and referenced by ID with `ExtResource`. A material can live inside a scene or in its own [resource file](https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html) with the `.tres` extension, shared across scenes.

In KUZNEC, we plan to use `.kon` for both a scene and a standalone material. The root tag, such as `Scene` or `Material`, will distinguish them. Godot already has a loader that turns a resource description into an engine object. The current KON library lets tools work with the data independently of the engine.

For example, the needles could have their own material file, `materials/needles.kon`.

```kon
Material {
    albedo: Color(0.08, 0.32, 0.19),
    roughness: 0.8,
}
```

The tree could then have a `material: Resource("materials/needles.kon")` field. Editing `albedo` once would change the needles’ color in every scene that uses the material. The field names illustrate a possible engine schema.

## Timing 10 000 objects

All three implementations processed the same records. Each had a stable key, position, rotation, scale, mesh path, visibility flag and layer. The Godot test used a **TRES** text resource. It did not instantiate nodes from a `.tscn` scene or load the models.

**In memory**, we timed writing the data as text and parsing it back. Shorter bars mean less time. Each operation has its own scale.

{timings}
| Format | Write, ms | Parse, ms |
| --- | ---: | ---: |
| KON | 3.4520 | 7.3979 |
| Godot TRES | 62.4180 | 55.3560 |
| TOML++ | 72.1006 | 237.208 |
{/timings}

Parsing took 7.3979 ms with KON and 55.3560 ms with Godot TRES, a difference of about **7.5×**. KON copies the source and builds a sequence of nodes that refer to it. Godot and TOML++ construct their own data structures, so the work differs between implementations.

**For files**, the save time includes converting data to text. Loading includes reading and parsing the file. Godot also runs its `ResourceLoader`.

{timings}
| Format | Save, ms | Load, ms |
| --- | ---: | ---: |
| KON | 4.4240 | 13.0486 |
| Godot TRES | 73.0650 | 170.4120 |
| TOML++ | 77.3286 | 241.515 |
{/timings}

File size matters too. The indented KON file takes 2 569 212 bytes, compared with 1 749 346 for TRES and 1 739 178 for TOML. Running `kon compact` brings KON down to 1 459 197 bytes. The timing tests used the indented version.

We ran the tests on Windows with a Ryzen 5 7600, a Kova 0.3.1 release build, Godot 4.8 and TOML++ 3.4.0 compiled with GCC 15.2 and `-O3`. We took the median of 11 runs after two warm-ups. Checks covered field values and a write/read round trip. These measurements cannot predict how long a game takes to draw its first frame.

## Try KON

Save the first example as `clearing.kon`. From the KON repository root, build the tool and check the scene.

```sh
kova build --release
kova-out/release/kon check clearing.kon
kova-out/release/kon compact clearing.kon
```

The check should print `OK: 18 nodes`. The last command prints a compact version in the terminal and leaves the original file untouched.

[KON repository](https://github.com/KUZNEC-ENGINE/KON) · [Specification](https://github.com/KUZNEC-ENGINE/KON/blob/main/KON_SPEC.md) · [Benchmark setup and results](https://github.com/KUZNEC-ENGINE/KON/blob/f00f70b231a0767b0c68f99cedaa555b4fe85201/README.md#benchmark)
{/article}
