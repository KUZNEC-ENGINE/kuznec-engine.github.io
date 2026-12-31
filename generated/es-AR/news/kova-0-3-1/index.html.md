<!-- servakov: e16070f2d45192069d9c206e5ea55adc90b94256adfcfbea2c558fb0a3fae540 -->
---
title: Kova 0.3.1 corrige un fallo al compilar para producción — KUZNEC
description: Un proyecto podía pasar las verificaciones y funcionar en desarrollo, pero fallar con `InvalidGraph` al compilar con `--release`.
tag: Lenguaje
published: 27 de diciembre de 2026
iso: 2026-12-27
prevurl: /es-AR/news/kova-0-3-0/
prevtitle: Kova 0.3.0 llega a Windows y al navegador
nexturl: /es-AR/news/sdl/
nexttitle: KUZNEC va a usar SDL3
---
{article}
# Kova 0.3.1 corrige un fallo al compilar para producción

![](/kova-0-3-1.webp)

Un proyecto podía pasar las verificaciones y funcionar en desarrollo, pero fallar con `InvalidGraph` al compilar con `--release`. El equipo publicó la corrección el mismo día que salió Kova 0.3.0.

## Cuándo aparecía el problema

El código consultaba un `Map` o un `Set` dentro de un bucle. La entrada al bucle dependía de una variable booleana modificada por una condición anterior. Esa combinación podía hacer fallar al compilador en las versiones 0.2.0 y 0.3.0.

El error no afectaba a los programas que se habían compilado correctamente. Si tu compilación fallaba, ahora podés actualizar el compilador y volver a intentarlo sin reescribir el bucle.

## Cómo se ve en el código

Imaginá un editor que busca un objeto en la capa actual. Si no lo encuentra, recorre las demás capas con una tabla de identificadores. El fragmento en cuestión podría verse así.

```kova
if !found {
    for id in ids {
        total += counts.get(id) ?? 0
    }
}
```

Una condición anterior ya modificó `found`. Si falta una entrada en `counts.get(id)`, se suma cero. La consulta es válida. El fallo aparecía cuando el optimizador procesaba la combinación de las condiciones y el bucle.

![Resultado de compilar el bucle antes y después de la corrección](/figures/k031-es-AR.svg)

## Cómo reconocer el problema

El compilador podía mostrar `a value used before the rebuild bound it` en lugar de `InvalidGraph`. Si el problema solo aparecía al compilar para producción, estos cuatro pasos ayudaban a aislarlo.

```sh
kova version
kova check
kova build
kova build --release
```

Los tres primeros registran la versión, verifican los tipos y generan un ejecutable de desarrollo. El último usa el optimizador. Compará los resultados con la misma revisión del código.

## Dos versiones en un día

La versión 0.3.0 incorporó Windows y WebAssembly. Apenas 46 minutos después de su publicación en GitHub salió 0.3.1 con una sola corrección. Si venís de 0.2.0, revisá también los [cambios de 0.3.0](/es-AR/news/kova-0-3-0/).

[Historial de cambios de Kova](https://kovalang.org/changelog/#v0.3.1) · [Kova 0.3.1](https://github.com/kovalang-org/kova/releases/tag/v0.3.1)
{/article}
