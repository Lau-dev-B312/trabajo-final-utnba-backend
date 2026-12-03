import * as material_services from "../services/material.services.js";

export async function getMaterials(request, response) {
    const { tipo_operacion, estado, categoria_id, search, mine } = request.query;

    const filters = {
        tipo_operacion,
        estado,
        categoria_id,
        search
    };

    if (mine === 'true' && request.user?.id) {
        filters.user_id = request.user.id;
    }

    const { materials, stats } = await material_services.getMaterials(filters);

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Materiales obtenidos correctamente",
        data: {
            materials,
            stats
        }
    });
}

export async function getMaterialById(request, response) {
    const { material_id } = request.params;
    const material = await material_services.getMaterialById(material_id);

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Material obtenido correctamente",
        data: {
            material
        }
    });
}

export async function createMaterial(request, response) {
    const {
        nombre,
        descripcion,
        tipo_operacion,
        precio_por_kg,
        moneda,
        stock_kg,
        estado,
        imagen_url,
        categoria_id
    } = request.body;

    const material = await material_services.createMaterial(request.user.id, {
        nombre,
        descripcion,
        tipo_operacion,
        precio_por_kg,
        moneda,
        stock_kg,
        estado,
        imagen_url,
        categoria_id
    });

    return response.status(201).send({
        ok: true,
        status: 201,
        message: "Material creado correctamente",
        data: {
            material
        }
    });
}

export async function updateMaterial(request, response) {
    const { material_id } = request.params;
    const {
        nombre,
        descripcion,
        tipo_operacion,
        precio_por_kg,
        moneda,
        stock_kg,
        estado,
        imagen_url,
        categoria_id
    } = request.body;

    const material = await material_services.updateMaterial(material_id, request.user.id, {
        nombre,
        descripcion,
        tipo_operacion,
        precio_por_kg,
        moneda,
        stock_kg,
        estado,
        imagen_url,
        categoria_id
    });

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Material actualizado correctamente",
        data: {
            material
        }
    });
}

export async function deleteMaterial(request, response) {
    const { material_id } = request.params;
    const material_deleted = await material_services.deleteMaterial(material_id, request.user.id);

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Material eliminado correctamente",
        data: {
            material_deleted
        }
    });
}

export async function seedDefaultCatalog(request, response) {
    const result = await material_services.seedDefaultCatalogForUser(request.user.id);

    return response.status(201).send({
        ok: true,
        status: 201,
        message: `Catalogo base procesado: ${result.createdCategories} categoria(s) y ${result.createdMaterials} material(es) agregados`,
        data: result
    });
}

