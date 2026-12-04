const mongoose = require("mongoose");

// Documento que se guarda por cada predicción realizada
const predictionSchema = new mongoose.Schema(
    {
        // Entradas SIN normalizar, tal como llegan de acquisition-service
        features: {
            type: [Number],
            required: true
        },

        // Resultado del modelo
        prediction: {
            type: Number,
            required: true
        },

        // Tiempo de inferencia en milisegundos
        latencyMs: {
            type: Number
        },

        // Versión del modelo que hizo la predicción
        modelVersion: {
            type: String
        },

        // Metadatos que envía el orquestador (contrato: campo "meta")
        dataId: {
            type: String // referencia al documento en prepared_samples
        },
        source: {
            type: String // normalmente "orchestrator"
        },
        correlationId: {
            type: String // para seguir la petición en los logs
        }
    },
    {
        // Añade createdAt y updatedAt automáticamente.
        // createdAt es el "timestamp" que devuelve el contrato.
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Prediction",
    predictionSchema,
    "predictions"
);