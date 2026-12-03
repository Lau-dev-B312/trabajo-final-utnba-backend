import express from 'express';
import jwt from 'jsonwebtoken';
import ENVIRONMENT from '../config/environment.config.js';
import {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from '../controllers/category.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { validateBody, validateObjectIdParam } from '../middlewares/validation.middleware.js';

const category_router = express.Router();

const categoryBodySchema = {
    nombre: {
        required: true,
        type: 'string',
        minLength: 2,
        maxLength: 50,
        requiredMessage: 'El nombre de la categoria es requerido'
    },
    descripcion: {
        required: false,
        type: 'string',
        maxLength: 200
    },
    color: {
        required: false,
        type: 'hexColor'
    }
};

function optionalAuthMiddleware(request, response, next) {
    const auth_header = request.headers.authorization;
    if (auth_header) {
        const [scheme, token] = auth_header.split(' ');
        if (scheme && scheme.toLowerCase() === 'bearer' && token) {
            try {
                const payload = jwt.verify(token, ENVIRONMENT.JWT_SECRET_KEY);
                request.user = { id: payload.id, name: payload.name, email: payload.email };
            } catch {
                // Ignoramos token invalido en rutas publicas de lectura
            }
        }
    }
    next();
}

/**
 * @openapi
 * /api/categories:
 *   get:
 *     summary: Lista las categorias de metales con conteo de materiales
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Lista de categorias
 */
category_router.get('/', optionalAuthMiddleware, getCategories);

/**
 * @openapi
 * /api/categories/{category_id}:
 *   get:
 *     summary: Obtiene una categoria por ID junto con sus materiales asociados
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: category_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Detalle de categoria y materiales
 *       404:
 *         $ref: '#/components/responses/NotFound404'
 */
category_router.get('/:category_id', validateObjectIdParam('category_id'), getCategoryById);

/**
 * @openapi
 * /api/categories:
 *   post:
 *     summary: Crea una nueva categoria de metal (requiere JWT)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoryInput'
 *     responses:
 *       201:
 *         description: Categoria creada
 */
category_router.post('/', authMiddleware, validateBody(categoryBodySchema), createCategory);

/**
 * @openapi
 * /api/categories/{category_id}:
 *   put:
 *     summary: Actualiza una categoria existente (requiere JWT y autoria)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoryInput'
 *     responses:
 *       200:
 *         description: Categoria actualizada
 */
category_router.put(
    '/:category_id',
    authMiddleware,
    validateObjectIdParam('category_id'),
    validateBody(categoryBodySchema, { isPartial: true, requireAtLeastOneField: true }),
    updateCategory
);

/**
 * @openapi
 * /api/categories/{category_id}:
 *   delete:
 *     summary: Elimina una categoria y desvincula sus materiales (requiere JWT y autoria)
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Categoria eliminada
 */
category_router.delete('/:category_id', authMiddleware, validateObjectIdParam('category_id'), deleteCategory);

export default category_router;
