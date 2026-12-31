<!-- servakov: 2297346a9d9144b6641c10c9250420812aa4d7b3dc983c6316fe657b5f2e1f30 -->
---
title: KUZNEC will run on SDL3 — KUZNEC
description: We chose SDL3 for window management, input, audio and rendering through SDL GPU.
tag: Engine
published: December 27, 2026
iso: 2026-12-27
prevurl: /en/news/kova-0-3-1/
prevtitle: Kova 0.3.1 fixes a release build failure
nexturl: /en/news/kova-0-3-2/
nexttitle: Kova 0.3.2 brings suggestions to your editor
---
{article}
# KUZNEC will run on SDL3

![Sky Mail](/flight.webp)

We chose SDL3 for window management, input, audio and rendering through SDL GPU. To test it we built Sky Mail, a small game about flying a mail plane between islands and through 15 rings.

## From input to frame

The game uses Kova 0.3.1 and calls SDL 3.4.22 through `import c`. The SDL headers were enough to get started without a custom C wrapper. The simulation runs 120 steps per second and pauses when the window loses focus.

The plane, islands and interface share a triangle list. Each frame takes one vertex upload and one draw call for the window. The GPU handles projection, clipping and depth testing. If the window surface is unavailable, the game skips drawing that frame.

## What we verified

Seven tests cover the simulation, restart, grazing a ring, the full route, vertex generation, SDL events and audio sent to a virtual device. We captured the start, flight, a perfect 15/15 finish and a loss on Windows x64 with Direct3D 12 and a GeForce RTX 4070 Ti SUPER. Launching from a different directory gave us a byte-for-byte identical flight frame.

On a Ryzen 5 7600 the median of seven uncached release builds was **536 ms**. After editing the speed it was 527 ms. This includes linking SDL3. Shader compilation, copying the DLL and starting the game were outside the measurement.

## Between two frames

At 60 frames per second the simulation normally advances twice per frame. A stalled window should not send the plane through several rings at once. The game caps the time accumulated in a frame at 100 ms. At 1/120 s per step that adds up to twelve steps. Window events and draw commands stay on one thread.

![The reference flight ends with all 15 rings cleared](/won.webp)

For a screenshot the game performs another pass with the same camera, waits for the GPU and reads the texture back. A normal flight avoids that wait on every frame. Screenshot time would therefore give a misleading estimate of rendering speed.

## Why a vertex takes 20 bytes

Four `f32` values take 16 bytes. A packed `u32` color adds four. Three parts of the program need to agree. The Kova struct holds the data, the SDL pipeline defines offsets and stride, and the HLSL shader reads the attributes. Changing any one of these means checking the other two.

[Vertex layout in gpu.kova](https://github.com/KUZNEC-ENGINE/sdl-experiment/blob/main/game/src/gpu.kova) · [Events and simulation in loop.kova](https://github.com/KUZNEC-ENGINE/sdl-experiment/blob/main/game/src/loop.kova)

## Understanding the half-second build

![Median of seven checks, clean builds and rebuilds after a change](/figures/flight-en.svg)

Ten Kova files contain 1 276 lines. Even with tests the source takes 48 600 bytes. Kova 0.3.1 starts reusing results in development at 64 KiB, above the size of this project. The difference between 536 and 527 ms is easy to overinterpret. The seven uncached release builds ranged from 523 to 611 ms.

You need Direct3D 12 and Shader Model 6.0. Extract the entire archive and keep `SDL3.dll` and both DXIL files with the executable. Press Space to start, steer with the arrow keys or WASD, and press R to restart.

## What comes next

The CPU still rebuilds the plane and islands every frame. We plan to keep meshes on the GPU and send just the transforms, then compare the two approaches on the same flight path. Vulkan and Metal still need their own shaders and tests.

[Download Sky Mail for Windows x64](https://github.com/KUZNEC-ENGINE/sdl-experiment/releases/latest/download/skyline-win64.zip) · [Game source](https://github.com/KUZNEC-ENGINE/sdl-experiment)

[Experiment findings](https://github.com/KUZNEC-ENGINE/sdl-experiment/blob/main/INSIGHTS.md)
{/article}
