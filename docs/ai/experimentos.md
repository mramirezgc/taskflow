# Ingeniería de prompts y experimentos

> Estado: completo. El 5.1, el 5.2, el 5.3 y el 5.4 están documentados. En el 5.4 no pude comparar Copilot con Cursor porque el plan gratuito no ofrecía modelos.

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

### Prueba de GitHub Copilot

Instalé GitHub Copilot en Visual Studio Code con el **plan gratuito**, pero **no pude completar la comparación con Cursor**.

- **Instalación y cuenta:** bien. La cuenta aparece como Copilot Free y el uso estaba al 0 %, así que no había gastado el cupo.
- **Chat:** no funcionó. En modo Auto daba el error *"The selected model is not available in this session"*, y la lista de modelos solo ofrecía opciones de pago (Upgrade). Reinicié VS Code y seguía igual.
- **Decisión:** no pagué el plan, porque era solo para un ejercicio de prácticas.
- **Resultado:** no tengo datos reales para decir si Copilot es mejor o peor que Cursor. Prefiero decirlo así que inventar una comparación.

**Permisos:** al iniciar sesión, la aplicación de Copilot pedía permisos muy amplios: datos personales, editar workflows y gestionar organizaciones. Los revisé antes de decidir.

### Riesgos de usar IA

- **Código que no entiendo.** Si acepto un cambio sin entenderlo, luego no sé arreglarlo ni explicárselo a mi tutor.
- **La IA se equivoca con seguridad.** Me pasó con las funciones sin JSDoc: la primera respuesta decía 4 y eran 5. Hay que comprobar siempre.
- **Una función nueva puede romper otra.** Mi búsqueda dejó un fallo en el arrastre, y solo apareció al comparar versiones.
- **Permisos y privacidad.** Estas herramientas piden acceso a mi cuenta y a mis repositorios. Hay que leer lo que se acepta.
- **Dependencia y límites.** Me quedé sin créditos en Cursor y Copilot gratuito no ofrecía modelos. Si solo sé trabajar con IA, me quedo parada cuando falla.

### Beneficios

- **Ahorra tiempo** en tareas repetitivas, como documentar o hacer el refactor.
- **Explica código** que no conozco, como las Promises.
- **Propone casos extremos** que no se me habrían ocurrido.
- **Con y sin IA aprendo más:** hacer yo la búsqueda sin ayuda me enseñó cosas que no habría aprendido solo leyendo.

### Cómo lo voy a usar

1. Pedir primero que me lo **explique** y luego el código.
2. **Probar** todo en el navegador antes de aceptarlo.
3. Hacer a mano al menos una parte de cada cosa que me importe aprender.
4. Un cambio por rama, y **revisar el diff** antes del commit.
5. No dar permisos que no entiendo.
