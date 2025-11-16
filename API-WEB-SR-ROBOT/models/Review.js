// src/models/Review.js
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  id_review: { type: Number, unique: true },
  productoId: { type: Number, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userModel: { type: String, enum: ["Usuario", "Cliente"], required: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  text: { type: String, default: "" },
  likes: { type: Number, default: 0 },
  likedBy: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Review", reviewSchema);