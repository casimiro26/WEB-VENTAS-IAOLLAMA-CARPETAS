// src/models/Producto.js
const mongoose = require("mongoose");

const productoSchema = new mongoose.Schema({
  id_producto: { type: Number, unique: true },
  categoria: { type: String, required: true },
  nombre: { type: String, required: true, trim: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  discount: { type: Number },
  image: { type: String, required: true },
  description: { type: String, required: true },
  characteristics: { type: String, required: true },
  productCode: { type: String, required: true, unique: true },
  rating: { type: Number, default: 4.5 },
  reviews: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },

  // Quién creó el producto
  creadoPor: {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    userModel: { type: String, enum: ["Usuario", "Cliente"], required: true },
    nombre: { type: String, required: true },
    rol: { type: String, required: true },
  },
});

module.exports = mongoose.model("Producto", productoSchema);