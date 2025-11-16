// src/config/socket.js
const { Server } = require("socket.io");

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:5173",
        "https://tu-dominio-de-frontend.com",
        // Agrega más dominios en producción
      ],
      methods: ["GET", "POST"],
      credentials: true,
    },
    // Opcional: optimización para producción
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on("connection", (socket) => {
    console.log(`Cliente conectado via Socket.IO: ${socket.id}`);

    socket.on("disconnect", (reason) => {
      console.log(`Cliente desconectado: ${socket.id} | Motivo: ${reason}`);
    });
  });

  // Hacemos io accesible globalmente para usarlo en controladores
  global.io = io;
};

// Función para emitir eventos desde cualquier controlador
const emitEvent = (eventName, data) => {
  if (global.io) {
    global.io.emit(eventName, data);
  }
};

module.exports = {
  initSocket,
  emitEvent,
};