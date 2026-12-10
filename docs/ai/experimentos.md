# Ingeniería de prompts y experimentos

> Estado: en curso. El 5.1 y el 5.2 están completos; el 5.3 y el 5.4 están pendientes.

## 5.1 Roles y few-shot

Los dos experimentos (con y sin rol, con y sin ejemplos) están documentados en [prompts.md](prompts.md), prompts 8 y 9.

Resumen:

- **Rol:** cambia el tono y la longitud de la respuesta, pero la respuesta puede tener menos contenido.
- **Few-shot:** sirve para obtener un formato exacto. Con dos ejemplos le basta para copiar el patrón.

## 5.2 Resolver un problema con y sin IA

**Problema:** añadir una búsqueda por texto a TaskFlow. Un campo donde escribo y la lista muestra solo las tareas que contienen ese texto, junto con los filtros Todas, Pendientes y Completadas.

### Sin IA (lo hice yo)

**Cómo lo hice:** con las pistas del proceso: un campo en `index.html`, una variable `currentSearch` copiando el patrón de `currentFilter`, un `addEventListener("input")` y un `filter` en `getVisibleTasks()`.

**Tiempo:** unos 30 minutos.

**Dónde me atasqué:** en `.value`. Copié de los botones de filtro la línea `dataset.filter`, que en el campo de búsqueda no existe y daba `undefined`. Tardé en entender que lo escrito en un campo está en `.value`. Usé `console.log` para ver qué valor tenía la variable. Después necesité ayuda con el `filter` final de `getVisibleTasks()`.

**Resultado:** funciona con los tres filtros y no distingue mayúsculas de minúsculas.

### Con IA (lo hizo Claude)

**Tiempo:** unos pocos minutos (estimación mía, no medida), más las pruebas.

**Resultado:** además de lo básico, ignora tildes (`musica` encuentra `música`), muestra un mensaje cuando no hay resultados y oculta el asa de reordenar mientras se busca. Está documentado con JSDoc.

### Comparación

| | Sin IA | Con IA |
|---|---|---|
| Tiempo | Unos 30 minutos | Unos pocos minutos (estimado) |
| Funciona con los filtros | Sí | Sí |
| Ignora mayúsculas | Sí | Sí |
| Ignora tildes | No | Sí |
| Mensaje si no hay resultados | Muestra "No tienes tareas todavía", que no es cierto | "No hay tareas que coincidan con..." |
| Asa de reordenar al buscar | Sigue visible | Se oculta |
| Entiendo el código | Sí, porque lo escribí yo | Sí, después de leerlo |

### Qué aprendí

- **La IA fue mucho más rápida** y cubrió casos que yo no pensé (tildes, sin resultados, el asa de arrastrar).
- **Hacerlo yo me enseñó más.** Aprendí qué es `.value`, para qué sirve `addEventListener("input")` y cómo depurar con `console.log`. Esos errores no los habría entendido leyendo solo el código de la IA.
- **Mi versión tenía un fallo que no vi:** si arrastro una tarea mientras hay una búsqueda activa, se mueve en pantalla pero no se guarda el orden. Lo detectó la comparación.
- **Me ayudó pedir pistas antes que el código:** me atasqué menos que si hubiera copiado la solución.
- Para cosas que quiero **aprender**, intentaría primero sola. Para cosas que solo necesito **tener hechas**, usaría la IA y revisaría el resultado.

## 5.3 Ampliar TaskFlow con nuevos filtros, búsqueda y edición asistida

_(Pendiente.)_

## 5.4 Reflexión final y GitHub Copilot

_(Pendiente.)_
