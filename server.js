require("dotenv").config();

const app = require("./src/app");
const { connectDB } = require("./src/db");
const predictionService = require("./src/services/prediction.service");

const PORT = process.env.PORT || 3002;

// 1. Arrancar el servidor HTTP enseguida, para que /health responda
//    y /ready devuelva 503 mientras el modelo se carga (contrato).
app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});

// 2. Cargar el modelo ONNX. Si falla, el servicio sigue vivo y /ready da 503.
predictionService.initModel().catch(error => {
    console.error("Error al cargar el modelo ONNX:", error);
});

// 3. Conectar con MongoDB. Si falla, se reintenta cada 5 segundos
//    (en Docker, Mongo puede tardar un poco más en arrancar).
async function conectarConReintentos() {
    while (true) {
        try {
            await connectDB();
            return;
        } catch (error) {
            console.error("MongoDB no disponible, reintentando en 5 s:", error.message);
            await new Promise(r => setTimeout(r, 5000));
        }
    }
}

conectarConReintentos();