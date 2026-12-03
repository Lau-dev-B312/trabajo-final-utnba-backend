import category_repository from "../repositories/category.repository.js";
import material_repository from "../repositories/material.repository.js";
import ServerError from "../utils/error.util.js";

function assertCategoryOwnership(category, user_id) {
    if (!category) {
        throw new ServerError("Categoria no encontrada", 404);
    }
    const ownerId = category.fk_id_usuario?._id || category.fk_id_usuario;
    if (String(ownerId) !== String(user_id)) {
        throw new ServerError("No tienes permisos sobre esta categoria", 403);
    }
}

export async function getCategories(filters = {}) {
    const [categories, counts] = await Promise.all([
        category_repository.getAll(filters),
        material_repository.countByCategory()
    ]);

    const countsMap = new Map(
        counts.map((item) => [
            String(item._id),
            { total_materiales: item.total, materiales_disponibles: item.disponibles }
        ])
    );

    return categories.map((category) => {
        const stats = countsMap.get(String(category._id)) || {
            total_materiales: 0,
            materiales_disponibles: 0
        };
        return {
            ...category,
            ...stats
        };
    });
}

export async function getCategoryDetail(category_id) {
    const category = await category_repository.getById(category_id);
    if (!category) {
        throw new ServerError("Categoria no encontrada", 404);
    }

    const materials = await material_repository.getByCategoryId(category_id);
    return {
        category,
        materials
    };
}

export async function createCategory(user_id, { nombre, descripcion = '', color = '#24A148' }) {
    const normalizedName = nombre.trim();
    const existing = await category_repository.getByNameAndUserId(normalizedName, user_id);
    if (existing) {
        throw new ServerError("Ya existe una categoria con ese nombre", 409);
    }

    return await category_repository.create({
        nombre: normalizedName,
        descripcion: typeof descripcion === 'string' ? descripcion.trim() : '',
        color: color || '#24A148',
        fk_id_usuario: user_id
    });
}

export async function updateCategory(category_id, user_id, { nombre, descripcion, color }) {
    const category = await category_repository.getById(category_id);
    assertCategoryOwnership(category, user_id);

    const updateData = {};

    if (nombre !== undefined) {
        const normalizedName = nombre.trim();
        const existing = await category_repository.getByNameAndUserId(normalizedName, user_id);
        if (existing && String(existing._id) !== String(category_id)) {
            throw new ServerError("Ya existe otra categoria con ese nombre", 409);
        }
        updateData.nombre = normalizedName;
    }

    if (descripcion !== undefined) {
        updateData.descripcion = typeof descripcion === 'string' ? descripcion.trim() : '';
    }

    if (color !== undefined) {
        updateData.color = color;
    }

    return await category_repository.updateById(category_id, updateData);
}

export async function deleteCategory(category_id, user_id) {
    const category = await category_repository.getById(category_id);
    assertCategoryOwnership(category, user_id);

    const detached_materials_count = await material_repository.clearCategoryFromMaterials(category_id, user_id);
    const category_deleted = await category_repository.deleteById(category_id);

    return {
        category_deleted,
        detached_materials_count
    };
}
