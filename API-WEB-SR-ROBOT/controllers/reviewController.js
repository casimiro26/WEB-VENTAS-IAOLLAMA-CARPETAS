// src/controllers/reviewController.js
const Review = require("../models/Review");
const Producto = require("../models/Producto");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");

const obtenerReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ productoId: parseInt(req.params.productId) }).sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const crearReview = async (req, res) => {
  try {
    const { rating, text } = req.body;
    const productoId = parseInt(req.params.productId);

    if (rating < 1 || rating > 5) return res.status(400).json({ mensaje: "Rating 1-5" });

    const yaExiste = await Review.findOne({ productoId, userId: req.user.id });
    if (yaExiste) return res.status(400).json({ mensaje: "Ya reseñaste este producto" });

    const id_review = await obtenerSiguienteSecuencia("reviewId");
    const review = new Review({
      id_review,
      productoId,
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
      userName: (await require("../models/Usuario").findById(req.user.id) || await require("../models/Cliente").findById(req.user.id)).nombreCompleto,
      rating,
      text: text || "",
    });
    await review.save();

    const total = await Review.countDocuments({ productoId });
    const avg = (await Review.aggregate([{ $match: { productoId } }, { $group: { _id: null, avg: { $avg: "$rating" } } }]))[0]?.avg || 4.5;

    await Producto.findOneAndUpdate({ id_producto: productoId }, { reviews: total, rating: Math.round(avg * 10) / 10 });

    res.status(201).json({ mensaje: "Reseña creada", review });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

module.exports = { obtenerReviews, crearReview };