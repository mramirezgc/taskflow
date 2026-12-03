# Flujos de trabajo con IA

> Estado: estructura inicial, con el flujo que se siguió en TaskFlow.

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

_(Pendiente: depuración de errores, revisión de código, documentación…)_
