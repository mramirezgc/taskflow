/**
 * Configuración del servidor (metodología 12-Factor: la config vive en el entorno).
 * Carga el archivo .env y valida las variables vitales ANTES de arrancar:
 * si falta alguna, el proceso se niega a iniciar (fail fast).
 */
const path = require("node:path");

// Ruta explícita: funciona aunque se lance el servidor desde otra carpeta.
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env"), quiet: true });

if (!process.env.PORT) {
  throw new Error("El puerto no está definido");
}

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT debe ser un número de puerto válido (1-65535)");
}

module.exports = {
  port,
  // Lista de orígenes permitidos por CORS (vacía => ningún navegador de otro origen)
  corsOrigins: (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
