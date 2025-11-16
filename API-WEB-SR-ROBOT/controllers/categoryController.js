// src/controllers/categoryController.js
const Categoria = require("../models/Categoria");
const Producto = require("../models/Producto");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");
const { emitEvent } = require("../config/socket");

const obtenerCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.find().sort({ nombre: 1 });
    res.json({ categorias });
  } catch (err) {
    res.status(500).json({ mensaje: "Error al obtener categorías: " + err.message });
  }
};

const crearCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ mensaje: "El nombre es requerido" });

    const nombreTrim = nombre.trim();
    if (await Categoria.findOne({ nombre: nombreTrim })) {
      return res.status(400).json({ mensaje: "La categoría ya existe" });
    }

    const id_categoria = await obtenerSiguienteSecuencia("categoriaId");
    const categoria = new Categoria({
      id_categoria,
      nombre: nombreTrim,
      descripcion: descripcion?.trim() || "",
    });

    await categoria.save();
    emitEvent("nuevaCategoria", categoria);
    res.status(201).json({ mensaje: "Categoría creada", categoria });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const actualizarCategoria = async (req, res) => {
  try {
    const id_categoria = parseInt(req.params.id);
    const { nombre, descripcion } = req.body;

    const categoria = await Categoria.findOne({ id_categoria });
    if (!categoria) return res.status(404).json({ mensaje: "Categoría no encontrada" });

    if (nombre) {
      const nombreTrim = nombre.trim();
      const existe = await Categoria.findOne({ nombre: nombreTrim });
      if (existe && existe.id_categoria !== id_categoria) {
        return res.status(400).json({ mensaje: "El nombre ya está en uso" });
      }
      categoria.nombre = nombreTrim;
    }
    if (descripcion !== undefined) categoria.descripcion = descripcion.trim();

    await categoria.save();
    emitEvent("categoriaActualizada", categoria);
    res.json({ mensaje: "Categoría actualizada", categoria });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const eliminarCategoria = async (req, res) => {
  try {
    const id_categoria = parseInt(req.params.id);
    const categoria = await Categoria.findOne({ id_categoria });
    if (!categoria) return res.status(404).json({ mensaje: "Categoría no encontrada" });

    const enUso = await Producto.countDocuments({ categoria: categoria.nombre });
    if (enUso > 0) {
      return res.status(400).json({
        mensaje: `No se puede eliminar: ${enUso} productos usan esta categoría`,
      });
    }

    await Categoria.deleteOne({ id_categoria });
    emitEvent("categoriaEliminada", { id_categoria });
    res.json({ mensaje: "Categoría eliminada" });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

module.exports = {
  obtenerCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
};