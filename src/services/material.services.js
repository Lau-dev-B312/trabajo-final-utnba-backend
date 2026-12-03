import mongoose from "mongoose";
import category_repository from "../repositories/category.repository.js";
import material_repository from "../repositories/material.repository.js";
import {
    MATERIAL_CURRENCIES,
    MATERIAL_OPERATIONS,
    MATERIAL_STATUSES
} from "../models/material.model.js";
import ServerError from "../utils/error.util.js";

const DEFAULT_CATEGORIES = [
    {
        key: 'no-ferrosos',
        nombre: 'Metales No Ferrosos',
        descripcion: 'Cobre, bronce, aluminio y plomo de origen industrial o domiciliario.',
        color: '#D97706'
    },
    {
        key: 'ferrosos-equipos',
        nombre: 'Acero y Motores',
        descripcion: 'Acero inoxidable, motores electricos, compresores y transformadores.',
        color: '#475569'
    },
    {
        key: 'especiales',
        nombre: 'Metales Especiales',
        descripcion: 'Tungsteno, widias, titanio, paladio, platino, rodio y catalizadores.',
        color: '#24A148'
    },
    {
        key: 'baterias-electronica',
        nombre: 'Baterias y Electronica',
        descripcion: 'Baterias en desuso, plaquetas electronicas y rezagos informaticos.',
        color: '#0284C7'
    }
];

const DEFAULT_MATERIALS = [
    { nombre: 'Tungsteno', descripcion: 'Insertos, fresas, mechas y herramientas.', categoriaKey: 'especiales', tipo_operacion: 'compra', precio_por_kg: 32000, moneda: 'ARS', stock_kg: 150, imagen_url: '/images/Widias.jpeg' },
    { nombre: 'Cobre', descripcion: 'Cables, caños, virutas y recortes.', categoriaKey: 'no-ferrosos', tipo_operacion: 'compra', precio_por_kg: 11500, moneda: 'ARS', stock_kg: 800, imagen_url: '/images/Cobre.jpeg' },
    { nombre: 'Bronce', descripcion: 'Piezas, virutas y recortes industriales.', categoriaKey: 'no-ferrosos', tipo_operacion: 'compra', precio_por_kg: 7900, moneda: 'ARS', stock_kg: 520, imagen_url: '/images/Bronce.jpeg' },
    { nombre: 'Aluminio', descripcion: 'Chapa, perfil, virutas y piezas de aluminio.', categoriaKey: 'no-ferrosos', tipo_operacion: 'compra', precio_por_kg: 2600, moneda: 'ARS', stock_kg: 1400, imagen_url: '/images/Aluminio.jpeg' },
    { nombre: 'Acero Inoxidable', descripcion: 'Chapas, cañerías, tanques y recortes.', categoriaKey: 'ferrosos-equipos', tipo_operacion: 'compra', precio_por_kg: 1850, moneda: 'ARS', stock_kg: 2200, imagen_url: '/images/Acero inoxidable.jpeg' },
    { nombre: 'Plomo', descripcion: 'Lingotes, caños, placas y contrapesos.', categoriaKey: 'no-ferrosos', tipo_operacion: 'compra', precio_por_kg: 2200, moneda: 'ARS', stock_kg: 900, imagen_url: '/images/plomo.jpeg' },
    { nombre: 'Baterías', descripcion: 'Baterías automotrices y de tracción en desuso.', categoriaKey: 'baterias-electronica', tipo_operacion: 'compra', precio_por_kg: 1400, moneda: 'ARS', stock_kg: 1100, imagen_url: '/images/Baterias.jpeg' },
    { nombre: 'Motores', descripcion: 'Motores eléctricos, compresores y estatores.', categoriaKey: 'ferrosos-equipos', tipo_operacion: 'compra', precio_por_kg: 2100, moneda: 'ARS', stock_kg: 650, imagen_url: '/images/Motores.jpeg' },
    { nombre: 'Transformadores', descripcion: 'Transformadores industriales, cobre y bobinados.', categoriaKey: 'ferrosos-equipos', tipo_operacion: 'compra', precio_por_kg: 3400, moneda: 'ARS', stock_kg: 480, imagen_url: '/images/Transformadores.jpeg' },
    { nombre: 'Titanio', descripcion: 'Ánodos, tuberías, planchas y piezas especiales.', categoriaKey: 'especiales', tipo_operacion: 'venta', precio_por_kg: 14500, moneda: 'ARS', stock_kg: 210, imagen_url: '/images/Titanio.jpeg' },
    { nombre: 'Chatarra Electrónica', descripcion: 'Plaquetas, componentes y rezagos informáticos.', categoriaKey: 'baterias-electronica', tipo_operacion: 'compra', precio_por_kg: 6800, moneda: 'ARS', stock_kg: 390, imagen_url: '/images/chatarra electronica.jpeg' },
    { nombre: 'Metales Especiales', descripcion: 'Paladio, platino, rodio y catalizadores.', categoriaKey: 'especiales', tipo_operacion: 'compra', precio_por_kg: 58000, moneda: 'ARS', stock_kg: 45, imagen_url: '/images/paladio.jpeg' }
];

function assertMaterialOwnership(material, user_id) {
    if (!material) {
        throw new ServerError("Material no encontrado", 404);
    }
    const ownerId = material.fk_id_usuario?._id || material.fk_id_usuario;
    if (String(ownerId) !== String(user_id)) {
        throw new ServerError("No tienes permisos sobre esta publicacion de material", 403);
    }
}

async function resolveCategoryId(categoria_id, user_id) {
    if (categoria_id === undefined) {
        return undefined;
    }
    if (categoria_id === null || categoria_id === '') {
        return null;
    }
    const category = await category_repository.getById(categoria_id);
    if (!category) {
        throw new ServerError("La categoria seleccionada no existe", 404);
    }
    const ownerId = category.fk_id_usuario?._id || category.fk_id_usuario;
    if (String(ownerId) !== String(user_id)) {
        throw new ServerError("No puedes asignar una categoria de otro usuario", 403);
    }
    return category._id;
}

export async function getMaterials(filters = {}) {
    if (filters.tipo_operacion && !MATERIAL_OPERATIONS.includes(filters.tipo_operacion)) {
        throw new ServerError(`Tipo de operacion invalido. Valores permitidos: ${MATERIAL_OPERATIONS.join(', ')}`, 400);
    }
    if (filters.estado && !MATERIAL_STATUSES.includes(filters.estado)) {
        throw new ServerError(`Estado invalido. Valores permitidos: ${MATERIAL_STATUSES.join(', ')}`, 400);
    }
    if (
        filters.categoria_id &&
        filters.categoria_id !== 'sin_categoria' &&
        !mongoose.isValidObjectId(filters.categoria_id)
    ) {
        throw new ServerError("El filtro categoria_id no es un ID valido", 400);
    }

    const materials = await material_repository.getAll(filters);

    const stats = materials.reduce(
        (acc, item) => {
            acc.total += 1;
            if (item.tipo_operacion === 'compra') acc.compra += 1;
            if (item.tipo_operacion === 'venta') acc.venta += 1;
            if (item.estado === 'disponible') acc.disponibles += 1;
            return acc;
        },
        { total: 0, compra: 0, venta: 0, disponibles: 0 }
    );

    return { materials, stats };
}

export async function getMaterialById(material_id) {
    const material = await material_repository.getById(material_id);
    if (!material) {
        throw new ServerError("Material no encontrado", 404);
    }
    return material;
}

export async function createMaterial(user_id, payload) {
    const resolvedCategoryId = await resolveCategoryId(payload.categoria_id, user_id);

    const moneda = payload.moneda || 'ARS';
    if (!MATERIAL_CURRENCIES.includes(moneda)) {
        throw new ServerError(`Moneda invalida. Valores permitidos: ${MATERIAL_CURRENCIES.join(', ')}`, 400);
    }

    return await material_repository.create({
        nombre: payload.nombre.trim(),
        descripcion: typeof payload.descripcion === 'string' ? payload.descripcion.trim() : '',
        tipo_operacion: payload.tipo_operacion || 'compra',
        precio_por_kg: payload.precio_por_kg !== undefined ? Number(payload.precio_por_kg) : 0,
        moneda,
        stock_kg: payload.stock_kg !== undefined ? Number(payload.stock_kg) : 0,
        estado: payload.estado || 'disponible',
        imagen_url: typeof payload.imagen_url === 'string' ? payload.imagen_url.trim() : '',
        fk_id_categoria: resolvedCategoryId ?? null,
        fk_id_usuario: user_id
    });
}

export async function updateMaterial(material_id, user_id, payload) {
    const existingMaterial = await material_repository.getById(material_id);
    assertMaterialOwnership(existingMaterial, user_id);

    const updateData = {};

    if (payload.nombre !== undefined) {
        updateData.nombre = payload.nombre.trim();
    }
    if (payload.descripcion !== undefined) {
        updateData.descripcion = typeof payload.descripcion === 'string' ? payload.descripcion.trim() : '';
    }
    if (payload.tipo_operacion !== undefined) {
        updateData.tipo_operacion = payload.tipo_operacion;
    }
    if (payload.precio_por_kg !== undefined) {
        updateData.precio_por_kg = Number(payload.precio_por_kg);
    }
    if (payload.moneda !== undefined) {
        updateData.moneda = payload.moneda;
    }
    if (payload.stock_kg !== undefined) {
        updateData.stock_kg = Number(payload.stock_kg);
    }
    if (payload.estado !== undefined) {
        updateData.estado = payload.estado;
    }
    if (payload.imagen_url !== undefined) {
        updateData.imagen_url = typeof payload.imagen_url === 'string' ? payload.imagen_url.trim() : '';
    }
    if (payload.categoria_id !== undefined) {
        updateData.fk_id_categoria = await resolveCategoryId(payload.categoria_id, user_id);
    }

    return await material_repository.updateById(material_id, updateData);
}

export async function deleteMaterial(material_id, user_id) {
    const existingMaterial = await material_repository.getById(material_id);
    assertMaterialOwnership(existingMaterial, user_id);

    return await material_repository.deleteById(material_id);
}

export async function seedDefaultCatalogForUser(user_id) {
    const categoryIdByKey = new Map();
    let createdCategories = 0;
    let createdMaterials = 0;

    for (const catDef of DEFAULT_CATEGORIES) {
        let cat = await category_repository.getByNameAndUserId(catDef.nombre, user_id);
        if (!cat) {
            cat = await category_repository.create({
                nombre: catDef.nombre,
                descripcion: catDef.descripcion,
                color: catDef.color,
                fk_id_usuario: user_id
            });
            createdCategories += 1;
        }
        categoryIdByKey.set(catDef.key, cat._id);
    }

    for (const matDef of DEFAULT_MATERIALS) {
        const existingMat = await material_repository.getByNameAndUserId(matDef.nombre, user_id);
        if (!existingMat) {
            await material_repository.create({
                nombre: matDef.nombre,
                descripcion: matDef.descripcion,
                tipo_operacion: matDef.tipo_operacion,
                precio_por_kg: matDef.precio_por_kg,
                moneda: matDef.moneda,
                stock_kg: matDef.stock_kg,
                estado: 'disponible',
                imagen_url: matDef.imagen_url,
                fk_id_categoria: categoryIdByKey.get(matDef.categoriaKey) || null,
                fk_id_usuario: user_id
            });
            createdMaterials += 1;
        }
    }

    return {
        createdCategories,
        createdMaterials
    };
}

