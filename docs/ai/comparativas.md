# Comparativas de herramientas de IA

> Estado: completado con las herramientas que he probado de verdad (Claude y ChatGPT).

## Criterios de comparación

Criterios que considero útiles para elegir una herramienta de apoyo al desarrollo:

- **Calidad del código** que propone (¿funciona a la primera? ¿es legible?)
- **Comprensión del contexto** del proyecto (¿tiene en cuenta los archivos existentes?)
- **Explicación**: ¿me ayuda a entender lo que hace, o solo da código?
- **Control**: ¿puedo revisar y deshacer los cambios fácilmente?
- **Coste y límites de uso**
- **Privacidad**: qué datos del proyecto comparte con la herramienta

## Tabla comparativa

| Herramienta | Para qué la probé | Pros | Contras | Valoración (1-5) |
|---|---|---|---|---|
| Claude (Claude Code) | Explicar Promises, detectar errores, generar funciones y modificar TaskFlow directamente (ver `prompts.md`, prompts 2 a 7) | Explica con analogías y ejemplos; encontró los 5 errores; edita los archivos del proyecto y comprueba el resultado en el navegador | A veces da mucha información de golpe (por ejemplo, 6 ejemplos seguidos), y para empezar desde cero puede ser demasiado. Explica más rápido que ChatGPT y no me puso ningún test para comprobar si lo había entendido. Como cambia los archivos de mi proyecto, tengo que revisar lo que ha modificado antes de aceptarlo. | 4 |
| ChatGPT | Explicar Promises, detectar errores y generar una función (los mismos prompts 2, 4 y 5 que a Claude) | Explicación ordenada por apartados numerados, con analogía de la pizza, ejemplo de usuario con `setTimeout`, `async/await` con `try/catch` y un mini test de 3 preguntas al final | No conoce mi proyecto, así que usó nombres inventados (`nombre`, `completada`) y tuve que adaptarlos. En el código usó `innerHTML`, que es menos seguro. Al detectar errores puso una fila sobre el `});` sin decir qué fallaba y me confundió, y no explicó por qué la variable fallaba tarde. | 4 |

## Mismas preguntas a cada herramienta

Se hicieron las mismas preguntas a cada herramienta (los textos exactos están en `prompts.md`):

1. Explicar qué es una Promise a un principiante, con ejemplos.
2. Detectar los errores de un código con una Promise mal escrita.
3. Generar una función que devuelva las tareas completadas en verde (y luego las pendientes en naranja).

| Pregunta | Claude (Claude Code) | ChatGPT |
|---|---|---|
| Qué respondió a "explica Promise" | Analogía de la pizza, 3 estados tras una tabla, 6 ejemplos (crear, `.then/.catch/.finally`, encadenar, `fetch`, `async/await`, `Promise.all`), resumen y un ejercicio para practicar | Analogía de la pizza, 3 estados, 5 ejemplos (crear, `.then`, `.catch`, usuario con `setTimeout`, `async/await` con `try/catch`), mini test de 3 preguntas y consejo de 4 conceptos clave |
| Qué errores detectó en el código | 5: 3 de sintaxis, 1 de variable inexistente, 1 detalle menor | 4 errores claros en una tabla (`;` en vez de `=>`, `,` en vez de `=`, `set()` en vez de `setTimeout()`, variable `tareacompletada` sin declarar) y una fila sobre el cierre `});` sin concretar qué falla |
| Qué código generó (completadas en verde) | `obtenerCompletadas()` con `filter` + `mostrarEnVerde()` | Una sola función `tareasCompletadas()` con `filter` + `map` + `join` que devuelve un texto HTML con `<li style="color: green;">`, y un ejemplo que lo mete en la página con `innerHTML` |

### Diferencias observables en la explicación de Promise

- **Contenido que solo está en Claude:** encadenar promesas, `fetch` (un caso real con una API) y `Promise.all`.
- **Contenido que solo está en ChatGPT:** el ejemplo del usuario con `setTimeout`, la tabla de `.then/.catch/.finally` y un mini test de 3 preguntas para comprobar lo aprendido.
- **Formato:** ChatGPT numera las secciones (1 a 8) y va más despacio, paso a paso. Claude es más compacto y acaba con un resumen y un ejercicio para pegar en la consola.
- **Lo que ambos hacen:** usan la analogía de la pizza, explican los 3 estados y `async/await` con `try/catch`.

### Diferencias observables al detectar errores

- **Errores que encontraron los dos:** el `;` en lugar de `=>`, la coma en lugar de `=`, `set()` en lugar de `setTimeout()` y la variable `tareacompletada` que no existe.
- **Solo en Claude:** explica que el fallo de la variable no aparece hasta pasados los 2 segundos (porque está dentro del `setTimeout`) y avisa del espacio sobrante en `" Tarea completa"`. Cuenta 5 errores en total.
- **Solo en ChatGPT:** una fila sobre el cierre `});` sin decir qué error hay, y una explicación del código corregido por partes (primero, segundo, tercero...). En su código corregido quitó el espacio de `" Tarea completa"`, pero no lo dijo como error.
- **La variable:** ChatGPT resolvió el fallo usando `hayIngredientes` en el `if`. Claude renombró la variable a `tareaCompletada` para que coincidieran los dos nombres.
- **Final:** los dos añaden `.then/.catch` para leer el resultado y proponen cambiar el valor a `false` para ver el otro camino.

### Diferencias observables al generar código (completadas en verde)

- **Qué devuelve la función:** la de Claude devuelve las tareas (un array) y otra función las pinta. La de ChatGPT hace todo en una: devuelve un texto HTML ya con el color verde.
- **Cómo escribe en la página:** Claude crea cada `<li>` con `createElement` y `textContent`. ChatGPT usa una plantilla de texto con `innerHTML`. Con `innerHTML`, si el nombre de una tarea contuviera HTML, se interpretaría como código (en TaskFlow los nombres los escribe el usuario, por eso la app usa `textContent`).
- **Nombres de los datos:** ChatGPT usa `nombre` y `completada`. Claude usó `text` y `completed`, que son los de TaskFlow, porque tenía el proyecto delante. ChatGPT no conocía TaskFlow.
- **Extras:** Claude añade una versión para la consola y explica la diferencia con `!` en la de pendientes. ChatGPT explica qué hace cada método (`filter`, `map`, `join`) y dice qué HTML hace falta (`<ul id="lista">`).
- **Lo que ambos hacen:** usan `filter` para quedarse solo con las completadas, dan un ejemplo de uso y pintan en verde con un estilo en línea.

## Cuál lo hizo mejor

- **Explicó mejor los conceptos:** ChatGPT. Me explicó la Promise por apartados numerados, poco a poco, y al final me puso un mini test de 3 preguntas para comprobar si lo había entendido. Claude me dio más ejemplos (como `fetch` y `Promise.all`), pero para empezar desde cero me resultó más fácil seguir los pasos de ChatGPT.

- **Detectó mejor los errores:** Claude. Los dos encontraron los 4 errores principales (el `;` en vez de `=>`, la coma en vez de `=`, `set()` en vez de `setTimeout()` y la variable que no existía). Pero Claude también vio el espacio de más en `" Tarea completa"` y me explicó por qué el error de la variable tardaba 2 segundos en salir. ChatGPT puso una fila sobre el `});` sin decir qué fallaba, y eso me confundió.

- **Generó mejor código:** Claude. Separó el código en dos funciones: una que filtra y otra que pinta. Además usó los mismos nombres que mi proyecto (`text` y `completed`) y `textContent`, que es más seguro. ChatGPT hizo todo en una función con `innerHTML`, que si el texto de la tarea llevara HTML lo interpretaría como código. Eso sí, el código de ChatGPT era corto y fácil de leer, y explicó qué hace `filter`, `map` y `join`.

- **Diferencias que he encontrado:** ChatGPT explica más despacio y con ejercicios, así que es mejor para aprender. Claude es más compacto y trabaja directamente con los archivos de mi proyecto: me modificó TaskFlow, lo probó en el navegador y lo dejó funcionando. ChatGPT no conocía mi proyecto, así que usó nombres inventados (`nombre`, `completada`) y tuve que adaptarlos yo.

## Conclusión

Usaría ChatGPT para **aprender cosas nuevas**. Lo explica poco a poco y me pone preguntas para ver si lo he entendido.

Usaría Claude para **trabajar en mi proyecto**. Puede ver mis archivos, encuentra más fallos y comprueba que todo funciona.

Pero con las dos herramientas tengo que **leer el código y entenderlo** antes de usarlo. A veces se equivocan o no conocen mi proyecto.
