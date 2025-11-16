// src/sockets/events.js
const { Server } = require("socket.io");

let io; // Instancia global de Socket.IO

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:5173",
        "https://tu-dominio-de-frontend.com",
        // Agrega más orígenes en producción si es necesario
      ],
      methods: ["GET", "POST"],
      credentials: true,
    },
    // Optimizaciones para producción
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on("connection", (socket) => {
    console.log(`Cliente conectado via Socket.IO → ${socket.id}`);

    // Eventos personalizados que puedes usar desde los controladores
    socket.on("nuevaVenta", (data) => {
      io.emit("nuevaVenta", data);
    });

    socket.on("nuevoProducto", (data) => {
      io.emit("nuevoProducto", data);
    });

    socket.on("productoActualizado", (data) => {
      io.emit("productoActualizado", data);
    });

    socket.on("productoEliminado", (data) => {
      io.emit("productoEliminado", data);
    });

    socket.on("nuevaCategoria", (data) => {
      io.emit("nuevaCategoria", data);
    });

    socket.on("categoriaActualizada", (data) => {
      io.emit("categoriaActualizada", data);
    });

    socket.on("categoriaEliminada", (data) => {
      io.emit("categoriaEliminada", data);
    });

    socket.on("disconnect", (reason) => {
      console.log(`Cliente desconectado → ${socket.id} | Motivo: ${reason}`);
    });
  });

  // Hacemos io accesible globalmente para emitir desde cualquier controlador
  global.io = io;
  global.emitEvent = (eventName, data) => {
    if (io) io.emit(eventName, data);
  };
};

module.exports = { initSocket };