<!-- servakov: 8e28fb54442bc230514f3ec646e4f4a558dc58cf13a1ff3a111ec368156bad06 -->
---
title: Kova 0.3.3 acelera los programas y reduce el tamaño de las versiones web — KUZNEC
description: Una simulación del Juego de la Vida en una grilla plana pasó de 207.7 a 139.4 ms.
tag: Lenguaje
published: 29 de diciembre de 2026
iso: 2026-12-29
prevurl: /es-AR/news/kova-0-3-2/
prevtitle: Kova 0.3.2 suma sugerencias en el editor
nexturl: /es-AR/news/kova-0-4-0/
nexttitle: Kova 0.4.0 llega a iOS y Android
---
{article}
# Kova 0.3.3 acelera los programas y reduce el tamaño de las versiones web

![](/kova-0-3-3.webp)

Una simulación del Juego de la Vida en una grilla plana pasó de 207.7 a 139.4 ms. Fue una de las 29 pruebas del equipo de Kova en Linux x86-64. En promedio, los programas compilados para producción usaron un 6.6 % menos de tiempo de CPU.

## De dónde sale el ahorro

La versión web ya no guarda una cadena aparte con la ubicación de cada verificación. Los mensajes de error se conservan. Una biblioteca de terminal pasó de 363 a 270 KB. Después de comprimirla, el cambio fue de 108 a 99 KB.

## Dónde se nota más la optimización

Pasar estructuras de 64 a 256 bytes por funciones que pueden devolver errores llevó alrededor de la cuarta parte del tiempo de CPU. Las pruebas numéricas `nbody` y `spectralnorm` casi no cambiaron. Dos tareas que intercambiaban un valor incluso tardaron cerca de un 6 % más.

| Prueba | 0.3.2 | 0.3.3 |
| --- | ---: | ---: |
| Paso de estructuras | 114.8 ms | 28.8 ms |
| Ordenamiento | 545.4 ms | 380.4 ms |
| Conversión de precios a texto y vuelta | 434.8 ms | 359.3 ms |
| Caché LRU | 427.7 ms | 390.6 ms |
| JSON | 229.9 ms | 218.9 ms |

## Comparación entre programas completos

En un estudio aparte el equipo de Kova midió el tiempo real de una compilación limpia de producción y la duración de la ejecución del programa resultante. Se comparan distintas implementaciones de una misma tarea. Cambiá de conjunto de datos para ver cómo se mueven los puntos.

{chart}
![Velocidades de compilación y ejecución de filtros JSON con respecto a jq en C](/figures/JSON-es-AR.svg)
{/chart}

Cuanto más a la derecha está un punto, más rápido corre el programa. Cuanto más arriba, más rápido se compila. Las dos escalas son logarítmicas. El programa en C de cada grupo sirve de referencia con un valor de 1×. En la zona superior derecha están los que lo superaron en ambas mediciones.

**JSON.** La compilación limpia de `kjq` llevó 0.1784 s y la ejecución, 0.02732 s. Para `jq` fueron 12.15 y 0.3691 s. La diferencia es de unas 68 veces al compilar y 13.5 al ejecutar. También importa la precisión. `kjq` pasó los 38 filtros y `jq`, `gojq` y `bjq` pasaron 37. El límite de CPU de `gojq` hace que su velocidad sea una cota superior.

**Terminal y Markdown.** La primera prueba usa 12 cargas de vtebench. `cvt` pasó 11 y el resto, las 12. En la segunda se convierte el texto de Pro Git a HTML. La diferencia de velocidad de ejecución entre `kmark` y `md4c` se reduce a 2.125 veces.

Se tomó la mediana de tres repeticiones en un Ryzen 5 8600G con Fedora 43. Se asignaron cuatro procesadores lógicos a la compilación y uno a la ejecución. Los resultados describen estos programas y tareas. No permiten predecir cuántos cuadros por segundo va a mostrar un juego.

[Datos de Kova](https://kovalang.org/#chart) · [Metodología y tiempos](https://github.com/kovalang-org/kova/tree/31c00f8b4547a5196520f0e54bd61dd9599ba8b4/bench/build_vs_run)

## Por qué conviene volver a compilar

El orden de lectura de los operandos podía cambiar el resultado de un cálculo. Si el lado derecho modificaba una estructura, el izquierdo a veces leía los datos ya modificados. Ahora el compilador lee primero el lado izquierdo. También se corrigieron errores en los bucles y en las copias desde la memoria de C.

[Historial de cambios de Kova](https://kovalang.org/changelog/#v0.3.3) · [Kova 0.3.3](https://github.com/kovalang-org/kova/releases/tag/v0.3.3)
{/article}
