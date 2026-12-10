# Refactorización y servidores MCP

> Estado: bloque 4 completado (refactorización, validaciones, JSDoc y servidor MCP).

## 4.1 Refactorizar funciones de TaskFlow

**Aviso:** esta parte la hizo Claude, no Cursor, porque me quedé sin créditos en Cursor. Yo revisé el resultado y lo probé en el navegador.

**Qué función elegí:** el evento `submit` del formulario en `app.js`. Hacía todo seguido: validar el texto, mostrar el error, añadir la tarea y limpiar el formulario.

**Qué se hizo:** se separó en tres funciones pequeñas:

| Función nueva | Qué hace |
|---|---|
| `validateTaskText(text)` | Decide si el texto es válido y devuelve el mensaje de error |
| `showFormError(message)` | Muestra el error y devuelve el foco al campo |
| `resetForm()` | Limpia el formulario tras añadir una tarea |

El evento `submit` quedó más corto: valida, si hay error lo muestra, y si no, añade la tarea y limpia el formulario.

**Regla que seguí:** una refactorización **no debe cambiar lo que ve el usuario**. Por eso comprobé en el navegador que el comportamiento era el mismo:

- Un texto vacío o solo con espacios muestra el error y no añade nada.
- Un texto válido se añade, el campo se vacía y la prioridad vuelve a "Media".
- El error desaparece al corregirlo.

**Qué aprendí:** dividir una función grande en piezas pequeñas la hace más fácil de leer y de probar. Cada pieza tiene un solo trabajo.

## 4.2 Validaciones y documentación JSDoc

**Aviso:** igual que en el 4.1, esta parte la hizo Claude y yo la revisé y probé.

**Validaciones que se añadieron:**

| Qué | Cómo funciona |
|---|---|
| Texto demasiado largo | `validateTaskText` rechaza más de 120 caracteres (constante `MAX_TASK_LENGTH`) y muestra un mensaje de error |
| Prioridad inválida | `addTask` usa "medium" si la prioridad no es `low`, `medium` ni `high` |
| Datos corruptos | La función `sanitizeTasks` limpia lo que se lee de LocalStorage al cargar la página |

`sanitizeTasks` descarta lo que no es una tarea válida (sin `id`, con el texto vacío, `null`, números...) y corrige los campos incorrectos de las demás.

**Por qué hacía falta:** el HTML ya limita el texto a 120 caracteres, pero eso se puede saltar. Y los datos de LocalStorage pueden estar mal si alguien los cambia o se corrompen. Validar también en JavaScript hace la app más segura.

**JSDoc:** se añadieron comentarios `/** ... */` encima de las funciones principales, con qué reciben (`@param`) y qué devuelven (`@returns`). También se creó el tipo `Task`, que describe cómo es una tarea (`id`, `text`, `priority`, `completed`, `createdAt`).

**Cómo lo comprobé:**

- Texto de 121 caracteres: sale el error y no se añade.
- Texto de 120 caracteres exactos: se añade bien.
- Prioridad falsa (`urgente`): la tarea se guarda como "Media".
- 8 entradas corruptas en LocalStorage: al recargar quedaron solo las 3 válidas.

**Pendiente:** 5 funciones siguen sin JSDoc (`persist`, `update`, `renderEmptyState`, `renderStats` y `endDrag`). Las encontré con la consulta del 4.4.

**Qué aprendí:** conviene no fiarse solo de las validaciones del HTML. Y escribir JSDoc ayuda a entender el código, porque obliga a explicar qué hace cada función.

## 4.3 Configurar un servidor MCP

**Qué es MCP:** es una forma de darle herramientas extra a la IA. Sin MCP, la IA solo puede usar lo que yo le escribo o le pego. Con un servidor MCP puede, por ejemplo, leer archivos de mi proyecto por sí misma.

**Qué servidor elegí:** `filesystem` (sistema de archivos). Lo elegí porque no necesita claves ni cuentas, y porque puedo limitarlo a una sola carpeta.

**Cómo lo configuré:**

1. En Cursor fui a la sección MCP y pulsé "New MCP Server".
2. Elegí guardarlo en **User** y no en el proyecto, para que mi ruta con el nombre de usuario de Windows no se suba al repositorio público.
3. Pegué esta configuración en `mcp.json`:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Users\\mrami\\Desktop\\PRACTICAS\\TaskFlow"
      ]
    }
  }
}
```

4. La ruta del final es la **única carpeta** a la que puede acceder.

**Resultado:** el servidor aparece en la lista "Connected" con un punto verde y **16 herramientas**.

**Herramientas que me parecieron más importantes:**

- `read_text_file`: lee un archivo completo.
- `list_directory`: lista lo que hay dentro de una carpeta.
- `search_files`: busca archivos por su nombre (no busca dentro del texto).
- `directory_tree`: muestra el árbol de carpetas del proyecto.

**Un riesgo que descubrí:** 6 de las 16 herramientas pueden **modificar** archivos (`write_file`, `append_file`, `edit_file`, `create_directory`, `move_file` y `copy_file`). Por eso lo limité a la carpeta de TaskFlow y, al hacer consultas, pido solo lectura.

## 4.4 Consultas contextuales con MCP

**Aviso:** como me quedé sin créditos en Cursor, estas consultas las hizo Claude conectándose al mismo servidor `filesystem`, no Cursor. El servidor y las herramientas son las mismas.

### Consulta 1: listar los archivos de `docs/ai` y contar sus líneas

Usó `list_directory` para ver los archivos y `read_text_file` para leer cada uno.

| Archivo | Líneas |
|---|---|
| `comparativas.md` | 77 |
| `cursor.md` | 124 |
| `flujos.md` | 45 |
| `prompts.md` | 106 |
| `README.md` | 20 |
| `reflexiones.md` | 55 |

### Consulta 2: funciones de `app.js` sin JSDoc

Leyó `app.js` entero con `read_text_file` y buscó las funciones sin comentario JSDoc encima. Encontró 5: `persist`, `update`, `renderEmptyState`, `renderStats` y `endDrag`. Las otras 16 sí lo tienen.

**Un error que se corrigió:** la primera vez el resultado salió con 4 funciones y le faltaba `update`, porque se confundió un comentario normal con uno de JSDoc. Lo detecté al comprobarlo con una segunda revisión. Aprendí que **hay que verificar los resultados de la IA aunque parezcan buenos**.

### Qué aporta MCP

La IA leyó mis archivos reales y contó líneas. Sin MCP habría tenido que adivinarlo o yo tendría que haber pegado cada archivo en el chat.

### Límites que encontré

- `search_files` solo busca por nombre. Para buscar dentro del código, tuvo que leer el archivo completo.
- Con permisos de escritura, el servidor podría cambiar mis archivos, así que hay que usarlo con cuidado.
