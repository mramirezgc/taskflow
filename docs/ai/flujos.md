# Flujos de trabajo con IA

> Estado: completado con los flujos que he usado en TaskFlow.

## Flujo 1: desarrollar una funcionalidad con apoyo de IA

Así se trabajó, por ejemplo, la migración a Tailwind y el drag and drop:

1. **Describir la tarea** con el resultado esperado (qué debe hacer, en qué pantallas).
2. **Crear una rama** aparte (`feature/...`) para no tocar `main`.
3. **La IA propone e implementa** el cambio; se revisa lo que ha modificado.
4. **Probar en el navegador**: escritorio, móvil y teclado, no solo "que compile".
5. **Hacer commit** con un mensaje descriptivo y subir la rama.
6. **Abrir un Pull Request**: se revisan los cambios y Vercel genera una vista previa.
7. **Fusionar en `main`** solo cuando la vista previa funciona; Vercel publica solo.

## Qué compruebo siempre

- Que el código **hace lo que se pidió** (no confiar en la explicación, probarlo).
- Que no se han **cambiado cosas no pedidas**.
- Que no hay **datos personales ni contraseñas** en lo que se sube a un repositorio público.
- Que entiendo el código lo bastante como **para explicarlo yo**.

## Flujo 2: aprender un concepto nuevo

1. Pedir una explicación sencilla, con un ejemplo cotidiano.
2. **Explicarlo con mis propias palabras** (rellenar huecos, simulacro de preguntas).
3. Corregir lo que falla y repetir.

## Otros flujos

### Flujo 3: depurar errores

1. Copio el código que falla y se lo pego a la IA, pidiéndole que detecte los errores.
2. Hago lo mismo con una segunda herramienta y **comparo** qué errores ha visto cada una.
3. Corrijo el código yo misma y **lo pruebo** en el navegador o en la consola.
4. Intento entender por qué fallaba cada error, para no repetirlo.

### Flujo 4: comparar herramientas

1. Hago **las mismas preguntas** a cada herramienta (explicar un concepto, detectar errores, generar código).
2. Guardo el texto exacto de cada prompt en `prompts.md` y un resumen de cada respuesta.
3. Anoto las diferencias que veo, no solo cuál me gusta más.
4. Valoro cada herramienta con una nota y escribo para qué tarea usaría cada una.
