<!-- servakov: 46a76fef449c1c85834e8bc2debf1c2e2496c0c6e499377be66712722062d775 -->
---
title: Kova 0.4.0 llega a iOS y Android — KUZNEC
description: Por primera vez podés integrar una biblioteca escrita en Kova en una aplicación móvil.
tag: Lenguaje
published: 31 de diciembre de 2026
iso: 2026-12-31
prevurl: /es-AR/news/kova-0-3-3/
prevtitle: Kova 0.3.3 acelera los programas y reduce el tamaño de las versiones web
---
{article}
# Kova 0.4.0 llega a iOS y Android

![](/kova-0-4-0.webp)

Por primera vez podés integrar una biblioteca escrita en Kova en una aplicación móvil. La aplicación se ocupa del arranque y la interfaz. La lógica compartida, como el cálculo del movimiento, puede vivir en Kova detrás de funciones marcadas con `export c fn`.

## Qué genera el compilador

Para iOS obtenés un XCFramework que sirve tanto para el dispositivo como para el simulador en Apple Silicon. En Android se generan un archivo de cabecera y dos bibliotecas, una dinámica y otra estática. Es una versión preliminar. Todavía no podés ejecutar programas ni pruebas con los comandos de Kova en estas plataformas.

Ahora podés listar las plataformas en `kova.toml` y elegir archivos y bibliotecas de C para cada una. Así, el código de ventanas de Windows y el de Linux pueden convivir en el mismo paquete.

## Dónde termina la aplicación y empieza la biblioteca

Imaginá un editor de niveles para el celular. La interfaz nativa se encarga de los gestos y de elegir archivos. Un módulo compartido puede identificar los objetos dentro de un rectángulo de selección. Recibe coordenadas y expone el resultado a través de C. Así, las dos aplicaciones usan el mismo algoritmo.

![Un paquete de Kova genera un XCFramework para iOS y bibliotecas para Android](/figures/k04-es-AR.svg)

Para compilar la biblioteca, dejá afuera `main` y los programas de `cmd/`. Ejecutá los cálculos costosos fuera del hilo de la interfaz. Un `panic` en Kova termina el proceso completo de la aplicación.

- **iOS 17.4 en adelante.** Necesitás una Mac con Apple Silicon y Xcode. El destino `ios-arm64` verifica los encabezados de C con los SDK del dispositivo y del simulador.
- **Android 10 en adelante.** Usá una versión estable del NDK a partir de r28. Los destinos son `android-arm64` y `android-x86_64`. Podés distribuir la biblioteca dinámica con la aplicación o enlazar la estática.

## Archivos según la plataforma

Tomemos un reloj de escritorio. Guardá la lógica común en `clock.kova` y las implementaciones nativas en `native.linux.kova` y `native.macos.kova`. El paquete necesita una lista de destinos.

```toml
name = "clock"
version = "0.1.0"
targets = ["linux-x86_64", "macos-arm64"]
```

Un archivo sin sufijo participa en todas las compilaciones. Si también definís la función para Linux en ese archivo, en Linux aparecerá dos veces. Verificá ambas variantes por separado.

```sh
kova check --target=linux-x86_64
kova check --target=macos-arm64
```

La verificación de tipos omite el enlazado, así que la falta de una biblioteca puede aparecer recién al compilar. El equipo usó emuladores de Android y el simulador de iOS. Para llevar KUZNEC a celulares reales habrá que hacer pruebas en esos equipos.

## Nuevas herramientas de la biblioteca

Ahora podés leer CSV en memoria, procesar las filas y registrar mensajes en JSON en la salida de errores. Un editor podría importar parámetros de un nivel desde una tabla y mantener los diagnósticos separados de los datos de la escena.

## Al actualizar

Una compilación de producción con 0.3.3 podía leer un valor anterior después de escribir un campo. El equipo recomienda volver a compilar y desplegar los programas y las bibliotecas. Revisá también las importaciones. Después de `import std::http`, el tipo de la solicitud se escribe `http::Request`.

[Historial de cambios de Kova](https://kovalang.org/changelog/#v0.4.0) · [Kova 0.4.0](https://github.com/kovalang-org/kova/releases/tag/v0.4.0)
{/article}
