import Material from "../models/material.model.js";

class MaterialRepository {
    async create({
        nombre,
        descripcion = '',
        tipo_operacion = 'compra',
        precio_por_kg = 0,
        moneda = 'ARS',
        stock_kg = 0,
        estado = 'disponible',
        imagen_url = '',
        fk_id_categoria = null,
        fk_id_usuario
    }) {
        const created = await Material.create({
            nombre,
            descripcion,
            tipo_operacion,
            precio_por_kg,
            moneda,
            stock_kg,
            estado,
            imagen_url,
            fk_id_categoria,
            fk_id_usuario
        });

        return await Material.findById(created._id)
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre')
            .lean();
    }

    async getAll(filters = {}) {
        const query = {};

        if (filters.user_id) {
            query.fk_id_usuario = filters.user_id;
        }
        if (filters.tipo_operacion) {
            query.tipo_operacion = filters.tipo_operacion;
        }
        if (filters.estado) {
            query.estado = filters.estado;
        }
        if (filters.categoria_id === 'sin_categoria') {
            query.fk_id_categoria = null;
        } else if (filters.categoria_id) {
            query.fk_id_categoria = filters.categoria_id;
        }
        if (filters.search) {
            const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { nombre: { $regex: escaped, $options: 'i' } },
                { descripcion: { $regex: escaped, $options: 'i' } }
            ];
        }

        return await Material.find(query)
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre')
            .sort({ fecha_creacion: -1 })
            .lean();
    }

    async getById(material_id) {
        return await Material.findById(material_id)
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre')
            .lean();
    }

    async getByCategoryId(category_id) {
        return await Material.find({ fk_id_categoria: category_id })
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre')
            .sort({ fecha_creacion: -1 })
            .lean();
    }

    async getByNameAndUserId(nombre, user_id) {
        const escaped = nombre.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return await Material.findOne({
            fk_id_usuario: user_id,
            nombre: { $regex: `^${escaped}$`, $options: 'i' }
        }).lean();
    }

    async countByCategory() {
        return await Material.aggregate([
            {
                $match: {
                    fk_id_categoria: { $ne: null }
                }
            },
            {
                $group: {
                    _id: '$fk_id_categoria',
                    total: { $sum: 1 },
                    disponibles: {
                        $sum: { $cond: [{ $eq: ['$estado', 'disponible'] }, 1, 0] }
                    }
                }
            }
        ]);
    }

    async updateById(material_id, update_data) {
        return await Material.findByIdAndUpdate(
            material_id,
            { ...update_data, fecha_actualizacion: new Date() },
            { new: true, runValidators: true }
        )
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre')
            .lean();
    }

    async clearCategoryFromMaterials(category_id, user_id) {
        const result = await Material.updateMany(
            { fk_id_categoria: category_id, fk_id_usuario: user_id },
            { fk_id_categoria: null, fecha_actualizacion: new Date() }
        );
        return result.modifiedCount || 0;
    }

    async deleteById(material_id) {
        return await Material.findByIdAndDelete(material_id)
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre')
            .lean();
    }
}

const material_repository = new MaterialRepository();
export default material_repository;

