// src/middleware/validateId.js

/**
 * Valida que un parámetro sea un número entero positivo
 * Útil para :id, :productoId, :pedidoId, etc.
 */
const validarIdNumerico = (paramName = "id") => {
  return (req, res, next) => {
    const id = req.params[paramName];

    if (!id || id === "undefined" || id === "null") {
      return res.status(400).json({ mensaje: `El parámetro ${paramName} es requerido` });
    }

    const numero = parseInt(id, 10);

    if (isNaN(numero) || numero <= 0) {
      return res.status(400).json({ mensaje: `El ${paramName} debe ser un número entero positivo` });
    }

    // Pasamos el número limpio al controlador
    req.params[paramName] = numero;
    next();
  };
};

/**
 * Validación específica para pedidos (reutiliza la misma lógica)
 */
const validarIdPedido = validarIdNumerico("id");

/**
 * Validación genérica reutilizable
 */
const validarIdProducto = validarIdNumerico("id");
const validarIdCategoria = validarIdNumerico("id");
const validarIdReview = validarIdNumerico("reviewId");

module.exports = {
  validarIdNumerico,
  validarIdPedido,
  validarIdProducto,
  validarIdCategoria,
  validarIdReview,
};