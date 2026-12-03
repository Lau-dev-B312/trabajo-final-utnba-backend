import mongoose from "mongoose";

export const INQUIRY_STATUSES = ['pendiente', 'respondida'];

const inquirySchema = new mongoose.Schema(
    {
        fk_id_material: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Material',
            required: true,
            index: true
        },
        fk_id_comprador: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Usuario',
            required: true,
            index: true
        },
        fk_id_vendedor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Usuario',
            required: true,
            index: true
        },
        mensaje: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },
        contacto: {
            type: String,
            default: '',
            trim: true,
            maxlength: 120
        },
        respuesta_vendedor: {
            type: String,
            default: '',
            trim: true,
            maxlength: 500
        },
        estado: {
            type: String,
            enum: INQUIRY_STATUSES,
            default: 'pendiente'
        },
        fecha_creacion: {
            type: Date,
            default: Date.now
        },
        fecha_respuesta: {
            type: Date,
            default: null
        }
    }
);

inquirySchema.index({ fk_id_material: 1, fk_id_comprador: 1 }, { unique: true });

export const INQUIRY_COLLECTION_NAME = 'Consulta';
const Inquiry = mongoose.model(INQUIRY_COLLECTION_NAME, inquirySchema);

export default Inquiry;
