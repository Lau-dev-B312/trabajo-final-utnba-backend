# Backend — API REST Metales Reciclaje

API REST desarrollada con **Node.js + Express 5 + MongoDB (Mongoose)** siguiendo arquitectura en capas (`routes → controllers → services → repositories`), autenticación JWT con expiración, hashing de contraseñas con `bcrypt` y verificación de email con `nodemailer`.

---

## 1. Stack tecnológico

| Componente | Tecnología |
|---|---|
| Runtime | Node.js (ES Modules, `"type": "module"`) |
| Framework HTTP | Express 5 |
| Base de datos | MongoDB (Mongoose) |
| Autenticación | JWT (`jsonwebtoken`, Bearer token con expiración) |
| Encriptación | `bcrypt` |
| Emails | `nodemailer` (Gmail o SMTP genérico) |
| Validación y errores | Middlewares dedicados (`validation.middleware.js`, `error.middleware.js`) |
| CORS y env | `cors`, `dotenv` |
| Documentación | Swagger UI (`/api/docs`) y Postman Collection (`docs/METALES_RECICLAJE_API.postman_collection.json`) |
| Despliegue | Configurado para Vercel (`vercel.json`) |

---

## 2. Arquitectura en capas

```text
src/
├── main.js                          # Entrada Express: CORS, JSON, Swagger, conexión Mongo, logger, routers y errorHandler
├── config/
│   ├── environment.config.js        # Carga y exportación de variables .env (dotenv)
│   ├── mongo.config.js              # Conexión singleton a MongoDB con Mongoose
│   └── mailer.config.js             # Transporter de Nodemailer (Gmail o SMTP)
├── routes/
│   ├── auth.router.js               # Rutas públicas y /me de autenticación
│   ├── category.router.js           # Rutas CRUD de categorías (GET público, escritura con JWT)
│   ├── material.router.js           # Rutas CRUD de materiales (GET público, escritura con JWT)
│   └── user.router.js               # Rutas protegidas de consulta de usuarios
├── controllers/                     # Capa HTTP: lee req, llama a services, construye res
│   ├── auth.controller.js
│   ├── category.controller.js
│   ├── material.controller.js
│   └── user.controller.js
├── services/                        # Lógica de negocio, reglas de propiedad (ownership), tokens y emails
│   ├── auth.services.js
│   ├── category.services.js
│   └── material.services.js
├── repositories/                    # Acceso a base de datos (queries Mongoose + populate + aggregate)
│   ├── user.repository.js
│   ├── category.repository.js
│   └── material.repository.js
├── models/                          # Esquemas Mongoose
│   ├── user.model.js                # Usuario
│   ├── category.model.js            # Categoria
│   ├── material.model.js            # Material (ref a Usuario y Categoria)
│   └── requestLog.model.js          # Log de consultas
├── middlewares/
│   ├── auth.middleware.js           # Verifica Authorization: Bearer <JWT>
│   ├── validation.middleware.js     # Validación de body y ObjectId en params
│   ├── error.middleware.js          # Manejo centralizado de errores
│   └── logger.middleware.js         # Registro de requests
├── docs/
│   └── openapi.config.js            # Especificación OpenAPI 3.1
└── utils/
    ├── bcrypt.util.js
    ├── email-templates.js
    ├── error.util.js
    └── logger-crypto.util.js
```

---

## 3. Middlewares obligatorios

1. **CORS (`cors()`)**: Habilitado globalmente en `src/main.js`.
2. **Validación de input (`src/middlewares/validation.middleware.js`)**:
   - `validateBody(schema, options)`: valida tipos (`string`, `number`, `hexColor`, `objectId`, `date`), campos requeridos, longitudes mínimas/máximas, enums y formato de email.
   - `validateObjectIdParam(paramName)`: valida que los parámetros `:material_id`, `:category_id`, `:user_id` sean ObjectIds válidos antes de llegar al controller.
3. **Autenticación JWT (`src/middlewares/auth.middleware.js`)**:
   - Exige header `Authorization: Bearer <token>`, verifica firma y expiración con `JWT_SECRET_KEY` e inyecta `request.user`.
4. **Manejo centralizado de errores (`src/middlewares/error.middleware.js`)**:
   - Captura `ServerError` controlados, errores de JSON malformado, `CastError` / `ValidationError` de Mongoose, duplicados (`11000`) y errores inesperados (`500`).

---

## 4. Documentación de Endpoints

Formato uniforme de respuesta:
- Éxito: `{ "ok": true, "status": 200|201, "message": "...", "data": { ... } }`
- Error: `{ "ok": false, "status": 4xx|5xx, "message": "..." }`

### 4.1 Autenticación (`/api/auth`)

| Método | Endpoint | Auth | Descripción | Body / Params |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Pública | Registra usuario con bcrypt y envía email de verificación | Body: `{ username, email, password }` |
| `GET` | `/api/auth/verify-email` | Pública | Verifica la cuenta a partir del token enviado por email | Query: `?verification_token=<jwt>` |
| `GET` | `/api/auth/verify-email/:email/resend` | Pública | Reenvía el link de verificación si la cuenta existe y no está verificada | Param: `:email` |
| `POST` | `/api/auth/login` | Pública | Autentica credenciales, exige email verificado y devuelve JWT con expiración | Body: `{ email, password }` |
| `POST` | `/api/auth/forgot-password` | Pública | Envía email con token de restablecimiento (1h) | Body: `{ email }` |
| `POST` | `/api/auth/reset-password` | Pública | Actualiza la contraseña validando `reset_token` | Body: `{ reset_token, password }` |
| `GET` | `/api/auth/me` | JWT | Devuelve el perfil del usuario autenticado (sin password) | Header: `Authorization: Bearer <token>` |

### 4.2 Materiales — Entidad Principal (`/api/materials`)

Las rutas `GET` son públicas (con `optionalAuthMiddleware`); las rutas de escritura requieren `Authorization: Bearer <token>` y validan propiedad (`fk_id_usuario`).

| Método | Endpoint | Auth | Descripción | Body / Query |
|---|---|---|---|---|
| `GET` | `/api/materials` | Pública | Lista materiales con categoría populada y estadísticas | Query opcional: `tipo_operacion`, `estado`, `categoria_id`, `search`, `mine` |
| `GET` | `/api/materials/:material_id` | Pública | Obtiene el detalle completo de un material (con categoría populada) | Param: `:material_id` |
| `POST` | `/api/materials/seed-defaults` | JWT | Carga 4 categorías y 12 metales base para el usuario autenticado | — |
| `POST` | `/api/materials` | JWT | Publica un nuevo material | Body: `{ nombre, descripcion?, tipo_operacion?, precio_por_kg?, moneda?, stock_kg?, estado?, imagen_url?, categoria_id? }` |
| `PUT` | `/api/materials/:material_id` | JWT | Actualiza un material existente (parcial o total) | Body: cualquiera de los campos de material |
| `DELETE` | `/api/materials/:material_id` | JWT | Elimina un material | Param: `:material_id` |

Valores permitidos:
- `tipo_operacion`: `'compra'` | `'venta'`
- `moneda`: `'ARS'` | `'USD'`
- `estado`: `'disponible'` | `'pausado'` | `'agotado'`

### 4.3 Categorías — Entidad Relacionada (`/api/categories`)

Las rutas `GET` son públicas; las rutas de escritura requieren `Authorization: Bearer <token>`.

| Método | Endpoint | Auth | Descripción | Body / Params |
|---|---|---|---|---|
| `GET` | `/api/categories` | Pública | Lista las categorías con `total_materiales` y `materiales_disponibles` | Query opcional: `mine` |
| `GET` | `/api/categories/:category_id` | Pública | Obtiene el detalle de la categoría junto con sus materiales asociados | Param: `:category_id` |
| `POST` | `/api/categories` | JWT | Crea una categoría | Body: `{ nombre, descripcion?, color? }` (`color` en formato `#RRGGBB`) |
| `PUT` | `/api/categories/:category_id` | JWT | Actualiza una categoría | Body: `{ nombre?, descripcion?, color? }` |
| `DELETE` | `/api/categories/:category_id` | JWT | Elimina la categoría y desvincula (`fk_id_categoria: null`) sus materiales | Param: `:category_id` |

### 4.4 Usuarios (`/api/users`)

| Método | Endpoint | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/users` | JWT | Lista usuarios registrados (excluyendo contraseña) |
| `GET` | `/api/users/:user_id` | JWT | Obtiene un usuario por ID (excluyendo contraseña) |

---

## 5. Variables de entorno (`.env`)

Copiar `.env.example` a `.env` y completar:

```env
PORT=8080
MONGO_DB_URI='mongodb+srv://usuario:password@cluster.mongodb.net'
MONGO_DB_NAME='metales_reciclaje_db'
JWT_SECRET_KEY='tu-clave-secreta-segura'
JWT_EXPIRES_IN='24h'
GMAIL_USER='tuemail@gmail.com'
GMAIL_PASSWORD='tu-app-password-de-gmail'
URL_BACKEND='http://localhost:8080'
URL_FRONTEND='http://localhost:5173'
LOGGER_PRIVATE_KEY='a6f0c066-bc2b-4f8b-h52d-feccbe5b2a39'
```

> **Nota sobre Gmail**: `GMAIL_PASSWORD` debe ser una **Contraseña de aplicación** (App Password) de Google, no tu contraseña habitual. Alternativamente, podés definir `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS` para usar Ethereal/Mailtrap/Brevo.

---

## 6. Ejecución local, tests y Postman

```bash
npm install
npm run dev     # desarrollo con --watch
npm start       # producción
npm test        # tests unitarios/smoke con node --test
```

- Documentación interactiva Swagger UI: `http://localhost:8080/api/docs`
- Colección Postman lista para importar: `docs/METALES_RECICLAJE_API.postman_collection.json`

## 7. Despliegue en Vercel

El proyecto incluye `vercel.json` configurado para desplegar `src/main.js` con `@vercel/node`. Al desplegar, configurar todas las variables del `.env` en las Environment Variables del proyecto en Vercel (actualizando `URL_BACKEND` y `URL_FRONTEND` con las URLs públicas).
#   t r a b a j o - f i n a l - u t n b a - b a c k e n d  
 #   t r a b a j o - f i n a l - u t n b a - b a c k e n d  
 