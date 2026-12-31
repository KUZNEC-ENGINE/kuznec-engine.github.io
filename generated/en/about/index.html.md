<!-- servakov: 9e93b0389ee2594ee0c237080eeb911476c90248af461a72980a7b63fbbe0381 -->
---
title: About the engine — KUZNEC
description: KUZNEC is a general-purpose engine built with Kova and SDL3. Our goal is to let you edit a scene in everyday language and check the result in a running project.
---
{about}
# About the engine

KUZNEC is a general-purpose engine built with Kova and SDL3. Our goal is to let you edit a scene in everyday language and check the result in a running project.

## Connecting a model

The editor will let you choose a language model and enter its API endpoint. You could run a local server on your computer or use a hosted service. If the service requires authentication, you’ll need an API key.

The model will receive a list of available actions and the context it needs for the task. For object placement that might include the scene dimensions, coordinates and available assets. The engine will execute the commands and return the result or an error.

## Working with a scene

Open a scene with a race track and select a stretch of road. Ask for ten streetlights spaced five metres apart along it. The engine will add the objects to the scene. If the stretch is too short, you can adjust the spacing or reduce the number of lights.

Run the scene and check the lighting. If it’s too bright, ask to halve the intensity of those ten lights. You’ll also be able to edit a single object’s properties or change its behaviour in code.

## What works today

We wrote the flight simulation in [Sky Mail](/en/news/sdl/) using [Kova](https://kovalang.org/). [SDL3](https://www.libsdl.org/) handles the window, input, audio and GPU commands.

We also have a prototype of [KON](https://github.com/KUZNEC-ENGINE/KON), a text format for scenes, resources and settings. Model connections and natural language editing are still planned features.

## Release plans

We plan to release the first version of KUZNEC in January 2027 alongside SDL 3.6.
{/about}
