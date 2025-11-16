// src/controllers/paymentController.js
const Pago = require("../models/Pago");
const Order = require("../models/Order");
const CartItem = require("../models/CartItem");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");
const { emitEvent } = require("../config/socket");

const procesarPago = async (req, res) => {
  try {
    const { monto, informacionEnvio, productos, detallesTarjeta } = req.body;

    if (!monto || !informacionEnvio || !productos?.length) {
      return res.status(400).json({ mensaje: "Datos incompletos" });
    }

    const ordenId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const id_pago = await obtenerSiguienteSecuencia("pagoId");
    const pago = new Pago({
      id_pago,
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
      monto,
      ordenId,
      status: "succeeded",
      metodoPago: "tarjeta",
      detallesTarjeta: detallesTarjeta || { ultimos4Digitos: "0000" },
      informacionEnvio,
      productos,
    });
    await pago.save();

    const id_pedido = await obtenerSiguienteSecuencia("pedidoId");
    const order = new Order({
      id_pedido,
      id_pago: pago.id_pago,
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
      customer: informacionEnvio,
      items: productos,
      total: monto,
      status: "pending",
      hasReceipt: false,
      paymentMethod: "transfer",
    });
    await order.save();

    await CartItem.deleteMany({ userId: req.user.id });

    emitEvent("nuevaVenta", {
      ordenId,
      monto,
      cliente: informacionEnvio.nombreCompleto,
      fecha: new Date(),
    });

    res.json({ mensaje: "Pago procesado", pago: { id: pago.id_pago }, order: { id: order.id_pedido } });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

module.exports = { procesarPago };