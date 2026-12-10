/**
 * Middleware de auditoría: registra método, URL, estado HTTP y duración de cada petición.
 * Se suscribe al evento 'finish' del stream de respuesta, que Node emite cuando la
 * respuesta ya se ha enviado, y por eso conoce el código de estado final.
 */
const logger = (req, res, next) => {
  const inicio = performance.now();

  res.on("finish", () => {
    const duracion = performance.now() - inicio;
    console.log(`[${req.method}] ${req.originalUrl} - Estado: ${res.statusCode} (${duracion.toFixed(2)}ms)`);
  });

  next(); // ceder el control es obligatorio; si no, la petición se queda colgada
};

module.exports = logger;
