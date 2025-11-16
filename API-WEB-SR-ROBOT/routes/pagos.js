// src/routes/pagos.js
const express = require("express");
const router = express.Router();
const { procesarPago } = require("../controllers/paymentController");
const {
  autenticarToken,
  verificarCliente,
  verificarAdminOrSuper,
} = require("../middleware/auth");

// Procesar pago (solo clientes)
router.post("/procesar-pago", autenticarToken, verificarCliente, procesarPago);

module.exports = router;