<!-- servakov: ea02152832c52be8f9eb609e87ad77daf7d1d96a2c927948fe5fe93f6b72b073 -->
---
title: Kova 0.3.0 llega a Windows y al navegador — KUZNEC
description: Ya podés ejecutar el compilador en Windows x86-64 y ARM64 para generar programas y DLL.
tag: Lenguaje
published: 27 de diciembre de 2026
iso: 2026-12-27
prevurl: /es-AR/news/kova-0-2-0/
prevtitle: Kova 0.2.0 ya puede compilarse a sí misma
nexturl: /es-AR/news/kova-0-3-1/
nexttitle: Kova 0.3.1 corrige un fallo al compilar para producción
---
{article}
# Kova 0.3.0 llega a Windows y al navegador

![](/kova-0-3-0.webp)

Ya podés ejecutar el compilador en Windows x86-64 y ARM64 para generar programas y DLL. Si el proyecto solo usa Kova, alcanza con instalar la distribución del lenguaje. También podés compilar para Windows desde Linux o macOS.

## Un paquete para la web

Con el destino `browser-wasm`, el comando `kova run` inicia un servidor local y `kova test` ejecuta las pruebas en el navegador. Si solo necesitás compartir funciones, usá `export js fn`. El resultado es un módulo JavaScript con declaraciones de tipos para TypeScript.

## Menos espera tras un cambio

En una prueba en Linux con 50 000 líneas generadas, recompilar después de editar una función llevó 22 ms en vez de 52 ms. Los árboles de trabajo del mismo repositorio también comparten el código compilado. Eso ahorra tiempo al probar varias ramas.

## Qué incluye el soporte para Windows

Si todo el código está escrito en Kova, alcanza con indicar la arquitectura de destino. Estos son los comandos para las dos variantes de Windows.

```sh
kova build --target=windows-x86_64
kova build --target=windows-arm64
```

Cuando un proyecto incorpora código en C o genera una DLL, también necesitás la distribución UCRT de llvm-mingw. Después podés usar la DLL con cualquier compilador de C. Esta diferencia fue importante para [Correo aéreo](/es-AR/news/sdl/), donde Kova lee los encabezados de SDL3.

## Dos caminos hacia el navegador

Una opción es escribir la página en Kova. El módulo `std::browser` permite modificar elementos, recibir eventos y consultar un servidor. Otra es integrar solo la parte de cálculo en una página existente. Un módulo de WebAssembly podría leer el archivo de la escena y dejar la interfaz del editor en JavaScript.

En la dirección opuesta, `import js` permite usar funciones del archivo `js.js` del paquete. Una función que recibe `io` devuelve una Promise del lado de JavaScript. Para sumar código C en el navegador hace falta Emscripten.

## Qué pasa en un proyecto grande

![Tiempos para recompilar un millón de líneas después de un cambio o en otro árbol de trabajo](/figures/k03-es-AR.svg)

Con un millón de líneas, recompilar tras modificar una función pasó de 889 a 143 ms. Una compilación limpia de desarrollo todavía tarda 6.2 segundos. La primera mide la espera entre cambios y la segunda, el arranque desde cero. El equipo también informa un mayor uso de memoria al compilar desde cero y una caché más grande en proyectos extensos.

[Historial de cambios de Kova](https://kovalang.org/changelog/#v0.3.0) · [Kova 0.3.0](https://github.com/kovalang-org/kova/releases/tag/v0.3.0)
{/article}
