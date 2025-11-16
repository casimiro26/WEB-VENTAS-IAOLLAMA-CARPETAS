// src/routes/favoritos.js
const express = require("express");
const router = express.Router();
const {
  obtenerFavoritos,
  agregarFavorito,
  eliminarFavorito,
  esFavorito,
} = require("../controllers/favoriteController");
const { autenticarToken } = require("../middleware/auth");

router.use(autenticarToken);

router.get("/", obtenerFavoritos);
router.post("/", agregarFavorito);
router.delete("/:productoId", eliminarFavorito);
router.get("/check/:productoId", esFavorito);

module.exports = router;