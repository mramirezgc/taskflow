/**
 * Middleware global de errores. Express lo reconoce por tener 4 parámetros
 * (err, req, res, next) y debe registrarse el ÚLTIMO, después de todas las rutas.
 * Cualquier error lanzado (o pasado con next(err)) en la cadena acaba aquí, así
 * un fallo nunca tira el proceso ni se pierde.
 */
// eslint-disable-next-line no-unused-vars -- Express exige la firma de 4 parámetros
const errorHandler = (err, req, res, next) => {
  // Errores del servicio: la lógica de negocio los comunica con el mensaje
  if (err.message === "NOT_FOUND") {
    return res.status(404).json({ error: "Recurso no encontrado." });
  }

  // Errores de express.json(): cuerpo con JSON mal formado o demasiado grande (fallos del cliente)
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "El cuerpo de la petición es demasiado grande." });
  }

  // Cualquier otro fallo es un bug nuestro: la traza queda en el log del servidor,
  // pero al cliente solo le llega un mensaje genérico (sin detalles técnicos).
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
};

module.exports = errorHandler;
