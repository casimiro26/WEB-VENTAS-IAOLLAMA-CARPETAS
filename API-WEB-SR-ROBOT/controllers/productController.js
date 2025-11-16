// src/controllers/productController.js
const Producto = require("../models/Producto");
const Categoria = require("../models/Categoria");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");
const { config } = require("dotenv");
const { Socket } = require("socket.io");
const { emitEvent } = require();

const crearProducto = async (req, res) => {
  try {
    const { name, category, price, image, description, characteristics, productCode, inStock = true } = req.body;
    const campos = { name, category, price, image, description, characteristics, productCode };
    if (Object.values(campos).some(v => !v)) return res.status(400).json({ mensaje: "Faltan campos requeridos" });

    if (!await Categoria.findOne({ nombre: category })) {
      return res.status(400).json({ mensaje: "Categoría no existe" });
    }

    const usuario = await require("../models/Usuario").findById(req.user.id) || await require("../models/Cliente").findById(req.user.id);

    const id_producto = await obtenerSiguienteSecuencia("productoId");
    const producto = new Producto({
      id_producto,
      nombre: name.trim(),
      categoria: category.trim(),
      price,
      image,
      description: description.trim(),
      characteristics: characteristics.trim(),
      productCode,
      inStock,
      creadoPor: {
        userId: req.user.id,
        userModel: req.user.rol === "user" ? "Cliente" : "Usuario",
        nombre: usuario.nombreCompleto,
        rol: req.user.rol,
      },
    });

    await producto.save();
    emitEvent("nuevoProducto", producto);
    res.status(201).json({ mensaje: "Producto creado", producto });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

// Repite la misma lógica para actualizarProducto, eliminarProducto, obtenerProductos...
// (te paso los otros después si quieres todos completos)

module.exports = { crearProducto /* + actualizar, eliminar, obtener */ };