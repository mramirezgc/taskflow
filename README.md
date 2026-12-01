# TaskFlow

Aplicación web de gestión de tareas. Permite **crear, completar, eliminar y filtrar** tareas, muestra **estadísticas en tiempo real** y guarda los datos en el navegador mediante **LocalStorage**. Diseño responsive para móvil y escritorio.

> Proyecto de prácticas · HTML, CSS y JavaScript sin dependencias.

## Demo

🔗 _Pendiente de añadir: URL de Vercel tras el despliegue_

## Características

- Crear tareas con descripción y prioridad (alta, media, baja)
- Marcar tareas como completadas / pendientes
- Eliminar tareas (una a una o todas las completadas)
- Filtrar por: todas, pendientes, completadas
- Estadísticas: total, pendientes, completadas y barra de progreso
- Persistencia con LocalStorage: las tareas siguen ahí al recargar
- Responsive (Flexbox + media queries)
- Accesible: navegación por teclado, `label`, atributos `aria-*`, foco visible
- Animaciones suaves (respeta `prefers-reduced-motion`)

## Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 semántico | Estructura (`header`, `main`, `aside`, `template`…) |
| CSS3 | Variables, Flexbox, media queries, animaciones |
| JavaScript (ES6+) | Lógica, renderizado del DOM, LocalStorage |

## Estructura del proyecto

```
TaskFlow/
├── index.html      # Estructura de la página
├── styles.css      # Estilos y diseño responsive
├── app.js          # Lógica de la aplicación
├── dev-server.js   # Servidor local opcional (Node.js)
└── docs/           # Documentación del proceso
```

## Ejecutar en local

Opción 1: abrir `index.html` directamente en el navegador.

Opción 2: con Node.js instalado:

```bash
node dev-server.js
# abre http://localhost:5173
```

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

## Despliegue

Sitio estático desplegado en Vercel conectado a este repositorio: cada `push` a `main` publica una nueva versión automáticamente.

## Autoría

Desarrollado por _[tu nombre]_ como ejercicio de prácticas.
