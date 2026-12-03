import express from 'express';
import jwt from 'jsonwebtoken';
import ENVIRONMENT from '../config/environment.config.js';
import {
    getMaterials,
    getMaterialById,
    createMaterial,
    updateMaterial,
    deleteMaterial
} from '../controllers/material.controller.js';
import {
    getMaterialInquiries,
    createMaterialInquiry,
    replyMaterialInquiry
} from '../controllers/inquiry.controller.js';
import {
    MATERIAL_CURRENCIES,
    MATERIAL_OPERATIONS,
    MATERIAL_STATUSES
} from '../models/material.model.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { validateBody, validateObjectIdParam } from '../middlewares/validation.middleware.js';

const material_router = express.Router();

const materialBodySchema = {
    nombre: {
        required: true,
        type: 'string',
        minLength: 2,
        maxLength: 100,
        requiredMessage: 'El nombre del material es requerido'
    },
    descripcion: {
        required: false,
        type: 'string',
        maxLength: 1000
    },
    tipo_operacion: {
        required: false,
        type: 'string',
        enum: MATERIAL_OPERATIONS
    },
    precio_por_kg: {
        required: false,
        type: 'number',
        min: 0
    },
    moneda: {
        required: false,
        type: 'string',
        enum: MATERIAL_CURRENCIES
    },
    stock_kg: {
        required: false,
        type: 'number',
        min: 0
    },
    estado: {
        required: false,
        type: 'string',
        enum: MATERIAL_STATUSES
    },
    imagen_url: {
        required: false,
        type: 'string',
        maxLength: 350000
    },
    categoria_id: {
        required: false,
        type: 'objectId'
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
 * /api/materials:
 *   get:
 *     summary: Lista materiales/lotes de compra y venta con filtros y categoria populada
 *     tags: [Materials]
 *     parameters:
 *       - in: query
 *         name: tipo_operacion
 *         schema: { type: string, enum: [compra, venta] }
 *       - in: query
 *         name: estado
 *         schema: { type: string, enum: [disponible, pausado, agotado] }
 *       - in: query
 *         name: categoria_id
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Catalogo de materiales y estadisticas
 */
material_router.get('/', optionalAuthMiddleware, getMaterials);

/**
 * @openapi
 * /api/materials/{material_id}:
 *   get:
 *     summary: Obtiene el detalle completo de un material por ID
 *     tags: [Materials]
 *     parameters:
 *       - in: path
 *         name: material_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Detalle de material
 *       404:
 *         $ref: '#/components/responses/NotFound404'
 */
material_router.get('/:material_id', validateObjectIdParam('material_id'), getMaterialById);

/**
 * @openapi
 * /api/materials:
 *   post:
 *     summary: Publica un nuevo material de compra/venta (requiere JWT)
 *     tags: [Materials]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MaterialInput'
 *     responses:
 *       201:
 *         description: Material creado
 */
material_router.post('/', authMiddleware, validateBody(materialBodySchema), createMaterial);

/**
 * @openapi
 * /api/materials/{material_id}:
 *   put:
 *     summary: Actualiza una publicacion de material (requiere JWT y autoria)
 *     tags: [Materials]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: material_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MaterialInput'
 *     responses:
 *       200:
 *         description: Material actualizado
 */
material_router.put(
    '/:material_id',
    authMiddleware,
    validateObjectIdParam('material_id'),
    validateBody(materialBodySchema, { isPartial: true, requireAtLeastOneField: true }),
    updateMaterial
);

/**
 * @openapi
 * /api/materials/{material_id}:
 *   delete:
 *     summary: Elimina una publicacion de material (requiere JWT y autoria)
 *     tags: [Materials]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: material_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Material eliminado
 */
material_router.delete('/:material_id', authMiddleware, validateObjectIdParam('material_id'), deleteMaterial);

const inquiryBodySchema = {
    mensaje: {
        required: true,
        type: 'string',
        minLength: 4,
        maxLength: 500,
        requiredMessage: 'El mensaje de consulta es requerido'
    },
    contacto: {
        required: false,
        type: 'string',
        maxLength: 120
    }
};

const inquiryReplySchema = {
    respuesta_vendedor: {
        required: true,
        type: 'string',
        minLength: 2,
        maxLength: 500,
        requiredMessage: 'La respuesta es requerida'
    }
};

material_router.get(
    '/:material_id/inquiries',
    authMiddleware,
    validateObjectIdParam('material_id'),
    getMaterialInquiries
);

material_router.post(
    '/:material_id/inquiries',
    authMiddleware,
    validateObjectIdParam('material_id'),
    validateBody(inquiryBodySchema),
    createMaterialInquiry
);

material_router.put(
    '/:material_id/inquiries/:inquiry_id/reply',
    authMiddleware,
    validateObjectIdParam('material_id'),
    validateObjectIdParam('inquiry_id'),
    validateBody(inquiryReplySchema),
    replyMaterialInquiry
);

export default material_router;

