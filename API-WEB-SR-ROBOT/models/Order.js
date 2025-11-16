// src/models/Order.js
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  id_pedido: { type: Number, unique: true },
  id_pago: { type: Number, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, refPath: "userModel" },
  userModel: { type: String, enum: ["Usuario", "Cliente"] },

  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    dni: { type: String, required: true },
  },
  items: [
    {
      productId: { type: Number, required: true },
      name: { type: String, required: true },
      price: { type: Number, required: true },
      quantity: { type: Number, required: true },
      image: { type: String, required: true },
    },
  ],
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending", "confirmed", "shipped", "delivered"],
    default: "pending",
  },
  hasReceipt: { type: Boolean, default: false },
  receiptUrl: { type: String, default: "" },
  paymentMethod: { type: String, enum: ["bcp", "transfer"], required: true },
  fecha: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Order", orderSchema);