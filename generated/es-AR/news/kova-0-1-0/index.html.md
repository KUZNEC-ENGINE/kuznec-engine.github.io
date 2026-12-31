<!-- servakov: 8f23516b2f0149e2c9d2bf63f740c699b2046b7043058ca1af503f8ccb44c1cc -->
---
title: Kova debuta con la versión 0.1.0 — KUZNEC
description: La primera versión de Kova trae paquetes listos para Linux y macOS.
tag: Lenguaje
published: 15 de diciembre de 2026
iso: 2026-12-15
nexturl: /es-AR/news/kova-0-2-0/
nexttitle: Kova 0.2.0 ya puede compilarse a sí misma
---
{article}
# Kova debuta con la versión 0.1.0

![](/kova-0-1-0.webp)

La primera versión de Kova trae paquetes listos para Linux y macOS. Para empezar, descomprimí el archivo de tu plataforma. Si movés el compilador, mantené la carpeta `kova-runtime` a su lado.

## Qué se podía compilar desde el primer día

Las plataformas iniciales eran Linux en x86-64 y ARM64, y macOS en Apple Silicon. El comando `kova` reunía compilador, formateador, pruebas, gestión de paquetes y documentación. Para un programa escrito solo en Kova no hacía falta instalar LLVM por separado. Con un proyecto vacío podías probar el ciclo completo.

```sh
kova init hello
cd hello
kova run
kova test
```

Usá `kova doc` para leer la documentación local. Cuando la sintaxis cambia de una versión a otra, esa documentación tiene una ventaja. Coincide con el compilador instalado.

## Cómo leer código Kova

Supongamos que un editor carga el nombre de una escena desde un archivo. Si la escena pasa a ser dueña de la cadena, `own` marca la transferencia. Si el editor necesita su propia copia, aparece `.clone()`. Podés ver la decisión en la propia llamada.

![Para una cadena, own transfiere la propiedad y clone genera una copia](/figures/k01-es-AR.svg)

Los cambios de estado también se ven en la sintaxis. El punto llama a un método de lectura y la flecha `->` señala una modificación. Las operaciones con archivos reciben `std::Io` y `try` indica una posible falla.

## Qué aporta a un motor

La primera versión ya daba acceso directo a C mediante `import c` y un archivo `c.h`. Eso permite integrar bibliotecas con encabezados de C. Otra función útil era `testing::World`. Una prueba puede controlar el tiempo virtual, el disco y el orden de las tareas. Si un error depende de una secuencia específica de eventos, la misma semilla permite reproducirlo.

[Descripción del lenguaje en su lanzamiento](https://github.com/kovalang-org/kova/blob/v0.1.0/README.md)

## Un detalle para quienes usan ARM64

Después del lanzamiento se detectó un error de optimización. Al comparar dos estructuras campo por campo, el resultado podía ser incorrecto si el compilador sabía de antemano que uno de los primeros campos valía cero.

El problema afectaba a los programas de producción para ARM64 en Linux y macOS. En desarrollo y en x86-64 el resultado era correcto. La solución llegó con Kova 0.2.0, así que conviene volver a compilar los programas optimizados para ARM64 que se generaron con la primera versión.

[Historial de cambios de Kova](https://kovalang.org/changelog/#v0.1.0) · [Kova 0.1.0](https://github.com/kovalang-org/kova/releases/tag/v0.1.0)
{/article}
