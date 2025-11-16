// src/models/Favorite.js
const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
  id_favorito: { type: Number, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: "userModel" },
  userModel: { type: String, enum: ["Usuario", "Cliente"], required: true },
  productoId: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Favorite", favoriteSchema);