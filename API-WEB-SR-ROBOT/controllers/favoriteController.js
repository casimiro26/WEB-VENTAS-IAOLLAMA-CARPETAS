// src/controllers/favoriteController.js
const Favorite = require("../models/Favorite");
const Producto = require("../models/Producto");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");

const obtenerFavoritos = async (req, res) => {
  try {
    const favoritos = await Favorite.find({
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
    }).sort({ createdAt: -1 });

    const lista = await Promise.all(
      favoritos.map(async (f) => {
        const p = await Producto.findOne({ id_producto: f.productoId });
        if (!p) {
          await Favorite.deleteOne({ _id: f._id });
          return null;
arrito;
        }
        return {
          id: f.id_favorito,
          productoId: p.id_producto,
          name: p.nombre,
          price: p.price,
          image: p.image,
          inStock: p.inStock,
          productCode: p.productCode,
          category: p.categoria,
          addedAt: f.createdAt,
        };
      })
    );

    res.json({ favoritos: lista.filter(Boolean) });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const agregarFavorito = async (req, res) => {
  try {
    const { productoId } = req.body;
    const prod = await Producto.findOne({ id_producto: productoId });
    if (!prod) return res.status(404).json({ mensaje: "Producto no encontrado" });

    const yaExiste = await Favorite.findOne({
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
      productoId,
    });
    if (yaExiste) return res.status(400).json({ mensaje: "Ya está en favoritos" });

    const id_favorito = await obtenerSiguienteSecuencia("favoritoId");
    const fav = new Favorite({
      id_favorito,
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
      productoId,
    });
    await fav.save();

    res.status(201).json({ mensaje: "Agregado a favoritos", favorito: { id: fav.id_favorito } });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const eliminarFavorito = async (req, res) => {
  try {
    const productoId = parseInt(req.params.productoId);
    await Favorite.deleteOne({
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
      productoId,
    });
    res.json({ mensaje: "Eliminado de favoritos" });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const esFavorito = async (req, res) => {
  try {
    const productoId = parseInt(req.params.productoId);
    const existe = await Favorite.findOne({
      userId: req.user.id,
      userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
      productoId,
    });
    res.json({ esFavorito: !!existe });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

module.exports = { obtenerFavoritos, agregarFavorito, eliminarFavorito, esFavorito };