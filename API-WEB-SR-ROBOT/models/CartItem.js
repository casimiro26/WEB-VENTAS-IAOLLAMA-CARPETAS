// src/models/CartItem.js
const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  id_carrito: { type: Number, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  productoId: { type: Number, required: true },
  cantidad: { type: Number, default: 1, min: 1 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("CartItem", cartItemSchema);