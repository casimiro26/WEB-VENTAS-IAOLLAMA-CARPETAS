// src/routes/categorias.js
const express = require("express");
const router = express.Router();
const {
  obtenerCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} = require("../controllers/categoryController");
const {
  autenticarToken,
  verificarAdminOrSuper,
  autenticarSuperAdmin,
} = require("../middleware/auth");
const { validarIdNumerico } = require("../middleware/validateId");

// Público
router.get("/", obtenerCategorias);

// Admin o superadmin
router.post("/", autenticarToken, verificarAdminOrSuper, crearCategoria);
router.put("/:id", autenticarToken, verificarAdminOrSuper, validarIdNumerico("id"), actualizarCategoria);

// Solo superadmin
router.delete("/:id", autenticarToken, autenticarSuperAdmin, validarIdNumerico("id"), eliminarCategoria);

module.exports = router;