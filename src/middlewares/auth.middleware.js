import jwt from 'jsonwebtoken'
import ENVIRONMENT from '../config/environment.config.js'
import ServerError from '../utils/error.util.js'

function authMiddleware(request, response, next) {
    try {
        const auth_header = request.headers.authorization
        if (!auth_header) {
            throw new ServerError('Authorization header is required', 401)
        }

        const [scheme, auth_token] = auth_header.split(' ')
        if (!scheme || scheme.toLowerCase() !== 'bearer' || !auth_token) {
            throw new ServerError('Authorization header is malformed', 401)
        }

        const { id, name, email } = jwt.verify(auth_token, ENVIRONMENT.JWT_SECRET_KEY)

        request.user = {
            id,
            name,
            email
        }

        next()
    }
    catch (error) {
        if (
            error instanceof jwt.JsonWebTokenError ||
            error instanceof jwt.NotBeforeError ||
            error instanceof jwt.TokenExpiredError
        ) {
            return response.status(401).send({
                ok: false,
                status: 401,
                message: 'Auth token is invalid or expired'
            })
        }

        if (error.status) {
            return response.status(error.status).send({
                ok: false,
                status: error.status,
                message: error.message
            })
        }

        console.log('[Middleware de Error - Auth]:', error)
        return response.status(500).send({
            ok: false,
            status: 500,
            message: 'Internal server error'
        })
    }
}

export default authMiddleware
