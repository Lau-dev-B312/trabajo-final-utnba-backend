import mongoose from "mongoose";

export const MATERIAL_OPERATIONS = ['compra', 'venta'];
export const MATERIAL_CURRENCIES = ['ARS', 'USD'];
export const MATERIAL_STATUSES = ['disponible', 'pausado', 'agotado'];

const materialSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        descripcion: {
            type: String,
            default: '',
            trim: true,
            maxlength: 1000
        },
        tipo_operacion: {
            type: String,
            enum: MATERIAL_OPERATIONS,
            default: 'compra'
        },
        precio_por_kg: {
            type: Number,
            default: 0,
            min: 0
        },
        moneda: {
            type: String,
            enum: MATERIAL_CURRENCIES,
            default: 'ARS'
        },
        stock_kg: {
            type: Number,
            default: 0,
            min: 0
        },
        estado: {
            type: String,
            enum: MATERIAL_STATUSES,
            default: 'disponible'
        },
        imagen_url: {
            type: String,
            default: '',
            trim: true,
            maxlength: 350000
        },
        fk_id_categoria: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Categoria',
            default: null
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

export const MATERIAL_COLLECTION_NAME = 'Material';
const Material = mongoose.model(MATERIAL_COLLECTION_NAME, materialSchema);

export default Material;

