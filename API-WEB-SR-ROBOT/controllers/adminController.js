// src/controllers/adminController.js
const Usuario = require("../models/Usuario");
const Cliente = require("../models/Cliente");
const Pago = require("../models/Pago");
const Order = require("../models/Order");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");

const crearAdmin = async (req, res) => {
  try {
    const { nombreCompleto, correo, contrasena } = req.body;
    if (!nombreCompleto || !correo || !contrasena) {
      return res.status(400).json({ mensaje: "Todos los campos son requeridos" });
    }
    if (!correo.endsWith("@srrobot.com")) {
      return res.status(400).json({ mensaje: "Correo debe ser @srrobot.com" });
    }
    if (await Usuario.findOne({ correo })) {
      return res.status(400).json({ mensaje: "Correo ya en uso" });
    }

    const id = await obtenerSiguienteSecuencia("usuarioId");
    const nuevoAdmin = new Usuario({
      id_usuario: id,
      nombreCompleto,
      correo,
      contrasena: await bcrypt.hash(contrasena, 10),
      rol: "admin",
    });

    await nuevoAdmin.save();
    const { contrasena: _, ...adminSinPass } = nuevoAdmin.toObject();
    res.status(201).json({ mensaje: "Admin creado", admin: adminSinPass });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

const obtenerEstadisticas = async (req, res) => {
  try {
    const [clientes, productos, pedidos, ingresos] = await Promise.all([
      Cliente.countDocuments(),
      require("../models/Producto").countDocuments(),
      Pago.countDocuments({ status: "succeeded" }),
      Pago.aggregate([{ $match: { status: "succeeded" } }, { $group: { _id: null, total: { $sum: "$monto" } } }]),
    ]);

    res.json({
      totalClientes: clientes,
      totalProductos: productos,
      totalPedidos: pedidos,
      ingresosTotales: ingresos[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ mensaje: err.message });
  }
};

module.exports = { crearAdmin, obtenerEstadisticas };