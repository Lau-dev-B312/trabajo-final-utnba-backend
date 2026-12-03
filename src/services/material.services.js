import mongoose from "mongoose";
import category_repository from "../repositories/category.repository.js";
import material_repository from "../repositories/material.repository.js";
import {
    MATERIAL_CURRENCIES,
    MATERIAL_OPERATIONS,
    MATERIAL_STATUSES
} from "../models/material.model.js";
import ServerError from "../utils/error.util.js";
import {
    validateMaterialImage,
    validateModeratedText,
    validateModeratedTitle
} from "../utils/moderation.util.js";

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
    validateModeratedTitle(payload.nombre, 'el material');
    validateModeratedText(payload.descripcion, 'La descripción');
    validateMaterialImage(payload.imagen_url);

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
        validateModeratedTitle(payload.nombre, 'el material');
        updateData.nombre = payload.nombre.trim();
    }
    if (payload.descripcion !== undefined) {
        validateModeratedText(payload.descripcion, 'La descripción');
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
        validateMaterialImage(payload.imagen_url);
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

