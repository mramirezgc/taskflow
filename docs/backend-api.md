# Herramientas del ecosistema de APIs: Axios, Postman, Sentry y Swagger

Cuando se construye una API REST como la de TaskFlow no basta con escribir el servidor: hay que **consumirla**, **probarla**, **vigilarla en producción** y **documentarla**. Cada una de estas cuatro herramientas cubre una de esas necesidades.

| Herramienta | Qué es | Necesidad que cubre | ¿Dónde se usa? |
|---|---|---|---|
| **Axios** | Librería cliente HTTP | Consumir la API desde el código | Frontend (o Node) |
| **Postman** | Plataforma para probar APIs | Probar la API a mano y de forma automatizada | Desarrollo / QA |
| **Sentry** | Monitorización de errores | Enterarse de los fallos reales en producción | Frontend y backend, ya desplegados |
| **Swagger / OpenAPI** | Estándar y herramientas de documentación | Describir la API de forma que humanos y máquinas la entiendan | Backend |

---

## Axios

**Qué es.** Una librería de JavaScript, basada en promesas, para hacer peticiones HTTP desde el navegador y desde Node.js. Es una alternativa a la API nativa `fetch` que usamos en `src/api/client.js`.

**Qué aporta frente a `fetch`:**

- **Rechaza la promesa con códigos de error.** `fetch` solo falla si no hay respuesta (servidor caído); con un 400 o un 500 la promesa se cumple y hay que comprobar `response.ok` a mano. Axios lanza un error automáticamente cuando el estado no es 2xx, con la respuesta del servidor dentro (`error.response.status`, `error.response.data`).
- **JSON automático:** serializa el cuerpo al enviar y parsea la respuesta (`response.data`), sin `JSON.stringify` ni `response.json()`.
- **Interceptores:** funciones que se ejecutan en todas las peticiones o respuestas (por ejemplo, añadir un token de autenticación o mostrar un aviso global ante un 500). Es la misma idea de "middleware" del backend, pero en el cliente.
- **Instancias con configuración común** (`axios.create({ baseURL, timeout })`), *timeouts* y cancelación de peticiones.
- Misma API en navegador y Node.js.

**Por qué se usa.** Reduce el código repetitivo y la posibilidad de olvidar el manejo de errores. Aun así, `fetch` es suficiente para proyectos pequeños y no añade dependencias; en TaskFlow se ha usado `fetch` y se ha escrito a mano lo que Axios daría hecho (clase `ApiError`, comprobación de `response.ok`, *timeout*).

Equivalente de nuestro `api.createTask` con Axios:

```js
import axios from "axios";

const http = axios.create({ baseURL: "http://localhost:3000/api/v1", timeout: 8000 });

try {
  const { data } = await http.post("/tasks", { text: "Preparar la demo", priority: "high" });
} catch (error) {
  // error.response?.status === 400, error.response?.data.error === "..."
}
```

## Postman

**Qué es.** Una aplicación para construir y enviar peticiones HTTP sin escribir un frontend. Alternativas con la misma función: Thunder Client (extensión de VS Code), Insomnia, Bruno.

**Qué permite:**

- **Probar endpoints a mano:** elegir verbo, URL, cabeceras y cuerpo, y ver la respuesta, el código de estado y el tiempo.
- **Colecciones:** agrupar peticiones por carpetas y compartirlas como un archivo JSON (la de TaskFlow está en `server/postman/`).
- **Variables y entornos:** cambiar `baseUrl` entre local, pruebas y producción sin tocar las peticiones.
- **Tests automáticos** en JavaScript (`pm.test(...)`) que comprueban códigos de estado y contenido, y un *runner* para ejecutar toda la colección. Con **Newman** (su versión de línea de comandos) se puede ejecutar en integración continua.

**Por qué se usa.** Permite verificar la API **antes** de que exista el frontend y, sobre todo, **forzar los errores** (POST sin título, DELETE de un id inexistente, JSON roto) que desde la interfaz sería difícil provocar. Documenta además cómo se usa la API con ejemplos ejecutables.

## Sentry

**Qué es.** Un servicio de **monitorización de errores y rendimiento** en aplicaciones desplegadas. Se instala un SDK en el código (`@sentry/node` para Express, `@sentry/browser` para el frontend) y, cuando ocurre una excepción no controlada, la envía a un panel con toda la información para depurarla.

**Qué ofrece:**

- **Captura automática de excepciones** con la traza de pila, la versión del código, el entorno (desarrollo/producción) y los datos de la petición.
- **Agrupación:** miles de errores idénticos aparecen como un único problema con un contador.
- **Contexto:** rastro de acciones previas (*breadcrumbs*), navegador o sistema del usuario, y vínculo al *commit* que lo introdujo.
- **Alertas** por correo o chat cuando aparece un error nuevo o se dispara uno existente, y trazas de rendimiento (qué endpoint es lento).

**Por qué se usa.** Los usuarios no suelen avisar cuando algo falla, y en producción no hay consola de desarrollador. En nuestro `errorHandler`, los fallos inesperados se registran con `console.error(err)`, que solo es visible si alguien mira los logs del servidor. Con Sentry, ese mismo punto enviaría el error al panel y avisaría al equipo:

```js
const Sentry = require("@sentry/node");
Sentry.init({ dsn: process.env.SENTRY_DSN }); // el DSN se inyecta por variable de entorno

// ... rutas ...
Sentry.setupExpressErrorHandler(app); // antes de nuestro errorHandler
app.use(errorHandler);
```

(Nota de seguridad: el DSN es una configuración y, como el resto, va en `.env`, no en el código.)

## Swagger (OpenAPI)

**Qué es.** Hay que distinguir dos cosas:

- **OpenAPI** es una **especificación** (un formato YAML/JSON) para describir una API REST: sus rutas, verbos, parámetros, cuerpos, respuestas y códigos de error. Hasta 2015 se llamaba "especificación Swagger".
- **Swagger** es hoy el nombre de las **herramientas** que trabajan con esa especificación: **Swagger UI** (una web interactiva generada a partir del documento), **Swagger Editor** y **Swagger Codegen**.

**Qué permite:**

- **Documentación siempre actualizada y navegable:** Swagger UI muestra cada endpoint y permite pulsar "Try it out" para ejecutarlo desde el navegador.
- **Un contrato único** entre backend y frontend: ambos equipos saben qué se envía y qué se recibe antes de programar.
- **Generación de código** (clientes y esqueletos de servidor) y validación automática de peticiones.
- En Express se integra con `swagger-ui-express` (para servir la interfaz en una ruta como `/api-docs`) y `swagger-jsdoc` (para generar la especificación desde comentarios en el código).

**Por qué se usa.** Una API sin documentar solo la entiende quien la escribió. OpenAPI convierte la documentación en algo estándar y ejecutable. Fragmento del contrato de TaskFlow:

```yaml
openapi: 3.0.3
info: { title: TaskFlow API, version: 1.0.0 }
paths:
  /api/v1/tasks:
    post:
      summary: Crear una tarea
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [text]
              properties:
                text:     { type: string, maxLength: 120 }
                priority: { type: string, enum: [low, medium, high], default: medium }
      responses:
        "201": { description: Tarea creada }
        "400": { description: Datos inválidos }
```

---

## Cómo encajan en el ciclo de vida de TaskFlow

1. **Se diseña** el contrato → **Swagger/OpenAPI**.
2. **Se programa** el backend y se **prueba** con casos correctos y errores forzados → **Postman** (y `npm test`).
3. **Se consume** desde la interfaz → **Axios** (o `fetch`, como en este proyecto).
4. **Se despliega** y se vigilan los fallos reales → **Sentry**.
