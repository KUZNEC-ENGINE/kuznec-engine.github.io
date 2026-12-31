<!-- servakov: d4824376bb28e710f038656a9d75eee460f41274fdbe9cc2706b07eb114b3922 -->
---
title: Kova 0.3.2 suma sugerencias en el editor — KUZNEC
description: Kova ya tiene su propio servidor de lenguaje.
tag: Lenguaje
published: 28 de diciembre de 2026
iso: 2026-12-28
prevurl: /es-AR/news/sdl/
prevtitle: KUZNEC va a usar SDL3
nexturl: /es-AR/news/kova-0-3-3/
nexttitle: Kova 0.3.3 acelera los programas y reduce el tamaño de las versiones web
---
{article}
# Kova 0.3.2 suma sugerencias en el editor

![](/kova-0-3-2.webp)

Kova ya tiene su propio servidor de lenguaje. Configurá el comando `kova lsp` en un editor compatible con LSP para recibir sugerencias mientras escribís. El servidor usa la entrada y la salida estándar.

## Del autocompletado al cambio de nombre

El autocompletado puede agregar una importación que falta. Si pasás el cursor sobre un nombre, aparece la documentación. También podés saltar de una llamada a su definición. Antes de cambiar un nombre, el servidor verifica todo el paquete. Si el nombre pasara a señalar otro objeto, deja los archivos intactos.

## Cambios en los archivos

Cuando hay una sola interpretación válida, las herramientas de Kova completan las marcas `mut`, `own` o `->` que falten. El formateador también ajusta los comentarios largos. Conviene guardar ese primer cambio en un commit aparte para facilitar la revisión.

## Cómo probar el servidor

En el editor indicá `kova` como ejecutable, `lsp` como único argumento y `stdio` como transporte. Abrí la carpeta del paquete que contiene `kova.toml`. Si usás Zed, podés empezar con la [extensión de KUZNEC](https://github.com/KUZNEC-ENGINE/kova-zed).

Probá cambiarle el nombre a un campo compartido por varios módulos. Primero consultá las referencias y después pedí el cambio. El servidor comprueba si alguna referencia pasaría a apuntar a otro objeto. Resulta muy útil si la escena y el editor usan nombres cortos parecidos.

## Qué significa la flecha

El punto indica una lectura y la flecha marca un método que cambia el objeto. Agregar un vértice modifica la longitud de la lista.

```kova
vertices->push(vertex)
```

Si escribís un punto, `kova check` puede reemplazarlo por la flecha. La decisión de copiar un valor o transferir su propiedad sigue en tus manos. En modo `--release` no se modifica el código, así que omitir una marca todavía produce un error en la integración continua.

## Cuánto tarda la respuesta

![Tiempos de verificación y compilación en Linux con 0.3.1 y 0.3.2](/figures/k032-es-AR.svg)

El equipo midió proyectos de entre unos cientos y 30 000 líneas en Linux x86-64. El gráfico muestra medias geométricas. Para quien usa el editor importa sobre todo la verificación posterior a un cambio. Pasó de 18.3 a 13.9 ms y la compilación de desarrollo después de editar bajó de 52.1 a 40.9 ms.

[Historial de cambios de Kova](https://kovalang.org/changelog/#v0.3.2) · [Kova 0.3.2](https://github.com/kovalang-org/kova/releases/tag/v0.3.2)
{/article}
