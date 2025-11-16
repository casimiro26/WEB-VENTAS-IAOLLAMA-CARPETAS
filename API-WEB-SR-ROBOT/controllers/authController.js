// src/controllers/authController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");
const Cliente = require("../models/Cliente");
const { obtenerSiguienteSecuencia } = require("../utils/sequence");

const registrarCliente = async (req, res) => {
  try {
    const { nombreCompleto, correo, contrasena } = req.body;

    if (!nombreCompleto || !correo || !contrasena) {
      return res.status(400).json({ mensaje: "Todos los campos son requeridos" });
    }

    if (correo.endsWith("@srrobot.com")) {
      return res.status(403).json({ mensaje: "No puedes registrarte con correo corporativo" });
    }

    if (await Cliente.findOne({ correo })) {
      return res.status(400).json({ mensaje: "El correo ya está registrado" });
    }

    const contrasenaEncriptada = await bcrypt.hash(contrasena, 10);
    const id_usuario = await obtenerSiguienteSecuencia("clienteId");

    const nuevoCliente = new Cliente({
      id_usuario,
      nombreCompleto: nombreCompleto.trim(),
      correo: correo.trim(),
      contrasena: contrasenaEncriptada,
      rol: "user",
    });

    await nuevoCliente.save();
    res.status(201).json({ mensaje: "Cliente registrado con éxito", rol: "user" });
  } catch (err) {
    res.status(500).json({ mensaje: "Error al registrar cliente: " + err.message });
  }
};

const iniciarSesion = async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
    let user = await Usuario.findOne({ correo });
    let rol = "admin";

    if (!user) {
      user = await Cliente.findOne({ correo });
      rol = "user";
    }

    if (!user || !(await bcrypt.compare(contrasena, user.contrasena))) {
      return res.status(400).json({ mensaje: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: user._id, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({ token, rol: user.rol });
  } catch (err) {
    res.status(500).json({ mensaje: "Error al iniciar sesión: " + err.message });
  }
};

const obtenerPerfil = async (req, res) => {
  try {
    const user = req.user.rol === "user"
      ? await Cliente.findById(req.user.id).select("-contrasena")
      : await Usuario.findById(req.user.id).select("-contrasena");

    if (!user) return res.status(404).json({ mensaje: "Usuario no encontrado" });

    res.json({ perfil: user });
  } catch (err) {
    res.status(500).json({ mensaje: "Error al obtener perfil" });
  }
};

module.exports = {
  registrarCliente,
  iniciarSesion,
  obtenerPerfil,
};