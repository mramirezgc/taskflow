/**
 * Capa de ENRUTAMIENTO: solo mapea "verbo + URL" -> controlador. Sin lógica.
 * Se monta en index.js bajo el prefijo /api/v1/tasks.
 */
const { Router } = require("express");
const controller = require("../controllers/task.controller");

const router = Router();

router.get("/", controller.obtenerTareas);
router.post("/", controller.crearTarea);
router.delete("/", controller.eliminarCompletadas);

// "/order" debe declararse ANTES que "/:id"; si no, Express lo leería como un id.
router.put("/order", controller.reordenarTareas);

router.patch("/:id", controller.actualizarTarea);
router.delete("/:id", controller.eliminarTarea);

module.exports = router;
