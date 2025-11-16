// src/controllers/cartController.js
const CartItem = require("../models/CartItem");
const Producto = require("../models/Producto");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");

const obtenerCarrito = async (req, res) => {
  try {
    const items = await CartItem.find({ userId: req.user.id });
    const carrito = await Promise.all(
      items.map(async (item) => {
        const prod = await Producto.findOne({ id_producto: item.productoId });
        if (!prod) return null;
        return {
          id: item.id_carrito,
          productoId: prod.id_producto,
          name: prod.nombre,
          price: prod.price,
          image: prod.image,
          quantity: item.cantidad,
          inStock: prod.inStock,
          productCode: prod.productCode,
        };
      })
    );
    res.json({ items: carrito.filter(Boolean) });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const agregarAlCarrito = async (req, res) => {
  try {
    const { productoId, cantidad = 1 } = req.body;
    const prod = await Producto.findOne({ id_producto: productoId });
    if (!prod || !prod.inStock) return res.status(404).json({ mensaje: "Producto no disponible" });

    let item = await CartItem.findOne({ userId: req.user.id, productoId });
    if (item) {
      item.cantidad += cantidad;
    } else {
      const id_carrito = await obtenerSiguienteSecuencia("cartItemId");
      item = new CartItem({ id_carrito, userId: req.user.id, productoId, cantidad });
    }
    await item.save();

    res.status(201).json({
      mensaje: "Agregado al carrito",
      item: { id: item.id_carrito, productoId, name: prod.nombre, price: prod.price, image: prod.image, quantity: item.cantidad },
    });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const actualizarCantidad = async (req, res) => {
  try {
    const { cantidad } = req.body;
    if (cantidad < 1) return res.status(400).json({ mensaje: "Cantidad mínima 1" });

    const item = await CartItem.findOne({ id_carrito: parseInt(req.params.id), userId: req.user.id });
    if (!item) return res.status(404).json({ mensaje: "Item no encontrado" });

    const prod = await Producto.findOne({ id_producto: item.productoId });
    if (!prod || !prod.inStock) return res.status(400).json({ mensaje: "Producto no disponible" });

    item.cantidad = cantidad;
    await item.save();

    res.json({ mensaje: "Cantidad actualizada", item: { quantity: item.cantidad } });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const eliminarDelCarrito = async (req, res) => {
  try {
    await CartItem.deleteOne({ id_carrito: parseInt(req.params.id), userId: req.user.id });
    res.json({ mensaje: "Eliminado del carrito" });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const vaciarCarrito = async (req, res) => {
  try {
    await CartItem.deleteMany({ userId: req.user.id });
    res.json({ mensaje: "Carrito vaciado" });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

module.exports = {
  obtenerCarrito,
  agregarAlCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
  vaciarCarrito,
};