/*
Middleware centralizado de manejo de errores.
Captura errores esperables (ServerError), errores de validacion/formato
(SyntaxError de JSON, CastError/ValidationError de Mongoose) y errores
inesperados (500).
*/
function errorHandlerMiddleware(error, request, response, next) {
    if (error.status && !(error instanceof SyntaxError)) {
        return response.status(error.status).send({
            ok: false,
            status: error.status,
            message: error.message
        })
    }

    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return response.status(400).send({
            ok: false,
            status: 400,
            message: 'El cuerpo JSON enviado no es valido'
        })
    }

    if (error.name === 'CastError') {
        return response.status(400).send({
            ok: false,
            status: 400,
            message: 'Identificador con formato invalido'
        })
    }

    if (error.name === 'ValidationError') {
        const firstMessage = Object.values(error.errors || {})[0]?.message || 'Datos de entrada invalidos'
        return response.status(400).send({
            ok: false,
            status: 400,
            message: firstMessage
        })
    }

    if (error.code === 11000) {
        return response.status(409).send({
            ok: false,
            status: 409,
            message: 'Ya existe un registro con esos datos'
        })
    }

    console.log('[Middleware de Error]:', error)
    return response.status(500).send({
        ok: false,
        status: 500,
        message: 'Internal server error'
    })
}

export default errorHandlerMiddleware
