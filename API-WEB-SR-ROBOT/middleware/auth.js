// src/middleware/auth.js
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");
const Cliente = require("../models/Cliente");

/**
 * Middleware principal de autenticación JWT
 */
const autenticarToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ mensaje: "Acceso denegado: token requerido" });
  }

  jwt.verify(token, process.env.JWT_SECRET, async (err, payload) => {
    if (err) {
      return res.status(403).json({ mensaje: "Token inválido o expirado" });
    }

    // payload contiene: { id: ObjectId, rol: "user" | "admin" | "superadmin" }
    req.user = {
      id: payload.id,
      rol: payload.rol,
    };

    next();
  });
};

/**
 * Solo clientes (rol: "user")
 */
const verificarCliente = (req, res, next) => {
  if (req.user.rol !== "user") {
    return res.status(403).json({ mensaje: "Acceso denegado: solo clientes" });
  }
  next();
};

/**
 * Admin o Superadmin
 */
const verificarAdminOrSuper = (req, res, next) => {
  if (!["admin", "superadmin"].includes(req.user.rol)) {
    return res.status(403).json({ mensaje: "Acceso denegado: requiere rol admin o superadmin" });
  }
  next();
};

/**
 * Solo Superadmin
 */
const autenticarSuperAdmin = (req, res, next) => {
  if (req.user.rol !== "superadmin") {
    return res.status(403).json({ mensaje: "Acceso denegado: solo superadministrador" });
  }
  next();
};

/**
 * Helper: obtener usuario completo por rol (útil en controladores)
 */
const obtenerUsuarioPorRol = async (rol, mongoId) => {
  if (["admin", "superadmin"].includes(rol)) {
    return await Usuario.findById(mongoId);
  }
  return await Cliente.findById(mongoId);
};

module.exports = {
  autenticarToken,
  verificarCliente,
  verificarAdminOrSuper,
  autenticarSuperAdmin,
  obtenerUsuarioPorRol,
};