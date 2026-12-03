import inquiry_repository from "../repositories/inquiry.repository.js";
import material_repository from "../repositories/material.repository.js";
import ServerError from "../utils/error.util.js";
import { validateModeratedText } from "../utils/moderation.util.js";

export async function getInquiriesForMaterial(material_id, user_id) {
    const material = await material_repository.getById(material_id);
    if (!material) {
        throw new ServerError("Publicación de material no encontrada", 404);
    }

    const sellerId = material.fk_id_usuario?._id || material.fk_id_usuario;
    const isOwner = String(sellerId) === String(user_id);

    if (isOwner) {
        const inquiries = await inquiry_repository.getByMaterialId(material_id);
        return { isOwner: true, inquiries, myInquiry: null };
    }

    const myInquiry = await inquiry_repository.findByMaterialAndBuyer(material_id, user_id);
    return { isOwner: false, inquiries: [], myInquiry };
}

export async function createMaterialInquiry(material_id, buyer_id, { mensaje, contacto = '' }) {
    const material = await material_repository.getById(material_id);
    if (!material) {
        throw new ServerError("Publicación de material no encontrada", 404);
    }

    const sellerId = material.fk_id_usuario?._id || material.fk_id_usuario;
    if (String(sellerId) === String(buyer_id)) {
        throw new ServerError("No podés enviar una consulta sobre tu propia publicación", 400);
    }

    const cleanMensaje = String(mensaje || '').trim();
    if (cleanMensaje.length < 4) {
        throw new ServerError("El mensaje debe tener al menos 4 caracteres", 400);
    }
    validateModeratedText(cleanMensaje, 'El mensaje');
    validateModeratedText(contacto, 'El dato de contacto');

    const existing = await inquiry_repository.findByMaterialAndBuyer(material_id, buyer_id);
    if (existing) {
        return { inquiry: existing, alreadyExists: true };
    }

    const inquiry = await inquiry_repository.create({
        fk_id_material: material_id,
        fk_id_comprador: buyer_id,
        fk_id_vendedor: sellerId,
        mensaje: cleanMensaje,
        contacto: typeof contacto === 'string' ? contacto.trim() : ''
    });

    return { inquiry, alreadyExists: false };
}

export async function replyToMaterialInquiry(material_id, inquiry_id, seller_id, { respuesta_vendedor }) {
    const material = await material_repository.getById(material_id);
    if (!material) {
        throw new ServerError("Publicación de material no encontrada", 404);
    }

    const ownerId = material.fk_id_usuario?._id || material.fk_id_usuario;
    if (String(ownerId) !== String(seller_id)) {
        throw new ServerError("Solo el vendedor puede responder consultas de esta publicación", 403);
    }

    const inquiry = await inquiry_repository.getById(inquiry_id);
    if (!inquiry || String(inquiry.fk_id_material) !== String(material_id)) {
        throw new ServerError("Consulta no encontrada para esta publicación", 404);
    }

    const cleanReply = String(respuesta_vendedor || '').trim();
    if (cleanReply.length < 2) {
        throw new ServerError("La respuesta debe tener al menos 2 caracteres", 400);
    }
    validateModeratedText(cleanReply, 'La respuesta');

    return await inquiry_repository.replyById(inquiry_id, cleanReply);
}
