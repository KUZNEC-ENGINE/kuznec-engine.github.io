<!-- servakov: 2bb00a2f8f9315b7976492d2c0ec72834067e2e64fe1efe10e67e6dc83d7512b -->
---
title: KON, un formato común para escenas y recursos — KUZNEC
description: KON 0.1.0 permite ver objetos completos mientras llega el texto de la escena. Comparamos su rendimiento con Godot TRES y TOML++.
tag: Motor
published: 28 de diciembre de 2026
iso: 2026-12-28
prevurl: /es-AR/news/kova-0-3-2/
prevtitle: Kova 0.3.2 suma sugerencias en el editor
nexturl: /es-AR/news/kova-0-3-3/
nexttitle: Kova 0.3.3 acelera los programas y reduce el tamaño de las versiones web
---
{article}
# KON, un formato común para escenas y recursos

![Un claro con pinos sobre la grilla isométrica de KON](/kon.webp)

¿Cómo puede el editor mostrar el primer pino mientras un modelo de lenguaje todavía está describiendo la luz del sol? Esa pregunta nos llevó a crear **KON (Kova Object Notation)**, un formato de texto para escenas, recursos y ajustes de KUZNEC. La [primera versión](https://github.com/KUZNEC-ENGINE/KON/commit/f00f70b231a0767b0c68f99cedaa555b4fe85201) incluye una biblioteca en Kova, una herramienta de línea de comandos para validar archivos y una vista previa de documentos incompletos.

## Cómo lee una escena el programa

En el claro hay un pino y una fuente de luz. Unas pocas líneas describen el árbol. La geometría se guarda aparte, así que podés usar un único archivo `pine.glb` para todo un bosque.

```kon
Scene {
    name: "Clearing",
    entities: [
        Entity {
            id: "pine_01",
            mesh: Resource("trees/pine.glb"),
            position: Vec3(2.0, 0.0, 5.0),
        },
        Light {
            id: "sun",
            color: Color(1.0, 0.85, 0.6),
            intensity: 3.0,
        },
    ],
}
```

Cada objeto tiene una etiqueta de tipo y campos con nombre. Con un `id` estable, el editor podrá encontrar el mismo pino aunque cambie el orden de los objetos. Para moverlo, al modelo le alcanza con modificar `position` en `pine_01`. En Git vas a ver qué coordenadas cambiaron.

La expresión `Vec3(2.0, 0.0, 5.0)` guarda tres números con la etiqueta `Vec3`. Del mismo modo, `Resource("trees/pine.glb")` guarda una ruta. Al analizar el texto, KON no ejecuta código ni abre el archivo del modelo. El cargador del motor tendrá que comprobar que la ruta apunte a un recurso permitido del proyecto.

Los nodos se guardan en posiciones consecutivas de la memoria. El índice `next` de cada nodo apunta al primer elemento que sigue a todo su subárbol. Para pasar del pino a la luz, el programa puede consultar un solo índice. Las cadenas hacen referencia a fragmentos del texto original y las secuencias de escape se decodifican cuando se leen.

## Mientras el modelo sigue escribiendo

A medida que llegan fragmentos, el editor puede pasar el texto acumulado a `kon::preview(source, "entities")`. Probamos el ejemplo en tres momentos de la transmisión.

- El texto se corta justo después de `intensity:`. Solo el pino está completo. La luz todavía no aparece en la vista previa.
- Llega la llave que cierra `Light`. Ya están disponibles los dos objetos, aunque la lista y la escena sigan abiertas.
- Llegan los últimos delimitadores. Ahora `complete` vale `true`.

La versión 0.1.0 vuelve a analizar todo el texto acumulado en cada llamada y devuelve una instantánea de los objetos completos. El editor debe reemplazar la vista previa anterior, o en cada actualización aparecería una copia más del mismo pino. Si hay un error, puede conservar la última vista válida. Si cancelás la operación, puede descartarla por completo.

Antes de guardar hay que validar el documento entero con `kon::parse`. Todavía queda integrar en KUZNEC la validación del esquema, la resolución de referencias y la aplicación de los cambios a la escena.

{stream}
Sumemos tres pinos más al claro, agreguemos unas rocas y encendamos la luz del sol. En esta demo el código llega de a un token. La biblioteca KON, compilada para el navegador, analiza el texto cada vez que llega uno.
{/stream}

## Cómo lo hace Godot

En [Godot](https://docs.godotengine.org/en/stable/engine_details/file_formats/tscn.html), el archivo `.tscn` describe el árbol de nodos de una escena. Podés declarar un modelo externo en una sección `[ext_resource]` y hacer referencia a su identificador con `ExtResource`. También podés guardar un material dentro de la escena o como un [recurso](https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html) `.tres` para compartirlo entre varias escenas.

En KUZNEC pensamos usar la extensión `.kon` tanto para la escena como para un material independiente. La etiqueta de la raíz, por ejemplo `Scene` o `Material`, permitirá distinguirlos. Godot ya tiene un cargador que convierte la descripción de un recurso en un objeto del motor. Hoy la biblioteca KON permite trabajar con los datos por separado.

Por ejemplo, el material de las hojas del pino podría guardarse en `materials/needles.kon`.

```kon
Material {
    albedo: Color(0.08, 0.32, 0.19),
    roughness: 0.8,
}
```

En la descripción del pino podrías agregar el campo `material: Resource("materials/needles.kon")`. Con un solo cambio en `albedo` modificarías el tono de las hojas en todas las escenas que usen ese material. Los nombres de los campos ilustran un posible esquema del motor.

## Cuánto lleva procesar 10 000 objetos

Las tres implementaciones procesaron los mismos registros. Cada uno incluía una clave estable, posición, rotación, escala, ruta de la malla, visibilidad y capa. Para Godot usamos un recurso de texto **TRES**. La prueba no incluía crear nodos a partir de una escena `.tscn` ni cargar los modelos.

**En memoria** medimos cuánto lleva convertir la estructura en texto y volver a analizarlo. Una barra más corta indica menos tiempo. Cada operación tiene su propia escala.

{timings}
| Formato | Escritura, ms | Análisis, ms |
| --- | ---: | ---: |
| KON | 3.4520 | 7.3979 |
| Godot TRES | 62.4180 | 55.3560 |
| TOML++ | 72.1006 | 237.208 |
{/timings}

El análisis llevó 7.3979 ms con KON y 55.3560 ms con Godot TRES, una diferencia de unas **7.5 veces**. KON copia el texto original y arma una secuencia de nodos que apuntan a ese texto. Godot y TOML++ crean sus propias estructuras de datos, así que el trabajo varía según la implementación.

**En las pruebas con archivos**, el tiempo de guardado incluye convertir los datos en texto. La carga incluye leer y analizar el archivo. En Godot también interviene `ResourceLoader`.

{timings}
| Formato | Guardado, ms | Carga, ms |
| --- | ---: | ---: |
| KON | 4.4240 | 13.0486 |
| Godot TRES | 73.0650 | 170.4120 |
| TOML++ | 77.3286 | 241.515 |
{/timings}

El tamaño también importa. Con sangría, KON ocupa 2 569 212 bytes, TRES ocupa 1 749 346 y TOML ocupa 1 739 178. El comando `kon compact` reduce el archivo KON a 1 459 197 bytes. Para medir los tiempos usamos la versión con sangría.

Hicimos las pruebas en Windows con un Ryzen 5 7600, una compilación de producción con Kova 0.3.1, Godot 4.8 y TOML++ 3.4.0 compilado con GCC 15.2 y `-O3`. Después de dos ejecuciones de calentamiento tomamos la mediana de 11 mediciones. Verificamos los valores de los campos y comprobamos que se conservaran al guardar y volver a leer los datos. Estos tiempos no permiten predecir cuándo se verá el primer cuadro de un juego.

## Probá KON

Guardá el primer ejemplo como `clearing.kon`. Desde la raíz del repositorio de KON, compilá la herramienta y verificá la escena.

```sh
kova build --release
kova-out/release/kon check clearing.kon
kova-out/release/kon compact clearing.kon
```

La verificación debería mostrar `OK: 18 nodes`. El último comando imprime la versión compacta en la terminal y deja intacto el archivo original.

[Repositorio de KON](https://github.com/KUZNEC-ENGINE/KON) · [Especificación](https://github.com/KUZNEC-ENGINE/KON/blob/main/KON_SPEC.md) · [Método y resultados de las pruebas](https://github.com/KUZNEC-ENGINE/KON/blob/f00f70b231a0767b0c68f99cedaa555b4fe85201/README.md#benchmark)
{/article}
