// src/models/Pago.js
const mongoose = require("mongoose");

const pagoSchema = new mongoose.Schema({
  id_pago: { type: Number, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, refPath: "userModel" },
  userModel: { type: String, enum: ["Usuario", "Cliente"] },
  monto: { type: Number, required: true },
  ordenId: { type: String, required: true, unique: true },
  status: { type: String, enum: ["pending", "succeeded", "failed"], default: "succeeded" },
  metodoPago: { type: String, default: "tarjeta" },
  detallesTarjeta: {
    ultimos4Digitos: String,
    tipo: { type: String, default: "credito" },
  },
  informacionEnvio: {
    nombreCompleto: String,
    email: String,
    telefono: String,
    direccion: String,
    dni: String,
  },
  productos: [
    {
      productoId: Number,
      nombre: String,
      precio: Number,
      cantidad: Number,
      imagen: String,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Pago", pagoSchema);