import * as inquiry_services from "../services/inquiry.services.js";

export async function getMaterialInquiries(request, response) {
    const { material_id } = request.params;
    const result = await inquiry_services.getInquiriesForMaterial(material_id, request.user.id);

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Consultas obtenidas correctamente",
        data: result
    });
}

export async function createMaterialInquiry(request, response) {
    const { material_id } = request.params;
    const { mensaje, contacto } = request.body;

    const { inquiry, alreadyExists } = await inquiry_services.createMaterialInquiry(
        material_id,
        request.user.id,
        { mensaje, contacto }
    );

    return response.status(alreadyExists ? 200 : 201).send({
        ok: true,
        status: alreadyExists ? 200 : 201,
        message: alreadyExists
            ? "Ya habías registrado tu interés en esta publicación"
            : "Interés y mensaje enviados al vendedor",
        data: {
            inquiry,
            alreadyExists
        }
    });
}

export async function replyMaterialInquiry(request, response) {
    const { material_id, inquiry_id } = request.params;
    const { respuesta_vendedor } = request.body;

    const inquiry = await inquiry_services.replyToMaterialInquiry(
        material_id,
        inquiry_id,
        request.user.id,
        { respuesta_vendedor }
    );

    return response.status(200).send({
        ok: true,
        status: 200,
        message: "Respuesta enviada al interesado",
        data: {
            inquiry
        }
    });
}
