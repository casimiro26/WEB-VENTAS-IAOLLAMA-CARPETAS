// src/routes/productos.js
const express = require("express");
const router = express.Router();
const {
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  obtenerProductos,
} = require("../controllers/productController");
const {
  autenticarToken,
  verificarAdminOrSuper,
} = require("../middleware/auth");
const { validarIdNumerico } = require("../middleware/validateId");

// Público
router.get("/", obtenerProductos);

// Protegidos (admin/superadmin)
router.post("/", autenticarToken, verificarAdminOrSuper, crearProducto);
router.put("/:id", autenticarToken, verificarAdminOrSuper, validarIdNumerico("id"), actualizarProducto);
router.delete("/:id", autenticarToken, verificarAdminOrSuper, validarIdNumerico("id"), eliminarProducto);

module.exports = router;