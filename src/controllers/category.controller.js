import * as category_services from "../services/category.services.js";

export async function getCategories(request, response) {
    const { mine } = request.query;
    const filters = {};
    if (mine === 'true' && request.user?.id) {
        filters.user_id = request.user.id;
    }

    const categories = await category_services.getCategories(filters);

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Categorias obtenidas correctamente",
        data: {
            categories
        }
    });
}

export async function getCategoryById(request, response) {
    const { category_id } = request.params;
    const { category, materials } = await category_services.getCategoryDetail(category_id);

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Categoria obtenida correctamente",
        data: {
            category,
            materials
        }
    });
}

export async function createCategory(request, response) {
    const { nombre, descripcion, color } = request.body;
    const category = await category_services.createCategory(request.user.id, {
        nombre,
        descripcion,
        color
    });

    return response.status(201).send({
        ok: true,
        status: 201,
        message: "Categoria creada correctamente",
        data: {
            category
        }
    });
}

export async function updateCategory(request, response) {
    const { category_id } = request.params;
    const { nombre, descripcion, color } = request.body;

    const category = await category_services.updateCategory(category_id, request.user.id, {
        nombre,
        descripcion,
        color
    });

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Categoria actualizada correctamente",
        data: {
            category
        }
    });
}

export async function deleteCategory(request, response) {
    const { category_id } = request.params;
    const { category_deleted, detached_materials_count } = await category_services.deleteCategory(
        category_id,
        request.user.id
    );

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Categoria eliminada correctamente",
        data: {
            category_deleted,
            detached_materials_count
        }
    });
}
