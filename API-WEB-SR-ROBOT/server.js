// src/server.js
const http = require("http");
const app = require("./app");
const { connectDB } = require("./config/db");
const { initSocket } = require("./sockets/events");
const { PORT, MONGODB_URI, NODE_ENV } = require("./config/env");

// === 1. Cargar variables de entorno y asegurar JWT_SECRET ===
require("./config/env"); // ← Esto genera JWT_SECRET si no existe

// === 2. Conectar a MongoDB ===
connectDB();

// === 3. Crear servidor HTTP (necesario para Socket.IO) ===
const server = http.createServer(app);

// === 4. Inicializar Socket.IO con eventos en tiempo real ===
initSocket(server);

// === 5. Iniciar el servidor ===
server.listen(PORT, () => {
  console.log("─────────────────────────────────────────────");
  console.log(`🚀 Servidor corriendo en modo: ${NODE_ENV.toUpperCase()}`);
  console.log(`🌐 Puerto: http://localhost:${PORT}`);
  console.log(`📡 Socket.IO activo y escuchando conexiones`);
  if (MONGODB_URI.includes("mongodb.net")) {
    console.log(`🟢 MongoDB Atlas conectado correctamente`);
  }
  console.log("─────────────────────────────────────────────");
});

// === 6. Manejo elegante de errores y cierre ===
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Promise Rejection:", err);
  server.close(() => process.exit(1));
});

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
  process.exit(1);
});

// === 7. Cierre limpio con CTRL+C ===
process.on("SIGTERM", () => {
  console.log("\n🛑 SIGTERM recibido: cerrando servidor...");
  server.close(() => {
    console.log("✅ Servidor cerrado correctamente");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\n🛑 SIGINT recibido (Ctrl+C): cerrando servidor...");
  server.close(() => {
    console.log("✅ Servidor cerrado correctamente");
    process.exit(0);
  });
});