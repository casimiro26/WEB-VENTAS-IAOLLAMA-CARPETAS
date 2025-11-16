// src/routes/admin.js
const express = require("express");
const router = express.Router();
const {
  crearAdmin,
  obtenerEstadisticas,
} = require("../controllers/adminController");
const {
  autenticarToken,
  verificarAdminOrSuper,
  autenticarSuperAdmin,
} = require("../middleware/auth");

// Crear admin (solo superadmin)
router.post("/crear-admin", autenticarToken, autenticarSuperAdmin, crearAdmin);

// Estadísticas (admin o superadmin)
router.get("/estadisticas", autenticarToken, verificarAdminOrSuper, obtenerEstadisticas);

module.exports = router;