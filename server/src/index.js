/**
 * Punto de entrada: monta la cadena de middlewares (pipeline) y arranca el servidor.
 * El orden importa: cada petición recorre los app.use() de arriba abajo.
 */
const { port, corsOrigins } = require("./config/env"); // falla aquí si falta configuración
const express = require("express");
const cors = require("cors");

const logger = require("./middlewares/logger");
const errorHandler = require("./middlewares/error-handler");
const taskRoutes = require("./routes/task.routes");

const app = express();
app.disable("x-powered-by"); // no anunciar la tecnología del servidor

// 1. Auditoría: primero, para registrar TODAS las peticiones (incluso las rechazadas)
app.use(logger);
// 2. Seguridad: solo los orígenes de la lista blanca pueden usar la API desde un navegador
app.use(cors({ origin: corsOrigins }));
// 3. Parseo: transforma el JSON crudo en req.body (con límite de tamaño)
app.use(express.json({ limit: "10kb" }));

// 4. Rutas de la API
app.use("/api/v1/tasks", taskRoutes);

// 5. Ninguna ruta coincidió -> 404 en JSON
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada." });
});

// 6. Manejo global de errores: SIEMPRE el último
app.use(errorHandler);

// Solo se escucha en la red si se ejecuta este archivo directamente (node src/index.js).
// Si otro archivo lo importa (los tests), recibe la app sin arrancar nada.
if (require.main === module) {
  app.listen(port, () => console.log(`TaskFlow API escuchando en http://localhost:${port}/api/v1/tasks`));
}

module.exports = app;
