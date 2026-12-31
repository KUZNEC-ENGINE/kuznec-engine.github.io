<!-- servakov: 2297346a9d9144b6641c10c9250420812aa4d7b3dc983c6316fe657b5f2e1f30 -->
---
title: KUZNEC va a usar SDL3 — KUZNEC
description: Elegimos SDL3 para manejar la ventana, la entrada, el audio y los gráficos a través de SDL GPU.
tag: Motor
published: 27 de diciembre de 2026
iso: 2026-12-27
prevurl: /es-AR/news/kova-0-3-1/
prevtitle: Kova 0.3.1 corrige un fallo al compilar para producción
nexturl: /es-AR/news/kova-0-3-2/
nexttitle: Kova 0.3.2 suma sugerencias en el editor
---
{article}
# KUZNEC va a usar SDL3

![Correo aéreo](/flight.webp)

Elegimos SDL3 para manejar la ventana, la entrada, el audio y los gráficos a través de SDL GPU. La pusimos a prueba con Correo aéreo, un juego en el que piloteás un avión postal entre islas y atravesás 15 aros.

## De los controles a la imagen

El juego está escrito en Kova 0.3.1 y llama a SDL 3.4.22 mediante `import c`. Alcanzó con los encabezados de SDL, sin tener que escribir una capa adicional en C. La simulación avanza 120 pasos por segundo y se pausa cuando la ventana pierde el foco.

El avión, las islas y la interfaz comparten una lista de triángulos. Por cuadro bastan una carga de vértices y una llamada de dibujo para la ventana. La GPU se ocupa de la proyección, el recorte y la prueba de profundidad. Si la superficie de la ventana no está disponible, el juego omite el dibujo de ese cuadro.

## Qué comprobamos

Siete pruebas cubren la simulación, el reinicio, el paso por el borde de un aro, la ruta completa, la generación de vértices, los eventos de SDL y el audio en un dispositivo virtual. Capturamos el inicio, el vuelo, una victoria de 15 sobre 15 y una derrota en Windows x64 con Direct3D 12 y una GeForce RTX 4070 Ti SUPER. Al ejecutar el juego desde otra carpeta obtuvimos una imagen del vuelo idéntica byte por byte.

En un Ryzen 5 7600, la mediana de siete compilaciones de producción sin caché fue de **536 ms**. Después de cambiar la velocidad fue de 527 ms. La medición incluye el enlazado con SDL3. Quedan afuera la compilación de los shaders, la copia de la DLL y el arranque del juego.

## Entre dos cuadros

A 60 cuadros por segundo la simulación suele avanzar dos pasos por cuadro. Si la ventana se cuelga un instante, el avión podría atravesar varios aros de golpe. Por eso el juego acumula como máximo 100 ms por cuadro. Con pasos de 1/120 s son doce pasos. Los eventos y las órdenes de dibujo quedan en un mismo hilo.

![El vuelo de referencia termina con los 15 aros superados](/won.webp)

Para guardar una captura, el juego hace otra pasada con la misma cámara, espera a la GPU y lee la textura. El vuelo normal evita esa espera en cada cuadro. Medir el tiempo de una captura daría una idea equivocada de la velocidad de dibujo.

## Por qué un vértice ocupa 20 bytes

Cuatro valores `f32` ocupan 16 bytes. El color en un `u32` agrega otros cuatro. Tres partes tienen que coincidir. La estructura de Kova almacena los datos, SDL define los desplazamientos y el paso, y el shader HLSL lee los atributos. Cuando modificás una parte, tenés que revisar las otras dos.

[Formato del vértice en gpu.kova](https://github.com/KUZNEC-ENGINE/sdl-experiment/blob/main/game/src/gpu.kova) · [Eventos y simulación en loop.kova](https://github.com/KUZNEC-ENGINE/sdl-experiment/blob/main/game/src/loop.kova)

## De dónde sale el medio segundo

![Medianas de siete verificaciones, compilaciones limpias y recompilaciones](/figures/flight-es-AR.svg)

Los diez archivos de Kova suman 1 276 líneas. Incluso con las pruebas ocupan 48 600 bytes. Kova 0.3.1 empieza a reutilizar resultados en desarrollo a partir de 64 KiB. El proyecto todavía no llega a ese tamaño. Conviene tomar con cautela la diferencia entre 536 y 527 ms. Las siete compilaciones limpias de producción tardaron entre 523 y 611 ms.

Necesitás Direct3D 12 y Shader Model 6.0. Descomprimí el archivo completo y dejá `SDL3.dll` y los dos archivos DXIL junto al ejecutable. Usá la barra espaciadora para arrancar, las flechas o WASD para pilotear y R para volver a empezar.

## Qué sigue

Hoy la CPU reconstruye el avión y las islas en cada cuadro. Queremos guardar los modelos en la GPU y enviar solo las transformaciones para comparar ambas opciones en la misma ruta. Todavía falta preparar los shaders y hacer las pruebas para Vulkan y Metal.

[Descargá Correo aéreo para Windows x64](https://github.com/KUZNEC-ENGINE/sdl-experiment/releases/latest/download/skyline-win64.zip) · [Código del juego](https://github.com/KUZNEC-ENGINE/sdl-experiment)

[Resultados del experimento](https://github.com/KUZNEC-ENGINE/sdl-experiment/blob/main/INSIGHTS.md)
{/article}
