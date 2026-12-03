import connectMongoDB from "./config/mongo.config.js";
import express from 'express'
import cors from 'cors'
import swaggerUi from "swagger-ui-express";
import ENVIRONMENT from "./config/environment.config.js";
import openapiSpec from "./docs/openapi.config.js";
import errorHandlerMiddleware from "./middlewares/error.middleware.js";
import loggerMiddleware from "./middlewares/logger.middleware.js";
import auth_router from "./routes/auth.router.js";
import user_router from "./routes/user.router.js";
import category_router from "./routes/category.router.js";
import material_router from "./routes/material.router.js";

const PORT = ENVIRONMENT.PORT || 8080
const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (request, response) => {
    response.status(200).json({
        ok: true,
        status: 200,
        message: 'API Metales Reciclaje funcionando correctamente',
        docs: '/api/docs'
    })
})

/*
Documentacion con Swagger UI
- UI interactiva:  GET /api/docs
- Spec descargable: GET /api/docs/openapi.json
*/
app.get('/api/docs/openapi.json', (request, response) => {
    response.json(openapiSpec)
})
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec))

app.use(async (req, res, next) => {
    try {
        await connectMongoDB();
        next();
    } catch (error) {
        console.error("Error conectando MongoDB:", error);
        res.status(503).json({
            ok: false,
            status: 503,
            message: "No se pudo conectar a la base de datos"
        });
    }
});

app.use(loggerMiddleware);

app.use('/api/auth', auth_router)
app.use('/api/users', user_router)
app.use('/api/categories', category_router)
app.use('/api/materials', material_router)

app.use((req, res) => {
    res.status(404).json({
        ok: false,
        status: 404,
        message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
    })
})

app.use(errorHandlerMiddleware)

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`El servidor se esta escuchando correctamente en http://localhost:${PORT}`)
    })
}

export default app
