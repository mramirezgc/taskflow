# Reflexiones

> Estado: completado con mis propias palabras.

## Preguntas guía

Responder con ejemplos reales del proyecto:

1. **¿Qué tareas me ha resultado más útil hacer con IA?** ¿Y en cuáles no ayudó?
2. **¿Qué errores cometió la IA o hubo que corregir?** ¿Cómo los detecté?
3. **¿Qué he aprendido que antes no sabía?** (Git, ramas, Tailwind, accesibilidad…)
4. **¿Qué parte puedo explicar yo sin ayuda?** ¿Y cuál todavía no?
5. **¿Qué riesgos veo?** (código que no entiendo, datos personales, dependencia de la herramienta)
6. **¿Qué haría diferente la próxima vez?**

## Mis respuestas

**1. ¿Qué tareas me ha resultado más útil hacer con IA? ¿Y en cuáles no ayudó?**

Me ayudó mucho a entender las Promises con ejemplos sencillos, y a añadir funciones a TaskFlow (el verde y el naranja) y probarlas. Me ayudó menos cuando el prompt era demasiado corto, porque tenía que adaptar yo el código a mi proyecto.

**2. ¿Qué errores cometió la IA o hubo que corregir? ¿Cómo los detecté?**

ChatGPT puso una fila sobre el `});` sin decir qué fallaba, usó `innerHTML` (menos seguro) y nombres inventados (`nombre`, `completada`). Los detecté comparando su respuesta con la de Claude y con mi proyecto. Con Claude no vi errores graves, pero revisé lo que cambiaba en mis archivos.

**3. ¿Qué he aprendido que antes no sabía?**

Qué es una Promise y sus 3 estados (`pending`, `fulfilled`, `rejected`), cómo funciona `filter`, cómo Tailwind cambia el estilo con atributos `data-*`, y cómo trabajar con ramas y Pull Requests.

**4. ¿Qué parte puedo explicar yo sin ayuda? ¿Y cuál todavía no?**

Una Promise es un resguardo de algo que llegará más tarde, y tiene 3 estados: pendiente, cumplida o rechazada. Con `.then()` se ejecuta lo que pasa si sale bien y con `.catch()` lo que pasa si sale mal.

`filter` se queda solo con lo que cumple una condición, y `!tarea.completed` significa "no completada", es decir, pendiente. TaskFlow guarda las tareas en LocalStorage, y ahora lo hace con Promises para poder cambiarlo por un servidor sin tocar el resto del código.

JavaScript pone un atributo como `data-highlight` en la tarea y Tailwind cambia el color según ese atributo. El drag and drop permite arrastrar una tarea para cambiarla de sitio, con ratón o con el dedo, y guarda el nuevo orden al soltar.

Una rama es una copia para probar cambios, un Pull Request pide añadirlos a `main`, y Vercel publica la web solo cuando se fusiona. Por último, `innerHTML` interpreta el texto como código y es menos seguro, mientras que `textContent` lo muestra tal cual.

**5. ¿Qué riesgos veo?**

Usar código que no entiendo, subir datos personales a un repositorio público, y depender demasiado de la herramienta sin aprender yo.

**6. ¿Qué haría diferente la próxima vez?**

Escribiría prompts más claros: diría qué archivo cambiar, qué no tocar y los nombres de mis datos. Y haría las mismas preguntas a dos herramientas desde el principio para compararlas.

## Normas personales para usar IA

- Probar siempre el código antes de confiar en él.
- Entender lo que hace antes de añadirlo al proyecto.
- No subir datos personales ni contraseñas a un repositorio.
- Revisar qué archivos ha cambiado la IA antes de hacer commit.
- Decirle a la IA qué no debe tocar.
