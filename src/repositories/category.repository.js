import Category from "../models/category.model.js";

class CategoryRepository {
    async create({ nombre, descripcion = '', color = '#24A148', fk_id_usuario }) {
        return await Category.create({
            nombre,
            descripcion,
            color,
            fk_id_usuario
        });
    }

    async getAll(filters = {}) {
        const query = {};
        if (filters.user_id) {
            query.fk_id_usuario = filters.user_id;
        }
        return await Category.find(query)
            .populate('fk_id_usuario', 'nombre')
            .sort({ fecha_creacion: -1 })
            .lean();
    }

    async getById(category_id) {
        return await Category.findById(category_id)
            .populate('fk_id_usuario', 'nombre')
            .lean();
    }

    async getByNameAndUserId(nombre, user_id) {
        const escaped = nombre.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return await Category.findOne({
            fk_id_usuario: user_id,
            nombre: { $regex: `^${escaped}$`, $options: 'i' }
        }).lean();
    }

    async updateById(category_id, update_data) {
        return await Category.findByIdAndUpdate(
            category_id,
            { ...update_data, fecha_actualizacion: new Date() },
            { new: true, runValidators: true }
        )
            .populate('fk_id_usuario', 'nombre')
            .lean();
    }

    async deleteById(category_id) {
        return await Category.findByIdAndDelete(category_id).lean();
    }
}

const category_repository = new CategoryRepository();
export default category_repository;
