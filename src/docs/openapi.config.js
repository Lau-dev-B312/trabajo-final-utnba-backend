import path from 'path'
import { fileURLToPath } from 'url'
import swaggerJSDoc from 'swagger-jsdoc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const openapiDefinition = {
    openapi: '3.1.0',

    info: {
        title: 'API Metales Reciclaje - UTN Full-Stack',
        version: '1.0.0',
        description:
            'API REST para gestion de compra/venta de metales reciclables y categorias con autenticacion JWT, verificacion por email y arquitectura en capas.\n\n' +
            '**Formato de respuesta uniforme**\n\n' +
            '- Exito: `{ ok: true, status, message, data? }`\n' +
            '- Error: `{ ok: false, status, message }`\n\n' +
            '**Autenticacion**: JWT Bearer en el header `Authorization: Bearer <token>`. ' +
            'El token se obtiene en `POST /api/auth/login` y cuenta con expiracion configurable (`JWT_EXPIRES_IN`).'
    },

    servers: [
        {
            url: 'http://localhost:8080',
            description: 'Servidor local'
        }
    ],

    tags: [
        { name: 'Auth', description: 'Registro, verificacion de email, login y recuperacion de contrasena' },
        { name: 'Materials', description: 'Catalogo publico y CRUD protegido de materiales/lotes de compra y venta' },
        { name: 'Categories', description: 'CRUD completo de categorias relacionadas a los materiales' },
        { name: 'Users', description: 'Consulta de usuarios (protegido por JWT)' }
    ],

    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            }
        },

        schemas: {
            MessageResponse: {
                type: 'object',
                properties: {
                    ok: { type: 'boolean' },
                    status: { type: 'integer' },
                    message: { type: 'string' }
                }
            },

            ErrorResponse: {
                type: 'object',
                properties: {
                    ok: { type: 'boolean', example: false },
                    status: { type: 'integer' },
                    message: { type: 'string' }
                }
            },

            CategoryInput: {
                type: 'object',
                required: ['nombre'],
                properties: {
                    nombre: { type: 'string', example: 'Metales No Ferrosos' },
                    descripcion: { type: 'string', example: 'Cobre, bronce, aluminio y aleaciones' },
                    color: { type: 'string', example: '#24A148' }
                }
            },

            MaterialInput: {
                type: 'object',
                required: ['nombre'],
                properties: {
                    nombre: { type: 'string', example: 'Cobre de 1ra' },
                    descripcion: { type: 'string', example: 'Cobre limpio sin esmalte ni soldaduras' },
                    tipo_operacion: { type: 'string', enum: ['compra', 'venta'], example: 'compra' },
                    precio_por_kg: { type: 'number', example: 8500 },
                    moneda: { type: 'string', enum: ['ARS', 'USD'], example: 'ARS' },
                    stock_kg: { type: 'number', example: 250 },
                    estado: { type: 'string', enum: ['disponible', 'pausado', 'agotado'], example: 'disponible' },
                    imagen_url: { type: 'string', example: '/images/cobre1ra.jpeg' },
                    categoria_id: { type: 'string', nullable: true, example: '66f1a2b3c4d5e6f7a8b9c0d1' }
                }
            }
        },

        responses: {
            BadRequest400: {
                description: 'Datos invalidos o faltantes',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            },
            Unauthorized401: {
                description: 'Token JWT ausente, invalido o expirado',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            },
            Forbidden403: {
                description: 'Sin permisos o cuenta no verificada',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            },
            NotFound404: {
                description: 'Recurso no encontrado',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            }
        }
    }
}

const routesGlob = path
    .join(__dirname, '..', 'routes', '*.js')
    .split(path.sep)
    .join('/')

const openapiSpec = swaggerJSDoc({
    definition: openapiDefinition,
    apis: [routesGlob]
})

export default openapiSpec
