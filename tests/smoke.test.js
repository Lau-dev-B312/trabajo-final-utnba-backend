import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import jwt from 'jsonwebtoken';

process.env.VERCEL = '1';
process.env.JWT_SECRET_KEY = 'test-secret-key';
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/main.js');
const { default: openapiSpec } = await import('../src/docs/openapi.config.js');
const { default: authMiddleware } = await import('../src/middlewares/auth.middleware.js');
const { default: errorHandlerMiddleware } = await import('../src/middlewares/error.middleware.js');
const { validateBody, validateObjectIdParam } = await import('../src/middlewares/validation.middleware.js');
const { generateHash, compareHash } = await import('../src/utils/bcrypt.util.js');
const { default: ServerError } = await import('../src/utils/error.util.js');

function createMockRes() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        send(payload) {
            this.body = payload;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
}

test('Express app and OpenAPI spec include all Metales Reciclaje routes', () => {
    assert.ok(app);
    const paths = Object.keys(openapiSpec.paths || {});
    for (const expectedPath of [
        '/api/auth/register',
        '/api/auth/login',
        '/api/auth/verify-email',
        '/api/auth/me',
        '/api/materials',
        '/api/materials/{material_id}',
        '/api/materials/seed-defaults',
        '/api/categories',
        '/api/categories/{category_id}'
    ]) {
        assert.ok(paths.includes(expectedPath), `Missing OpenAPI path: ${expectedPath}`);
    }
});

test('Postman collection JSON is valid and has Auth, Categories, and Materials folders', () => {
    const collectionPath = path.resolve('docs/METALES_RECICLAJE_API.postman_collection.json');
    const raw = fs.readFileSync(collectionPath, 'utf-8');
    const parsed = JSON.parse(raw);
    const folderNames = parsed.item.map((folder) => folder.name);
    assert.deepEqual(folderNames, ['Auth', 'Categories', 'Materials']);
});

test('bcrypt hashes and verifies passwords', async () => {
    const hash = await generateHash('ClaveSegura123');
    assert.notEqual(hash, 'ClaveSegura123');
    assert.equal(await compareHash('ClaveSegura123', hash), true);
    assert.equal(await compareHash('Incorrecta', hash), false);
});

test('authMiddleware rejects missing/invalid/expired tokens and accepts valid tokens', () => {
    const resMissing = createMockRes();
    authMiddleware({ headers: {} }, resMissing, () => assert.fail('Should not call next'));
    assert.equal(resMissing.statusCode, 401);

    const token = jwt.sign({ id: '507f1f77bcf86cd799439011', name: 'Maria', email: 'm@m.com' }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });
    const reqValid = { headers: { authorization: `Bearer ${token}` } };
    const resValid = createMockRes();
    let nextCalled = false;
    authMiddleware(reqValid, resValid, () => { nextCalled = true; });
    assert.equal(nextCalled, true);
    assert.equal(reqValid.user.email, 'm@m.com');

    const expiredToken = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET_KEY, { expiresIn: '-10s' });
    const resExpired = createMockRes();
    authMiddleware({ headers: { authorization: `Bearer ${expiredToken}` } }, resExpired, () => assert.fail('Should not call next'));
    assert.equal(resExpired.statusCode, 401);
});

test('validation middlewares validate body fields and ObjectId params', () => {
    const mwBody = validateBody({
        titulo: { required: true, type: 'string', minLength: 2 }
    });
    let capturedErr = null;
    mwBody({ body: { titulo: 'A' } }, createMockRes(), (err) => { capturedErr = err; });
    assert.ok(capturedErr instanceof ServerError);
    assert.equal(capturedErr.status, 400);

    let okErr = null;
    mwBody({ body: { titulo: 'Cobre de 1ra' } }, createMockRes(), (err) => { okErr = err; });
    assert.equal(okErr, undefined);

    const mwParam = validateObjectIdParam('material_id');
    let paramErr = null;
    mwParam({ params: { material_id: 'no-es-objectid' } }, createMockRes(), (err) => { paramErr = err; });
    assert.equal(paramErr.status, 400);
});

test('errorHandlerMiddleware handles ServerError, CastError, and generic 500', () => {
    const res1 = createMockRes();
    errorHandlerMiddleware(new ServerError('No autorizado', 403), {}, res1, () => {});
    assert.equal(res1.statusCode, 403);
    assert.equal(res1.body.ok, false);

    const res2 = createMockRes();
    const castErr = new Error('Cast failed');
    castErr.name = 'CastError';
    errorHandlerMiddleware(castErr, {}, res2, () => {});
    assert.equal(res2.statusCode, 400);

    const res3 = createMockRes();
    errorHandlerMiddleware(new Error('Boom'), {}, res3, () => {});
    assert.equal(res3.statusCode, 500);
});

