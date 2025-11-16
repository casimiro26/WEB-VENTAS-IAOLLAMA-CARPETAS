// src/models/Cliente.js
const mongoose = require("mongoose");

const clienteSchema = new mongoose.Schema({
  id_usuario: { type: Number, unique: true },
  nombreCompleto: { type: String, required: true, trim: true },
  correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
  contrasena: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  rol: { type: String, default: "user" },
});

module.exports = mongoose.model("Cliente", clienteSchema);