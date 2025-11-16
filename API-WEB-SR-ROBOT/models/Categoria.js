// src/models/Categoria.js
const mongoose = require("mongoose");

const categoriaSchema = new mongoose.Schema({
  id_categoria: { type: Number, unique: true },
  nombre: { type: String, required: true, unique: true, trim: true },
  descripcion: { type: String, trim: true, default: "" },
});

module.exports = mongoose.model("Categoria", categoriaSchema);