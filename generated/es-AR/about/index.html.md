<!-- servakov: 9e93b0389ee2594ee0c237080eeb911476c90248af461a72980a7b63fbbe0381 -->
---
title: El motor — KUZNEC
description: KUZNEC es un motor de propósito general hecho con Kova y SDL3. Queremos que puedas editar una escena con tus propias palabras y probar el resultado mientras corre el proyecto.
---
{about}
# El motor

KUZNEC es un motor de propósito general hecho con Kova y SDL3. Queremos que puedas editar una escena con tus propias palabras y probar el resultado mientras corre el proyecto.

## Cómo conectar un modelo

En el editor vas a poder elegir un modelo de lenguaje e indicar la dirección de su API. Podés usar un servidor local en tu computadora o un servicio externo. Si el servicio requiere autenticación, vas a necesitar una clave de acceso.

El modelo recibirá las acciones disponibles y los datos necesarios para la tarea. Por ejemplo, para ubicar objetos necesita las dimensiones de la escena, las coordenadas y los recursos disponibles. El motor ejecutará las órdenes y devolverá el resultado o un mensaje de error.

## Cómo trabajar con una escena

Abrí una escena con una pista de carreras y seleccioná un tramo. Pedile al motor que coloque diez faroles a lo largo del camino, separados por cinco metros. El motor agregará los objetos a la escena. Si no entran todos, vas a poder cambiar la distancia o la cantidad.

Ejecutá la escena y revisá la iluminación. Si hay demasiada luz, pedile que reduzca a la mitad la intensidad de esos diez faroles. También vas a poder editar las propiedades de un solo objeto o cambiar su comportamiento en el código.

## Qué funciona hoy

Escribimos la simulación de vuelo de [Correo aéreo](/es-AR/news/sdl/) en [Kova](https://kovalang.org/). [SDL3](https://www.libsdl.org/) se encarga de la ventana, los controles, el audio y las órdenes para la placa de video.

Ya tenemos un prototipo de [KON](https://github.com/KUZNEC-ENGINE/KON), un formato de texto para escenas, recursos y configuración. La conexión con modelos de lenguaje y la edición mediante instrucciones todavía están en los planes.

## Cuándo sale KUZNEC

Planeamos lanzar la primera versión de KUZNEC en enero de 2027 junto con SDL 3.6.
{/about}
