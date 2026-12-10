# Ingeniería de prompts y experimentos

> Estado: en curso. El 5.1, el 5.2 y el 5.3 están completos; el 5.4 está pendiente.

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

**Aviso:** la búsqueda la hice yo (ver 5.2). El filtro por prioridad y la edición de tareas los hizo Claude, no Cursor, porque me quedé sin créditos. Yo revisé el resultado y lo probé en el navegador.

### Qué se añadió

| Función | Qué hace | Hecho por |
|---|---|---|
| Búsqueda por texto | Un campo "Buscar tareas..." que muestra solo las tareas que contienen lo escrito | Yo, sin IA |
| Filtro por prioridad | Un desplegable para ver solo las tareas de prioridad alta, media o baja | Claude |
| Edición de tareas | Un botón ✎ en cada tarea para cambiar su texto y su prioridad | Claude |

### Filtro por prioridad

- Se combina con los botones Todas, Pendientes y Completadas y con la búsqueda. Por ejemplo, "Alta" + "Pendientes" muestra solo las altas sin completar.
- Si no hay resultados, un mensaje lo explica: "No hay tareas con prioridad media."
- Las estadísticas no cambian al filtrar: siguen contando todas las tareas.

### Edición de tareas

- Al pulsar ✎, la tarea se convierte en un formulario con el texto, la prioridad, Guardar y Cancelar.
- Guardar valida igual que al crear (texto vacío y máximo 120 caracteres). `Esc` y Cancelar salen sin guardar.
- Al guardar, el cambio se guarda en LocalStorage y un lector de pantalla anuncia "Tarea actualizada."
- Si busco o filtro mientras edito, se sale del modo edición.

### Un fallo que se corrigió por el camino

En la búsqueda que hice yo, el asa de arrastrar seguía visible mientras buscaba. Si arrastraba una tarea, se movía en pantalla pero **no se guardaba el orden**. Se arregló al añadir el filtro por prioridad: el asa se oculta ahora con cualquier filtro, prioridad o búsqueda activos. Lo detectó la comparación del 5.2.

### Cómo lo comprobé

- **Filtro:** probé combinaciones de prioridad, estado y búsqueda, y que el asa de arrastrar se oculta.
- **Edición:** probé texto vacío, texto de 121 caracteres, guardar con espacios, cancelar, `Esc`, que los cambios se mantienen al recargar, y que un texto como `<b>negrita</b>` se muestra como texto y no como HTML.

### Qué aprendí

- Una función nueva puede **romper otra** sin avisar. La búsqueda dejó un fallo en el arrastre que solo apareció al comparar versiones.
- Es mejor ampliar la app **de uno en uno**, con una rama y un Pull Request por cada cosa, para que el historial sea claro y se pueda revisar.
- Con la IA es importante pedir **todos los casos extremos** (vacío, muy largo, cancelar), porque es donde falla el código.

## 5.4 Reflexión final y GitHub Copilot

_(Pendiente.)_
