import express from 'express'
import {
    login,
    register,
    verifyEmail,
    resendVerificationEmail,
    forgotPassword,
    resetPassword,
    getMe
} from '../controllers/auth.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import { validateBody } from '../middlewares/validation.middleware.js'

const auth_router = express.Router()

const registerValidation = validateBody({
    username: {
        required: true,
        aliases: ['name'],
        type: 'string',
        minLength: 2,
        maxLength: 60,
        requiredMessage: 'Email, password and username is required'
    },
    email: {
        required: true,
        type: 'email',
        requiredMessage: 'Email, password and username is required'
    },
    password: {
        required: true,
        type: 'string',
        minLength: 6,
        maxLength: 100,
        requiredMessage: 'Email, password and username is required'
    }
})

const loginValidation = validateBody({
    email: {
        required: true,
        type: 'email',
        requiredMessage: 'Email and password are required'
    },
    password: {
        required: true,
        type: 'string',
        requiredMessage: 'Email and password are required'
    }
})

const forgotPasswordValidation = validateBody({
    email: {
        required: true,
        type: 'email',
        requiredMessage: 'El email es requerido'
    }
})

const resetPasswordValidation = validateBody({
    reset_token: {
        required: true,
        type: 'string',
        requiredMessage: 'Token de restablecimiento requerido'
    },
    password: {
        required: true,
        type: 'string',
        minLength: 6,
        maxLength: 100,
        requiredMessage: 'La nueva contrasena es requerida'
    }
})

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Registra un usuario y envia el mail de verificacion
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username:
 *                 type: string
 *                 example: maria
 *               email:
 *                 type: string
 *                 format: email
 *                 example: maria@mail.com
 *               password:
 *                 type: string
 *                 example: pepe123
 *     responses:
 *       201:
 *         description: Usuario registrado y mail de verificacion enviado
 *       400:
 *         $ref: '#/components/responses/BadRequest400'
 */
auth_router.post('/register', registerValidation, register)

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Inicia sesion y devuelve un JWT con expiracion
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: maria@mail.com
 *               password:
 *                 type: string
 *                 example: pepe123
 *     responses:
 *       200:
 *         description: Login exitoso con JWT Bearer y perfil basico
 *       400:
 *         $ref: '#/components/responses/BadRequest400'
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 *       403:
 *         $ref: '#/components/responses/Forbidden403'
 */
auth_router.post('/login', loginValidation, login)

/**
 * @openapi
 * /api/auth/verify-email:
 *   get:
 *     summary: Verifica el email del usuario con el token recibido por correo
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: verification_token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Usuario verificado exitosamente
 *       400:
 *         $ref: '#/components/responses/BadRequest400'
 */
auth_router.get('/verify-email', verifyEmail)

/**
 * @openapi
 * /api/auth/verify-email/{email}/resend:
 *   get:
 *     summary: Reenvia el mail de verificacion
 *     tags: [Auth]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *     responses:
 *       200:
 *         description: Respuesta uniforme de reenvio
 *       400:
 *         $ref: '#/components/responses/BadRequest400'
 */
auth_router.get('/verify-email/:email/resend', resendVerificationEmail)

/**
 * @openapi
 * /api/auth/forgot-password:
 *   post:
 *     summary: Solicita el mail de restablecimiento de contrasena
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Respuesta uniforme
 */
auth_router.post('/forgot-password', forgotPasswordValidation, forgotPassword)

/**
 * @openapi
 * /api/auth/reset-password:
 *   post:
 *     summary: Restablece la contrasena usando el token del mail
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reset_token, password]
 *             properties:
 *               reset_token:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Contrasena restablecida
 */
auth_router.post('/reset-password', resetPasswordValidation, resetPassword)

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Obtiene el perfil del usuario autenticado
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 */
auth_router.get('/me', authMiddleware, getMe)

export default auth_router
