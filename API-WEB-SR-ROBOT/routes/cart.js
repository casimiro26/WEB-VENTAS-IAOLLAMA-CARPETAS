// src/routes/cart.js
const express = require("express");
const router = express.Router();
const {
  obtenerCarrito,
  agregarAlCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
  vaciarCarrito,
} = require("../controllers/cartController");
const { autenticarToken } = require("../middleware/auth");
const { validarIdNumerico } = require("../middleware/validateId");

router.use(autenticarToken);

router.get("/", obtenerCarrito);
router.post("/", agregarAlCarrito);
router.put("/:id", validarIdNumerico("id"), actualizarCantidad);
router.delete("/:id", validarIdNumerico("id"), eliminarDelCarrito);
router.delete("/", vaciarCarrito);

module.exports = router;