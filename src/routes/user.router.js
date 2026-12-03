import express from 'express'
import { getUsers, getUserById } from '../controllers/user.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import { validateObjectIdParam } from '../middlewares/validation.middleware.js'

const user_router = express.Router()

user_router.use(authMiddleware)

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Lista los usuarios registrados (sin password)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios
 */
user_router.get('/', getUsers)

/**
 * @openapi
 * /api/users/{user_id}:
 *   get:
 *     summary: Obtiene un usuario por su id
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detalle del usuario
 *       404:
 *         $ref: '#/components/responses/NotFound404'
 */
user_router.get('/:user_id', validateObjectIdParam('user_id'), getUserById)

export default user_router
