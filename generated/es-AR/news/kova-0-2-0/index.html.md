<!-- servakov: 4794cab20fde727a0bffbe6a319832464b2edceb6612a91e79e6aee8e3f443fe -->
---
title: Kova 0.2.0 ya puede compilarse a sí misma — KUZNEC
description: El equipo reemplazó el compilador escrito en Zig por uno hecho en Kova.
tag: Lenguaje
published: 24 de diciembre de 2026
iso: 2026-12-24
prevurl: /es-AR/news/kova-0-1-0/
prevtitle: Kova debuta con la versión 0.1.0
nexturl: /es-AR/news/kova-0-3-0/
nexttitle: Kova 0.3.0 llega a Windows y al navegador
---
{article}
# Kova 0.2.0 ya puede compilarse a sí misma

![](/kova-0-2-0.webp)

El equipo reemplazó el compilador escrito en Zig por uno hecho en Kova. Con una instalación de Kova ya podés compilarlo desde el código fuente. El lector de encabezados de C sigue en Zig y se distribuye como biblioteca precompilada.

## Cuánto cuesta compilar el compilador

Según las mediciones del equipo, generar la versión de producción del propio compilador pasó de llevar 470 segundos a solo 12.8. El pico de memoria bajó de 9.10 a 1.68 GiB. Estas cifras corresponden a la compilación de Kova en particular.

También hay mejoras para el trabajo diario. En una prueba con 16 árboles de trabajo de un proyecto de 50 000 líneas, las compilaciones incrementales ocuparon 35 MiB en vez de 72. La versión también corrige un error de comparación de campos en programas de producción para ARM64.

## Por qué medir 16 copias de un proyecto

El equipo hizo 20 cambios en cada árbol de trabajo y ejecutó las pruebas después de cada cambio. Los 320 ciclos en una máquina de 12 hilos tardaron 7.79 segundos, casi lo mismo que antes. La mejora principal fue reducir a la mitad el espacio para los resultados intermedios.

La reutilización de resultados en desarrollo se activa para paquetes con al menos 64 KiB de código fuente. Para ver el efecto, compará `kova build` con `kova build --no-cache`. En un ejemplo chico puede que no veas ninguna diferencia.

## Programas más rápidos

![Tiempo de CPU para formatear precios y pasar mensajes](/figures/k02-es-AR.svg)

Otra prueba en Linux x86-64 muestra qué cambia al ejecutar un programa. Escribir cinco millones de líneas con una cantidad fija de decimales llevó 0.77 segundos de CPU en vez de 2.27. El intercambio de mensajes entre tareas en un mismo hilo de trabajo pasó de 3.81 a 1.23 segundos.

## Un detalle al actualizar

En `xs[next(mut n)] = next(mut n)` los dos lados modifican el mismo contador. Antes se evaluaba primero el lado derecho y ahora se calcula primero el índice. Si el resultado depende del orden, escribí los pasos por separado.

```kova
let value: usize = next(mut n)
xs[next(mut n)] = value
```

Así conservás el orden anterior. Solo hay que revisar las asignaciones donde calcular un lado afecta al otro.

[Historial de cambios de Kova](https://kovalang.org/changelog/#v0.2.0) · [Kova 0.2.0](https://github.com/kovalang-org/kova/releases/tag/v0.2.0)
{/article}
