import Inquiry from "../models/inquiry.model.js";

class InquiryRepository {
    async create({
        fk_id_material,
        fk_id_comprador,
        fk_id_vendedor,
        mensaje,
        contacto = ''
    }) {
        const created = await Inquiry.create({
            fk_id_material,
            fk_id_comprador,
            fk_id_vendedor,
            mensaje,
            contacto
        });

        return await Inquiry.findById(created._id)
            .populate('fk_id_comprador', 'nombre email')
            .populate('fk_id_vendedor', 'nombre email')
            .lean();
    }

    async findByMaterialAndBuyer(material_id, buyer_id) {
        return await Inquiry.findOne({
            fk_id_material: material_id,
            fk_id_comprador: buyer_id
        })
            .populate('fk_id_comprador', 'nombre email')
            .populate('fk_id_vendedor', 'nombre email')
            .lean();
    }

    async getByMaterialId(material_id) {
        return await Inquiry.find({ fk_id_material: material_id })
            .populate('fk_id_comprador', 'nombre email')
            .populate('fk_id_vendedor', 'nombre email')
            .sort({ fecha_creacion: -1 })
            .lean();
    }

    async getById(inquiry_id) {
        return await Inquiry.findById(inquiry_id)
            .populate('fk_id_comprador', 'nombre email')
            .populate('fk_id_vendedor', 'nombre email')
            .lean();
    }

    async replyById(inquiry_id, respuesta_vendedor) {
        return await Inquiry.findByIdAndUpdate(
            inquiry_id,
            {
                respuesta_vendedor,
                estado: 'respondida',
                fecha_respuesta: new Date()
            },
            { new: true, runValidators: true }
        )
            .populate('fk_id_comprador', 'nombre email')
            .populate('fk_id_vendedor', 'nombre email')
            .lean();
    }
}

const inquiry_repository = new InquiryRepository();
export default inquiry_repository;
