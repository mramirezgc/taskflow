# TaskFlow

Aplicación web de gestión de tareas. Permite **crear, completar, eliminar y filtrar** tareas, muestra **estadísticas en tiempo real** y guarda los datos en el navegador mediante **LocalStorage**. Diseño responsive para móvil y escritorio.

> Proyecto de prácticas · HTML, CSS y JavaScript sin dependencias.

## Demo

🔗 **https://taskflow-ashen-sigma-91.vercel.app/**

## Características

- Crear tareas con descripción y prioridad (alta, media, baja)
- Marcar tareas como completadas / pendientes
- Eliminar tareas (una a una o todas las completadas)
- Reordenar tareas arrastrando el asa (ratón, dedo o lápiz) o con el teclado (flechas ↑ ↓); el orden se guarda
- Filtrar por: todas, pendientes, completadas
- Estadísticas: total, pendientes, completadas y barra de progreso
- Persistencia con LocalStorage: las tareas siguen ahí al recargar
- Responsive con Tailwind (Flexbox + breakpoint `md`)
- Accesible: navegación por teclado, `label`, atributos `aria-*`, foco visible
- Animaciones suaves (respeta `prefers-reduced-motion`)

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 semántico | Estructura (`header`, `main`, `aside`, `template`…) |
| Tailwind CSS v4 | Estilos con clases de utilidad (diseño responsive, estados, animaciones) |
| JavaScript (ES6+) | Lógica, renderizado del DOM, LocalStorage |

## Estructura del proyecto

```
TaskFlow/
├── index.html      # Estructura de la página (con clases de Tailwind)
├── src/input.css   # Fuente de Tailwind: tema y estilos base
├── styles.css      # CSS GENERADO por Tailwind (no editar a mano)
├── app.js          # Lógica de la aplicación
├── dev-server.js   # Servidor local opcional (Node.js)
├── package.json    # Dependencias y scripts
└── docs/           # Documentación del proceso
```

## Ejecutar en local

Con Node.js instalado:

```bash
npm install          # solo la primera vez
npm start            # abre http://localhost:5173
```

## Trabajar con Tailwind

`styles.css` se genera a partir de `src/input.css` escaneando las clases usadas en `index.html` y `app.js`. Tras cambiar clases, regenera el CSS:

```bash
npm run build:css    # compila una vez
npm run watch:css    # recompila automáticamente al guardar
```

`styles.css` se sube al repositorio ya compilado, así Vercel sirve el sitio sin necesidad de ejecutar ningún paso de compilación.

## Modelo de datos

Cada tarea es un objeto guardado en LocalStorage bajo la clave `taskflow.tasks`:

```json
{
  "id": "uuid-único",
  "text": "Preparar la reunión",
  "priority": "high",
  "completed": false,
  "createdAt": 1764600000000
}
```

## Cómo funciona

1. El array `tasks` es la única fuente de verdad.
2. Cada cambio (añadir, completar, borrar) llama a `update()`, que **guarda** en LocalStorage y **vuelve a dibujar** la interfaz.
3. `render()` clona la `<template>` HTML por cada tarea visible según el filtro activo y recalcula las estadísticas.

## Accesibilidad

- Cada campo tiene su `<label>`; el texto de la tarea está asociado a su checkbox.
- Todo es manejable con teclado (Tab, Espacio, Enter) con indicador de foco visible.
- Enlace "Saltar al formulario", `aria-live` en la lista y `role="progressbar"` en el progreso.
- El texto de las tareas se inserta con `textContent` para evitar inyección de HTML.

## Reordenar tareas (drag and drop)

Se implementa con **Pointer Events** (`pointerdown`, `pointermove`, `pointerup`), que funcionan igual con ratón y pantallas táctiles (la API nativa `draggable` de HTML5 no funciona bien en móvil).

1. Al pulsar el asa se marca la tarea (`data-dragging`) y se captura el puntero.
2. Al mover, `document.elementFromPoint` detecta sobre qué tarea está el puntero y se coloca el elemento antes o después según la mitad.
3. Al soltar, se lee el nuevo orden del DOM, se reordena el array `tasks` y se guarda en LocalStorage.

Alternativa accesible: con el asa enfocada, las flechas ↑ ↓ mueven la tarea, y un `aria-live` anuncia la nueva posición. El asa solo aparece con el filtro "Todas".

## Despliegue

Sitio estático desplegado en Vercel conectado a este repositorio: cada `push` a `main` publica una nueva versión automáticamente.

## Autoría

Desarrollado por [mramirezgc](https://github.com/mramirezgc) como ejercicio de prácticas.
