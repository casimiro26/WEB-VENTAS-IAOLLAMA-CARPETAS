// src/config/env.js
const dotenv = require("dotenv");
const crypto = require("crypto");

// Carga las variables de entorno
dotenv.config();

// Genera y asegura que JWT_SECRET exista (solo si no está en .env)
const ensureJWTSecret = () => {
  if (!process.env.JWT_SECRET) {
    const secret = crypto.randomBytes(64).toString("hex");
    console.log("\nJWT_SECRET generado automáticamente:");
    console.log(secret);
    console.log("\nGuárdalo en tu archivo .env como: JWT_SECRET=este_secreto\n");
    process.env.JWT_SECRET = secret;
  }
};

// Ejecutamos al cargar el archivo
ensureJWTSecret();

module.exports = {
  PORT: process.env.PORT || 3000,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  NODE_ENV: process.env.NODE_ENV || "development",
};