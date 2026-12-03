import mongoose from "mongoose";
import ServerError from "../utils/error.util.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

/**
 * Middleware factory para validar que un parametro de ruta sea un ObjectId valido de MongoDB.
 */
export function validateObjectIdParam(paramName) {
    return function (request, response, next) {
        const value = request.params[paramName];
        if (!value || !mongoose.isValidObjectId(value)) {
            return next(new ServerError(`El parametro '${paramName}' no es un ID valido`, 400));
        }
        next();
    };
}

function validateFieldValue(field, value, rules) {
    if (rules.type === 'string') {
        if (typeof value !== 'string') {
            return `El campo '${field}' debe ser texto`;
        }
        const trimmed = value.trim();
        if (rules.required && trimmed.length === 0) {
            return `El campo '${field}' es requerido`;
        }
        if (rules.minLength && trimmed.length > 0 && trimmed.length < rules.minLength) {
            return `El campo '${field}' debe tener al menos ${rules.minLength} caracteres`;
        }
        if (rules.maxLength && trimmed.length > rules.maxLength) {
            return `El campo '${field}' no puede superar los ${rules.maxLength} caracteres`;
        }
        if (rules.pattern && trimmed.length > 0 && !rules.pattern.test(trimmed)) {
            return rules.patternMessage || `El campo '${field}' tiene un formato invalido`;
        }
        if (rules.enum && !rules.enum.includes(trimmed)) {
            return `El campo '${field}' debe ser uno de: ${rules.enum.join(', ')}`;
        }
    } else if (rules.type === 'number') {
        const num = typeof value === 'number' ? value : Number(value);
        if (value === '' || typeof value === 'boolean' || Number.isNaN(num) || !Number.isFinite(num)) {
            return `El campo '${field}' debe ser un numero valido`;
        }
        if (rules.min !== undefined && num < rules.min) {
            return `El campo '${field}' no puede ser menor a ${rules.min}`;
        }
        if (rules.max !== undefined && num > rules.max) {
            return `El campo '${field}' no puede ser mayor a ${rules.max}`;
        }
    } else if (rules.type === 'email') {
        if (typeof value !== 'string' || !EMAIL_REGEX.test(value.trim())) {
            return `El campo '${field}' debe ser un email valido`;
        }
    } else if (rules.type === 'hexColor') {
        if (typeof value !== 'string' || !HEX_COLOR_REGEX.test(value.trim())) {
            return `El campo '${field}' debe ser un color hexadecimal valido (ej: #24A148)`;
        }
    } else if (rules.type === 'objectId') {
        if (value !== null && value !== '' && (typeof value !== 'string' || !mongoose.isValidObjectId(value))) {
            return `El campo '${field}' debe ser un ID valido`;
        }
    } else if (rules.type === 'date') {
        if (value !== null && value !== '') {
            const parsed = new Date(value);
            if (Number.isNaN(parsed.getTime())) {
                return `El campo '${field}' debe ser una fecha valida`;
            }
        }
    }
    return null;
}

/**
 * Middleware factory de validacion de input para req.body.
 */
export function validateBody(schema, options = {}) {
    return function (request, response, next) {
        const body = request.body;
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            return next(new ServerError('El cuerpo de la peticion debe ser un objeto JSON valido', 400));
        }

        if (options.requireAtLeastOneField && Object.keys(body).length === 0) {
            return next(new ServerError('Debes enviar al menos un campo para actualizar', 400));
        }

        for (const [field, rules] of Object.entries(schema)) {
            let value = body[field];

            if ((value === undefined || value === null || value === '') && Array.isArray(rules.aliases)) {
                for (const alias of rules.aliases) {
                    if (body[alias] !== undefined && body[alias] !== null && body[alias] !== '') {
                        value = body[alias];
                        break;
                    }
                }
            }

            const isMissing = value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

            if (isMissing) {
                if (rules.required && !options.isPartial) {
                    return next(new ServerError(rules.requiredMessage || `El campo '${field}' es requerido`, 400));
                }
                continue;
            }

            const errorMsg = validateFieldValue(field, value, rules);
            if (errorMsg) {
                return next(new ServerError(errorMsg, 400));
            }
        }

        next();
    };
}
