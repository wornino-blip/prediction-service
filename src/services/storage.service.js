const Prediction = require("../models/prediction.model");

// Guardar una predicción en MongoDB y devolver el documento creado
async function savePrediction(data) {
    const prediction = await Prediction.create(data);
    return prediction;
}

module.exports = {
    savePrediction
};