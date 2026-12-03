import ServerError from './error.util.js';

const BLOCKED_WORDS = [
    'puto', 'puta', 'pelotudo', 'pelotuda', 'boludo', 'boluda',
    'forro', 'forra', 'garca', 'cagon', 'cagona', 'mierda',
    'concha', 'pija', 'verga', 'chota', 'ortiva', 'idiota',
    'imbecil', 'estupido', 'estupida', 'tarado', 'tarada',
    'hdp', 'hijodeputa', 'malparido', 'bastardo', 'culo',
    'maricon', 'mogolico', 'retrasado', 'fuck', 'shit', 'bitch', 'asshole'
];

function normalizeText(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

export function containsProfanity(text) {
    const normalized = normalizeText(text);
    const words = normalized.split(/[^a-z0-9]+/).filter(Boolean);
    return words.some((word) => BLOCKED_WORDS.includes(word));
}

export function validateModeratedTitle(title, entityLabel = 'el material') {
    const trimmed = String(title || '').trim();
    if (!trimmed) return;

    if (/\d/.test(trimmed)) {
        throw new ServerError(`El nombre de ${entityLabel} no puede contener números.`, 400);
    }

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s.,-]+$/.test(trimmed)) {
        throw new ServerError(
            `El nombre de ${entityLabel} no puede contener caracteres especiales (solo letras, espacios, puntos, comas o guiones).`,
            400
        );
    }

    if (containsProfanity(trimmed)) {
        throw new ServerError(`El nombre de ${entityLabel} contiene lenguaje inapropiado.`, 400);
    }
}

export function validateModeratedText(text, fieldLabel = 'La descripción') {
    if (!text) return;
    if (containsProfanity(text)) {
        throw new ServerError(`${fieldLabel} contiene lenguaje inapropiado o insultos.`, 400);
    }
}

export function validateMaterialImage(imagenUrl) {
    if (!imagenUrl) return;
    const trimmed = String(imagenUrl).trim();
    if (!trimmed) return;

    const isLocalAsset = trimmed.startsWith('/images/');
    const isHttpUrl = /^https?:\/\/.+/i.test(trimmed);
    const isBase64Image = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed);

    if (!isLocalAsset && !isHttpUrl && !isBase64Image) {
        throw new ServerError(
            'La imagen debe ser una foto subida (JPG, PNG o WebP) o una URL válida.',
            400
        );
    }

    if (isBase64Image && trimmed.length > 350000) {
        throw new ServerError('La imagen es demasiado pesada. Máximo permitido: 250 KB comprimida.', 400);
    }
}
