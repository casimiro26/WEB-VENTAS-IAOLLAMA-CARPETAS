// src/models/Usuario.js
const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema({
  id_usuario: { type: Number, unique: true },
  nombreCompleto: { type: String, required: true, trim: true },
  correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
  contrasena: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  rol: { type: String, enum: ["admin", "superadmin"], default: "admin" },
});

module.exports = mongoose.model("Usuario", usuarioSchema);