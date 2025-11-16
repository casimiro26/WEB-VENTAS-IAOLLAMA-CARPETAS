// src/app.js
const express = require("express");
const cors = require("cors");
const app = express();

// Middlewares globales
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://tu-dominio.com",
    // Agrega tus dominios en producción
  ],
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Rutas principales
app.use("/api/auth", require("./routes/auth"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/productos", require("./routes/productos"));
app.use("/api/categorias", require("./routes/categorias"));
app.use("/api/cart", require("./routes/cart"));
app.use("/api/favoritos", require("./routes/favoritos"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/pagos", require("./routes/pagos"));
app.use("/api/reviews", require("./routes/reviews"));

// Ruta de salud
app.get("/api", (req, res) => {
  res.json({ mensaje: "API SrRobot Backend v2.0 - 100% funcional" });
});

// 404 global
app.use("*", (req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
});

module.exports = app;