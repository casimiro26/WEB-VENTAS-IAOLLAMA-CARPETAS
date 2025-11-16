// src/routes/reviews.js
const express = require("express");
const router = express.Router();
const { obtenerReviews, crearReview } = require("../controllers/reviewController");
const { autenticarToken } = require("../middleware/auth");
const { validarIdNumerico } = require("../middleware/validateId");

// Público: ver reseñas
router.get("/:productId", validarIdNumerico("productId"), obtenerReviews);

// Protegido: crear reseña
router.post("/:productId", autenticarToken, validarIdNumerico("productId"), crearReview);

module.exports = router;