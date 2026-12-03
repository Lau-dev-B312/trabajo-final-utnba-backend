import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50
        },
        descripcion: {
            type: String,
            default: '',
            trim: true,
            maxlength: 200
        },
        color: {
            type: String,
            default: '#4F46E5',
            match: /^#[0-9A-Fa-f]{6}$/
        },
        fk_id_usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Usuario',
            required: true,
            index: true
        },
        fecha_creacion: {
            type: Date,
            default: Date.now
        },
        fecha_actualizacion: {
            type: Date,
            default: Date.now
        }
    }
);

export const CATEGORY_COLLECTION_NAME = 'Categoria';
const Category = mongoose.model(CATEGORY_COLLECTION_NAME, categorySchema);

export default Category;

