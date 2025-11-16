// src/controllers/orderController.js
const Order = require("../models/Order");

const validarIdPedido = (id) => {
  if (!id || id === "undefined" || id === "null") return null;
  const num = parseInt(id);
  return isNaN(num) || num <= 0 ? null : num;
};

const obtenerMisPedidos = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
    }).sort({ fecha: -1 });

    const formateadas = orders.map(o => ({
      id: o.id_pedido,
      customer: o.customer,
      date: o.fecha.toISOString().split("T")[0],
      total: o.total,
      status: o.status,
      items: o.items.map(i => ({
        product: { id: i.productId, name: i.name, price: i.price, image: i.image },
        quantity: i.quantity,
      })),
      hasReceipt: o.hasReceipt,
      receiptUrl: o.receiptUrl,
      paymentMethod: o.paymentMethod,
    }));

    res.json({ orders: formateadas });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const obtenerTodasLasOrdenes = async (req, res) => {
  try {
    const orders = await Order.find().sort({ fecha: -1 });
    const formateadas = orders.map(o => ({ /* mismo formato que arriba */ }));
    res.json({ orders: formateadas });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const confirmarPedido = async (req, res) => {
  try {
    const orderId = validarIdPedido(req.params.id);
    if (!orderId) return res.status(400).json({ mensaje: "ID inválido" });

    const order = await Order.findOne({ id_pedido: orderId });
    if (!order) return res.status(404).json({ mensaje: "Pedido no encontrado" });

    order.status = "confirmed";
    order.hasReceipt = true;
    await order.save();

    res.json({ mensaje: "Pedido confirmado", order: { id: order.id_pedido, status: order.status } });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const actualizarEstado = async (req, res) => {
  try {
    const orderId = validarIdPedido(req.params.id);
    const { status } = req.body;
    const validos = ["pending", "confirmed", "shipped", "delivered"];
    if (!validos.includes(status)) return res.status(400).json({ mensaje: "Estado inválido" });

    const order = await Order.findOneAndUpdate(
      { id_pedido: orderId },
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ mensaje: "Pedido no encontrado" });

    res.json({ mensaje: "Estado actualizado", order: { id: order.id_pedido, status: order.status } });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

module.exports = {
  obtenerMisPedidos,
  obtenerTodasLasOrdenes,
  confirmarPedido,
  actualizarEstado,
};