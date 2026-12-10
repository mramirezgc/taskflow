# Prompts utilizados

> Estado: completado con los prompts reales que he usado hasta ahora.

## Plantilla de registro

```
### Prompt N: título corto
**Objetivo:** qué quería conseguir
**Prompt:** el texto exacto
**Resultado:** qué salió
**Qué mejoraría:** cómo reformularlo para obtener algo mejor
```

## Registro

### Prompt 1: crear la aplicación base
**Objetivo:** obtener una primera versión funcional de TaskFlow.

**Prompt:**
> Construye una aplicación de tareas llamada TaskFlow que permita crear, completar, eliminar y filtrar tareas. La aplicación debe guardar los datos en LocalStorage, mostrar estadísticas básicas y funcionar correctamente en móvil y escritorio.

**Resultado:** una primera versión con HTML, CSS y JavaScript que cumplía lo básico.

**Qué mejoraría:** el prompt no indicaba el nivel de detalle ni que quería **aprender** el proceso. Después hubo que pedir explicaciones paso a paso y seguir el orden del ejercicio (HTML, CSS, JavaScript, Tailwind).

### Prompt 2: explicar un concepto (Promise)
**Herramienta:** Claude (Claude Code)
**Objetivo:** entender qué es una Promise en JavaScript.

**Prompt:**
> Explícame que es Promise en JavaScript como si fuera un principiante y pon ejemplos

**Resultado:** explicación con la analogía del pedido de una pizza, los 3 estados (pending, fulfilled, rejected), 6 ejemplos de código (crear una Promise, `.then/.catch/.finally`, encadenar, `fetch`, `async/await`, `Promise.all`) y un resumen final.

**Resultado en ChatGPT (mismo prompt):** explicación en 8 apartados numerados: qué es, los 3 estados, cómo se crea (`resolve`/`reject`), `.then()`, `.catch()` y `.finally()`, un ejemplo con `setTimeout` (obtener un usuario), `async/await` con `try/catch`, un mini test de 3 preguntas y un consejo final con los 4 conceptos clave.

**Qué mejoraría:** Pediría también que me ponga un ejemplo con algo de mi proyecto, y que al final me haga unas preguntas para comprobar si lo he entendido. Con Claude eso no lo hizo y con ChatGPT sí.

### Prompt 3: aplicar el concepto al proyecto
**Herramienta:** Claude (Claude Code)
**Objetivo:** usar Promises en TaskFlow.

**Prompt:**
> aplícalo a TaskFlow con una Promise

**Resultado:** `loadTasks()` y `saveTasks()` en `app.js` pasaron a devolver Promises (`resolve`/`reject`), se añadió `persist()` y el primer pintado espera a `loadTasks()`. Se probó en el navegador (añadir tarea, recargar, la tarea sigue ahí).

**Qué mejoraría:** Le diría qué archivo quiero cambiar y qué no debe tocar. Así sé desde el principio qué va a modificar.

### Prompt 4: detectar errores en un código
**Herramienta:** Claude (Claude Code)
**Objetivo:** que encontrara los fallos de un código con una Promise mal escrita.

**Prompt:**
> Detecta si hay algún error:
> (código con `((resolve, reject) ; {`, `const hayIngredientes , true;`, `set() => {` y la variable `tareacompletada`)

**Resultado:** encontró 5 errores: 3 de sintaxis (falta `=>`, falta `=`, falta `setTimeout(`), 1 de variable inexistente por mayúsculas (`tareacompletada`) y 1 detalle menor (espacio sobrante en el texto). Dio el código corregido y explicó cómo se ven estos errores en consola.

**Resultado en ChatGPT (mismo prompt):** una tabla con 4 errores y una fila sobre el cierre `});`, el código corregido con `.then/.catch` añadidos, una explicación por partes y la propuesta de cambiar `hayIngredientes` a `false`.

**Qué mejoraría:** Le pediría que me diga cuántos errores hay y que los ponga en una lista numerada, indicando la línea de cada uno. Así no me confundo con filas poco claras, como la del `});`.

### Prompt 5: generar una función
**Herramienta:** Claude (Claude Code)
**Objetivo:** filtrar tareas completadas y mostrarlas en verde.

**Prompt:**
> Créame una función en JavaScript que reciba una lista de tareas y devuelva solamente las tareas completadas en color verde

**Resultado:** dos funciones separadas: `obtenerCompletadas()` (filtra con `filter`) y `mostrarEnVerde()` (pinta con `style.color`), más una versión para la consola y un ejemplo de uso.

**Resultado en ChatGPT (mismo prompt):** una función `tareasCompletadas()` con `filter`, `map` y `join` que devuelve texto HTML con `<li style="color: green;">`, un ejemplo con `innerHTML` sobre un `<ul id="lista">` y una explicación de qué hace cada método. Usó los datos `nombre` y `completada`.

**Qué mejoraría:** Le diría los nombres de los datos que uso (`text` y `completed`) y que quiero dos funciones separadas: una que filtre y otra que pinte. Así no tengo que adaptar el código después. También le pediría que no use `innerHTML`.

### Prompt 6: integrar la función con Tailwind
**Herramienta:** Claude (Claude Code)
**Objetivo:** llevar la función anterior a TaskFlow usando Tailwind.

**Prompt:**
> Añádela a TaskFlow con Tailwind

**Resultado:** `getCompletedTasks()` en `app.js`, atributo `data-highlight` y variantes de Tailwind (`data-highlight:border-green-600`, etc.) en `index.html`; CSS regenerado con `npm run build:css`. Comprobado en el navegador: verde en "Completadas", gris y tachado en "Todas".

**Qué mejoraría:** Le diría que el color debe aplicarse solo en el filtro "Completadas", y que no cambie el aspecto de las otras pestañas.

### Prompt 7: repetir el patrón con otro caso (pendientes en naranja)
**Herramienta:** Claude (Claude Code)
**Objetivo:** lo mismo que el prompt 5 y 6, pero con las pendientes.

**Prompts:**
> Créame una función en JavaScript que reciba una lista de tareas y devuelva solamente las tareas pendientes en color naranja

> Añádela a TaskFlow con Tailwind

**Resultado:** función `obtenerPendientes()` (filtro con `!tarea.completed`) y, en TaskFlow, `getPendingTasks()` con el atributo `data-pending` y clases `data-pending:*` de Tailwind en naranja. Comprobado en los tres filtros.

**Qué mejoraría:** Como ya sabía cómo lo hizo con el verde, le pediría que use el mismo método, para que el código quede igual y sea más fácil de entender.

### Prompt 8: rol (con y sin)
**Herramienta:** ChatGPT
**Objetivo:** ver cómo cambia la respuesta si le digo a la IA quién es.

**Prompt sin rol:**
> Explícame qué es una función en JavaScript.

**Prompt con rol:**
> Actúa como una profesora de JavaScript para principiantes, con frases cortas y un ejemplo cotidiano. Explícame qué es una función en JavaScript.

**Resultado:** sin rol la respuesta fue más larga y completa: explicó cómo crear una función, llamarla, los parámetros y `return`, y añadió un resumen visual y 3 preguntas. Con rol fue más corta y cercana: usó emojis, la comparó con una cafetera y puso solo 1 pregunta. Pero no explicó `return`.

**Qué aprendí:** el rol cambia el **tono** y la **longitud**. Es útil para que sea más fácil de leer, pero la respuesta tiene **menos contenido**. Si necesito que sea completa, tengo que pedirlo también.

### Prompt 9: few-shot (con y sin ejemplos)
**Herramienta:** ChatGPT
**Objetivo:** ver si dar ejemplos mejora el resultado.

**Prompt sin ejemplos:**
> Convierte esta tarea en una frase corta: {text: "Subir a GitHub", completed: false}

**Prompt con ejemplos:**
> Convierte cada tarea en una frase corta.
> Ejemplo 1: {text: "Comprar pan", completed: true} → "Hecho: Comprar pan"
> Ejemplo 2: {text: "Estudiar", completed: false} → "Pendiente: Estudiar"
> Ahora hazlo con: {text: "Subir a GitHub", completed: false}

**Resultado:** sin ejemplos respondió "Subir el proyecto a GitHub." y no tuvo en cuenta que estaba pendiente. Con ejemplos respondió "Pendiente: Subir a GitHub", con el formato exacto de los ejemplos.

**Qué aprendí:** cuando necesito un **formato concreto**, los ejemplos funcionan mucho mejor que explicarlo con palabras. Con dos ejemplos le basta para copiar el patrón.

### Conclusión de las técnicas

- **Rol:** sirve para cambiar el tono y el nivel de la explicación.
- **Few-shot:** sirve para obtener un formato exacto.
- Los dos se pueden **combinar**: un rol para el tono y ejemplos para el formato.

## Qué he aprendido sobre escribir prompts

- Indicar el **resultado esperado** y las **restricciones** (por ejemplo, "sin cambiar nada" o "solo explicar") evita cambios no deseados.
- Si necesito entender algo, pedir que me lo expliquen **de forma sencilla** y luego repetirlo yo.
