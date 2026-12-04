const predictionService = require("../services/prediction.service");
const storageService = require("../services/storage.service");

// Comprobar que el servicio está en funcionamiento
function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "prediction-service"
    });
}

// Comprobar si el modelo está cargado y se pueden hacer predicciones
function ready(req, res) {
    const modelVersion = predictionService.getModelVersion();

    if (predictionService.isReady()) {
        return res.status(200).json({
            ready: true,
            modelVersion
        });
    }

    res.status(503).json({
        ready: false,
        modelVersion,
        message: "Model is not ready"
    });
}

// Consultar características
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar petición de predicción
async function predict(req, res) {
    const { features, meta = {} } = req.body || {};

    try {
        // 1-4. Validar, normalizar, construir tensor e inferir
        const { prediction, latencyMs } =
            await predictionService.predict(features);

        // 5. Guardar el resultado en MongoDB
        const saved = await storageService.savePrediction({
            features,
            prediction,
            latencyMs,
            modelVersion: predictionService.getModelVersion(),
            dataId: meta.dataId,
            source: meta.source,
            correlationId: meta.correlationId
        });

        console.log(
            `[${meta.correlationId || "-"}] predicción ${saved._id}: ${prediction} (${latencyMs} ms)`
        );

        // 6. Devolver la predicción y sus metadatos
        res.status(201).json({
            predictionId: saved._id.toString(),
            prediction: saved.prediction,
            timestamp: saved.createdAt.toISOString(),
            latencyMs: saved.latencyMs
        });

    } catch (error) {

        // Errores esperados (entrada inválida o modelo no listo)
        if (error.status === 400 || error.status === 503) {
            console.warn(`[${meta.correlationId || "-"}] ${error.status}: ${error.message}`);
            return res.status(error.status).json({
                error: error.message
            });
        }

        // Errores inesperados: modelo o MongoDB
        console.error(`[${meta.correlationId || "-"}]`, error);

        res.status(500).json({
            error: "Error al ejecutar la predicción o guardarla"
        });
    }
}

module.exports = {
    health,
    ready,
    getFeatures,
    predict
};