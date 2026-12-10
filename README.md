# TaskFlow

Aplicación web de gestión de tareas con **frontend** (HTML + Tailwind + JavaScript) y **backend propio** (Node.js + Express) que expone una **API REST**. Permite **crear, editar, completar, eliminar, reordenar y filtrar** tareas, muestra **estadísticas en tiempo real** y guarda los datos en el servidor.

> Proyecto de prácticas · Fase 1: frontend con LocalStorage · Fase 2: mejoras con IA · **Fase 3: API REST en Node.js y conexión del frontend**.

## Demo

🔗 https://taskflow-ashen-sigma-91.vercel.app/ — el frontend está en Vercel y la API en Render (`https://taskflow-jg0l.onrender.com`). `src/api/client.js` elige la API según dónde se abra la web: en `localhost` usa tu servidor local y en cualquier otro sitio la de Render. **Aviso:** el plan gratuito de Render duerme el servicio tras un rato sin uso, así que la primera carga puede tardar 30-60 s (se ve el spinner de carga); además las tareas se guardan en memoria y se pierden cuando el servicio se reinicia.

## Características

- Crear tareas con descripción y prioridad (alta, media, baja), editarlas y eliminarlas (una a una o todas las completadas)
- Marcar tareas como completadas / pendientes
- Reordenar tareas arrastrando el asa (ratón, dedo o lápiz) o con el teclado (flechas ↑ ↓); el orden se guarda en el servidor
- Filtrar por estado, por prioridad y buscar por texto
- Estadísticas: total, pendientes, completadas y barra de progreso
- **Estados de red en la interfaz:** cargando (spinner), éxito (lista) y error (aviso rojo con botón "Reintentar")
- Responsive con Tailwind y accesible (teclado, `aria-*`, `prefers-reduced-motion`)

## Tecnologías

| Capa | Tecnología | Uso |
|---|---|---|
| Frontend | HTML5, Tailwind CSS v4, JavaScript ES Modules | Interfaz, renderizado del DOM, capa de red con `fetch` |
| Backend | Node.js + Express 5 | API REST, middlewares, enrutamiento |
| Backend | `cors`, `dotenv` | Seguridad entre orígenes y variables de entorno |
| Desarrollo | `nodemon`, `node:test` | Recarga automática y pruebas de integración |

## Estructura del proyecto

```
TaskFlow/
├── index.html            # Estructura de la página (con clases de Tailwind)
├── app.js                # Lógica de la interfaz (estado, render, eventos)
├── src/
│   ├── api/client.js     # CAPA DE RED del frontend: único sitio que usa fetch()
│   └── input.css         # Fuente de Tailwind
├── styles.css            # CSS GENERADO por Tailwind (no editar a mano)
├── dev-server.js         # Servidor estático para servir el frontend (puerto 5173)
├── docs/                 # Documentación (ai/, backend-api.md)
└── server/               # BACKEND (proyecto Node independiente)
    ├── .env              # Variables de entorno reales (NO se sube a git)
    ├── .env.example      # Plantilla de variables
    ├── package.json
    ├── postman/          # Colección Postman / Thunder Client con casos de error
    ├── test/api.test.js  # Pruebas de integración (npm test)
    └── src/
        ├── index.js              # Punto de entrada: monta el pipeline y arranca
        ├── config/env.js         # Carga y VALIDA las variables de entorno
        ├── routes/task.routes.js # Capa de enrutamiento
        ├── controllers/task.controller.js  # Capa de controladores (+ validación)
        ├── services/task.service.js        # Capa de servicios (lógica de negocio)
        └── middlewares/
            ├── logger.js         # Auditoría de peticiones
            └── error-handler.js  # Manejo global de errores
```

## Cómo ejecutarlo

Se necesitan **dos terminales** (backend y frontend):

```bash
# Terminal 1 · API (http://localhost:3000)
cd server
npm install                 # solo la primera vez
cp .env.example .env        # solo la primera vez (en PowerShell: Copy-Item .env.example .env)
npm run dev                 # nodemon: se reinicia al guardar. Alternativa: npm start

# Terminal 2 · Frontend (http://localhost:5173)
npm install                 # solo la primera vez (Tailwind)
npm start
```

Abre http://localhost:5173. Si el servidor está apagado verás el aviso de error con el botón **Reintentar**.

| Comando (en `server/`) | Qué hace |
|---|---|
| `npm run dev` | Arranca con **nodemon** (recarga al guardar) |
| `npm start` | Arranca con Node, sin recarga |
| `npm test` | Pruebas de integración (12 casos, incluidos los errores) |

Para Tailwind (en la raíz): `npm run build:css` compila una vez y `npm run watch:css` recompila al guardar.

## Variables de entorno (12-Factor App)

Ninguna configuración está escrita en el código: se inyecta con `server/.env` (ignorado por git; la plantilla es `.env.example`).

| Variable | Obligatoria | Descripción |
|---|---|---|
| `PORT` | **Sí** | Puerto del servidor. Si falta, `src/config/env.js` lanza `Error('El puerto no está definido')` y el servidor **se niega a arrancar** (fail fast). |
| `CORS_ORIGIN` | No | Orígenes del frontend permitidos, separados por comas. Si el frontend corre en otro puerto/dominio, añádelo aquí. |

## Arquitectura por capas

Cada petición atraviesa tres capas **unidireccionales** (separación de preocupaciones, SoC):

```
Cliente ─HTTP─► Router ───► Controlador ───► Servicio ───► datos (array en memoria)
                (mapea)     (valida + HTTP)  (lógica pura)
```

| Capa | Archivo | Responsabilidad | Lo que NO hace |
|---|---|---|---|
| **Rutas** | `routes/task.routes.js` | Asocia verbo + URL con un controlador | Ninguna decisión lógica |
| **Controladores** | `controllers/task.controller.js` | Extrae `req.params/body/query`, **valida en la frontera de red**, llama al servicio y responde con el código HTTP exacto | No contiene lógica de negocio |
| **Servicios** | `services/task.service.js` | Lógica de negocio y persistencia (array `tasks`); lanza `Error('NOT_FOUND')` | Desconoce Express, `req` y `res`: es JavaScript puro y testeable |

Como el servicio no depende de HTTP, el día que se cambie el array por una base de datos real **solo se toca ese archivo**.

## Middlewares: cómo funciona el pipeline

Express implementa una **cadena de responsabilidad**: cada petición recorre los `app.use()` de `src/index.js` **en orden**. Un middleware es una función `(req, res, next)`; llamar a `next()` cede el control al siguiente eslabón (si se olvida, la petición queda colgada). Orden elegido:

| # | Middleware | Tipo | Qué hace y por qué en esa posición |
|---|---|---|---|
| 1 | `logger` | Auditoría (propio) | Mide el tiempo y, al dispararse el evento `finish` de la respuesta (cuando ya se conoce el código de estado), imprime `[MÉTODO] URL - Estado (ms)`. Va el primero para registrar **todas** las peticiones, también las rechazadas. |
| 2 | `cors()` | Seguridad | Añade las cabeceras CORS solo para los orígenes de `CORS_ORIGIN` y responde a las peticiones *preflight* (`OPTIONS`) que el navegador envía antes de un `PATCH`/`PUT`/`DELETE` o de un JSON. |
| 3 | `express.json({ limit: "10kb" })` | Parseo | Transforma el cuerpo JSON crudo en el objeto `req.body`; rechaza JSON roto o demasiado grande. |
| 4 | `taskRoutes` en `/api/v1/tasks` | Enrutamiento | Resuelve la petición. Se versiona la API (`v1`) para poder evolucionarla sin romper clientes. |
| 5 | Manejador 404 | Fallback | Si ninguna ruta coincidió, responde `404` en JSON. |
| 6 | `errorHandler` | Errores (4 parámetros) | **Siempre el último.** Recibe cualquier error lanzado o pasado con `next(err)` (en Express 5 también los de funciones `async`). |

### Mapeo semántico de errores

| Origen del error | Respuesta | Por qué |
|---|---|---|
| Controlador: datos inválidos | `400` + `{ "error": "..." }` | Fallo del cliente |
| Servicio lanza `Error('NOT_FOUND')` | `404` | Recurso inexistente |
| `express.json()`: JSON mal formado | `400` | Fallo del cliente |
| `express.json()`: cuerpo demasiado grande | `413` | Fallo del cliente |
| Cualquier otro error (bug) | `500` + `"Error interno del servidor"` | La traza real se registra con `console.error(err)` **solo en el servidor**; al cliente nunca se filtran detalles técnicos |

## API REST

Base: `http://localhost:3000/api/v1/tasks`. Todas las respuestas de error tienen la forma `{ "error": "mensaje" }`.

| Verbo | URL | Cuerpo | Éxito | Idempotente |
|---|---|---|---|---|
| `GET` | `/` | — | `200` + array de tareas | Sí |
| `POST` | `/` | `{ "text": "...", "priority": "low\|medium\|high" }` (`priority` opcional, por defecto `medium`) | `201` + tarea creada | No |
| `PATCH` | `/:id` | Uno o más de `text`, `priority`, `completed` | `200` + tarea modificada | Sí |
| `DELETE` | `/:id` | — | `204` sin cuerpo | Sí en estado final* |
| `DELETE` | `/?completed=true` | — | `204` | Sí |
| `PUT` | `/order` | `{ "ids": ["id1", "id2", ...] }` | `200` + lista reordenada | Sí |

\* Repetir un `DELETE` devuelve `404` la segunda vez: el estado del servidor es el mismo, pero la respuesta no.

**Reglas de validación:** `text` es obligatorio, cadena no vacía (tras `trim`) de hasta 120 caracteres; `priority` ∈ {`low`, `medium`, `high`}; `completed` debe ser booleano; `ids` debe ser un array de cadenas sin duplicados.

Una tarea:

```json
{ "id": "3f0c...-uuid", "text": "Preparar la demo", "priority": "high", "completed": false, "createdAt": 1796935559928 }
```

### Ejemplos con curl

```bash
# Crear (201)
curl -X POST http://localhost:3000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -d '{"text":"Preparar la demo","priority":"high"}'

# Listar (200)
curl http://localhost:3000/api/v1/tasks

# Marcar como completada (200)
curl -X PATCH http://localhost:3000/api/v1/tasks/<id> \
  -H "Content-Type: application/json" -d '{"completed":true}'

# Eliminar (204)
curl -i -X DELETE http://localhost:3000/api/v1/tasks/<id>
```

### Pruebas forzando errores

La colección `server/postman/TaskFlow.postman_collection.json` (importable en **Postman** o **Thunder Client**) incluye casos correctos y errores intencionados, cada uno con su test de código de estado. Resultados reales:

| Petición | Respuesta |
|---|---|
| `POST` sin título | `400` `{"error":"El texto es obligatorio y debe ser una cadena no vacía."}` |
| `POST` con título de 121 caracteres | `400` |
| `POST` con `"priority": "extrema"` | `400` |
| `POST` con JSON mal formado | `400` `{"error":"El cuerpo de la petición no es un JSON válido."}` |
| `PATCH` con cuerpo vacío / `completed: "si"` | `400` |
| `PATCH` o `DELETE` de un id inexistente | `404` `{"error":"Recurso no encontrado."}` |
| `DELETE /` sin `?completed=true` | `400` (evita borrar todo por accidente) |
| Ruta inexistente | `404` `{"error":"Ruta no encontrada."}` |

Las mismas comprobaciones están automatizadas en `server/test/api.test.js` (`npm test`).

## Frontend: capa de red y estados de la interfaz

- **`src/api/client.js`** es el único archivo que conoce la URL de la API y usa `fetch`. Exporta `api.getTasks()`, `createTask()`, `updateTask()`, `deleteTask()`, `deleteCompleted()` y `reorderTasks()`.
- `fetch` **no rechaza** la promesa con un 400/404/500, solo cuando no hay respuesta (servidor caído, sin red). El cliente lo unifica: comprueba `response.ok` y lanza siempre un `ApiError` con `status` y un mensaje legible. Cada petición tiene un *timeout* de 60 s (el arranque en frío de Render es lento) (`AbortSignal.timeout`).
- **Los tres estados** los controla `setNetStatus()` en `app.js` y se muestran en el aviso `#net-status`:
  - **Carga:** spinner mientras viaja la petición (en las acciones cortas solo aparece si tarda más de 250 ms, para evitar parpadeos).
  - **Éxito:** el aviso se oculta y se pintan las tareas.
  - **Error:** aviso rojo con el mensaje del servidor (`400`, `404`, `500`) o "No se pudo conectar…", con botón **Reintentar**. Los errores `400` de validación se muestran junto al campo.
- **Patrón de cada acción:** pedir el cambio al servidor → solo si responde bien, actualizar el array `tasks` → `render()`. La pantalla nunca muestra algo que el servidor no haya confirmado (salvo el reordenado, que es optimista y se corrige recargando si falla).
- Ya **no se usa LocalStorage**: la fuente de verdad es el servidor.

## Limitaciones conocidas

- La persistencia es un **array en memoria**: al reiniciar el servidor (o al guardar un archivo con `nodemon`) las tareas se pierden. El frontend lo detecta (`404`) y recarga la lista.
- No hay autenticación ni usuarios: todas las personas que usen la API comparten las mismas tareas.

## Documentación adicional

- [`docs/backend-api.md`](docs/backend-api.md): qué son Axios, Postman, Sentry y Swagger y por qué se usan.
- [`docs/ai/`](docs/ai/README.md): trabajo con herramientas de IA (Fase 2).

## Autoría

Desarrollado por [mramirezgc](https://github.com/mramirezgc) como ejercicio de prácticas.
