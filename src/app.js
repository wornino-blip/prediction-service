const express = require("express");
const predictionRoutes = require("./routes/prediction.routes");

const app = express();

app.use(express.json());

// Registrar rutas
app.use("/", predictionRoutes);

// Si el body no es un JSON válido, responder 400 en JSON (no la página HTML de Express)
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "El body no es un JSON válido" });
    }
    next(err);
});

module.exports = app;