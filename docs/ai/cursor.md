# Flujo de trabajo con Cursor

> Estado: bloque 3 completado (instalar, chat, edición inline, Composer, atajos).

## 3.1 Instalar y explorar la interfaz

- **Instalación:** descargué Cursor desde cursor.com y lo instalé con las opciones por defecto.
- **Versión:** Cursor 3.33.38 (instalación de usuario en Windows, canal estable).
- **Plan:** gratuito (licencia gratuita).
- **Proyecto:** abrí la carpeta del proyecto. Al abrirla, Cursor generó un resumen de TaskFlow: qué archivos tiene, cómo funciona cada parte y un primer cambio sugerido (mostrar la fecha de creación de cada tarea, que ya se guarda pero no se ve).

### Zonas de la interfaz

| Zona | Dónde está | Para qué sirve |
|---|---|---|
| Explorador | Izquierda | Ver los archivos del proyecto |
| Editor | Centro | Escribir y leer el código |
| Panel de IA | Derecha | Chat y Composer |
| Terminal | Abajo (`` Ctrl + ` ``) | Ejecutar comandos como `npm` o `git` |

### Qué me llamó la atención

- El resumen coincidía con mi código real: mencionó las Promises de `loadTasks()` y `saveTasks()`, y el verde y el naranja de los filtros.
- Cursor propuso un primer cambio por su cuenta. No lo acepté: los cambios los hago yo, en una rama aparte, después de entenderlos.

## 3.2 Chat contextual

Abrí el chat con `Ctrl + L` y probé dos preguntas, sin aplicar ningún cambio.

| | Pregunta 1 | Pregunta 2 |
|---|---|---|
| **Qué pregunté** | "¿Cómo funciona el filtro de tareas?" | "Explícame cómo funciona `getVisibleTasks` en `@app.js`, como si fuera principiante" |
| **Contexto** | Sin `@` | Con `@app.js` |
| **Qué respondió** | Una visión general: los 3 botones, `currentFilter`, `getVisibleTasks()`, que las estadísticas se calculan sobre `tasks`, el naranja y el verde, y que el asa de reordenar solo sale en "Todas" | Una explicación paso a paso de una sola función: qué hace, las dos piezas que usa (`tasks` y `currentFilter`), qué hace cada línea y dónde se llama desde `render()` |

### Mis respuestas

**¿Cuál fue más precisa y por qué?**
Las dos fueron precisas, porque las dos acertaron con mi código real. La primera lo fue en el funcionamiento general del filtro: explicó los tres botones, qué pasa con las estadísticas, el naranja y el verde, y por qué el asa de arrastrar solo sale en "Todas". La segunda fue más precisa en una sola función (`getVisibleTasks`): explicó línea por línea qué hace y dónde se usa dentro de `render()`.

**¿Mencionó cosas de mi proyecto o respondió en general?**
Las dos mencionaron cosas de mi proyecto, como `currentFilter`, `completed`, `getPendingTasks` y `render()`. Me sorprendió que la primera también usara mi código real aunque no le di el archivo con `@`, porque Cursor ya tiene acceso a toda la carpeta del proyecto. La diferencia fue que en la segunda yo le señalé el archivo `@app.js`, y por eso fue directa a esa función.

**¿Cuál entendí mejor?**
Entendí mejor la segunda, porque me la explicó como a un principiante: primero qué hace la función, luego las dos piezas que usa (`tasks` y `currentFilter`) y después qué hace cada línea. La primera tenía más información de golpe (estilos, estadísticas, asa de reordenar) y me costó más seguirla.

### Nota

La comparación no es del todo justa, porque en la segunda pregunta también pedí que me lo explicara "como a un principiante" y en la primera no.

## 3.3 Edición inline

**Qué hice:** seleccioné la función `toggleTask` en `app.js`, pulsé `Ctrl + K` y pedí:

> Añade un comentario explicando cada línea

**Qué hizo Cursor:** me mostró el cambio en verde y rojo antes de aplicarlo. Añadió 3 comentarios, uno por cada paso de la función (buscar la tarea, invertir `completed` y guardar y redibujar), y no tocó el código.

**Cómo lo comprobé:** antes de aceptar leí cada comentario y comprobé que era cierto. Después de aceptar usé `git diff app.js` y vi solo 3 líneas nuevas que empiezan por `//`. También abrí la app y comprobé que marcar una tarea sigue funcionando.

**Qué aprendí:**

- La edición inline cambia el código **en el sitio**, y puedo aceptar o rechazar el cambio. Con el chat tendría que copiar y pegar yo.
- Me sirve para cambios pequeños en una función concreta.
- La IA hace lo que le pido al pie de la letra. Pedí "cada línea" y comentó todas, aunque alguna es tan obvia que el comentario casi repite el código. Un prompt mejor sería: *"Comenta solo lo que no sea evidente"*.

**Qué mejoraría:** pediría los comentarios solo para las partes difíciles, y le diría que no modifique el código.

## 3.4 Composer (cambios en varios archivos)

**Qué hice:** abrí Composer con `Ctrl + I` y pedí un cambio que afectara a dos archivos:

> Muestra la fecha de creación de cada tarea. Toca @index.html y @app.js. Reutiliza clases de Tailwind que ya existan en la página y no modifiques styles.css ni nada más.

**Qué hizo Cursor:** cambió los dos archivos a la vez:

- En `index.html` añadió un elemento `<time data-created>` debajo del texto de la tarea, y envolvió el texto en un `<div>` para colocarlo.
- En `app.js` creó una función nueva, `formatCreatedAt()`, que convierte `createdAt` en una fecha legible, y la usó en `render()` para rellenar ese elemento.
- No tocó `styles.css`, como pedí.

**Cómo lo comprobé:**

- Revisé el cambio de cada archivo antes de aceptar.
- Comprobé que las clases de Tailwind que usó ya existían en `styles.css`, así que no hizo falta reconstruir el CSS.
- Probé la app: una tarea nueva muestra "Creada el 10 dic 2026, 19:31" en gris y pequeño. Una tarea antigua sin fecha no muestra nada y no rompe la lista.

**Qué me llamó la atención:**

- Respetó mi restricción de no modificar `styles.css`.
- Pensó en el caso de una tarea sin fecha, que yo no había pedido.
- Usó el elemento `<time>` de HTML, que es el adecuado para fechas.

**Diferencia con la edición inline:** la edición inline cambia una función concreta, y Composer coordina cambios en varios archivos que dependen entre sí. Aquí el HTML necesitaba un elemento nuevo y el JavaScript tenía que rellenarlo, y Composer hizo las dos partes juntas.

**Qué mejoraría:** pediría también el formato de la fecha que prefiero (por ejemplo, "10/12/2026") y le diría que me explique cada cambio en palabras sencillas.

## 3.5 Atajos de teclado y productividad

| Atajo | Qué hace |
|---|---|
| `Ctrl + L` | Abre el chat |
| `Ctrl + K` | Edición inline |
| `Ctrl + I` | Composer / agente |
| `Tab` | Acepta la sugerencia de autocompletado |
| `@archivo` | Da contexto a la IA |
| `Ctrl + Enter` | Acepta el cambio propuesto |
| `` Ctrl + ` `` | Abre el terminal |

### Ejemplos de mejora de productividad

Los tiempos son estimaciones mías, no mediciones exactas.

| Ejemplo | Sin Cursor (estimado) | Con Cursor (aproximado) | Qué usé |
|---|---|---|---|
| Comentar la función `toggleTask` | Más de 5 minutos | Menos de 1 minuto | Edición inline (`Ctrl + K`) |
| Mostrar la fecha de creación de cada tarea | Más de 1 hora | Unos 10 minutos, incluyendo revisar y probar | Composer (`Ctrl + I`) |
| Entender cómo funciona `getVisibleTasks` | Más de 20 minutos | Unos 2 minutos | Chat con `@app.js` (`Ctrl + L`) |

### Conclusión del bloque

- Cursor me ahorra más tiempo cuando el cambio **toca varios archivos** o cuando tengo que **entender código que no escribí yo**.
- El tiempo que ahorro en escribir lo gasto en **revisar y probar**, y eso no se puede saltar. Los 10 minutos de la fecha incluyen comprobar el resultado en el navegador.
- Los atajos que más usé fueron `Ctrl + L`, `Ctrl + K` y `Ctrl + I`, uno para cada tipo de tarea: preguntar, cambiar una función y cambiar varios archivos.
