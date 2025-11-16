// src/routes/orders.js
const express = require("express");
const router = express.Router();
const {
  obtenerMisPedidos,
  obtenerTodasLasOrdenes,
  confirmarPedido,
  actualizarEstado,
} = require("../controllers/orderController");
const {
  autenticarToken,
  verificarAdminOrSuper,
} = require("../middleware/auth");
const { validarIdPedido } = require("../middleware/validateId");

// Mis pedidos (cliente o admin)
router.get("/mis-pedidos", autenticarToken, obtenerMisPedidos);

// Admin: todas las órdenes
router.get("/", autenticarToken, verificarAdminOrSuper, obtenerTodasLasOrdenes);

// Admin: confirmar, actualizar estado
router.put("/:id/confirm", autenticarToken, verificarAdminOrSuper, validarIdPedido, confirmarPedido);
router.put("/:id/status", autenticarToken, verificarAdminOrSuper, validarIdPedido, actualizarEstado);

module.exports = router;