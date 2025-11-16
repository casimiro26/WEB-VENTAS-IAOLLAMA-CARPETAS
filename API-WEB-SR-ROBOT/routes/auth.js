// src/routes/auth.js
const express = require("express");
const router = express.Router();
const {
  registrarCliente,
  iniciarSesion,
  obtenerPerfil,
} = require("../controllers/authController");
const { autenticarToken } = require("../middleware/auth");

// Registro público
router.post("/registrar-cliente", registrarCliente);

// Login público
router.post("/iniciar-sesion", iniciarSesion);

// Perfil protegido
router.get("/perfil", autenticarToken, obtenerPerfil);

module.exports = router;