import ENVIRONMENT from "../config/environment.config.js"
import mailer_transporter from "../config/mailer.config.js"
import user_repository from "../repositories/user.repository.js"
import { compareHash, generateHash } from "../utils/bcrypt.util.js"
import ServerError from "../utils/error.util.js"
import { verificationEmailTemplate, resetPasswordEmailTemplate } from "../utils/email-templates.js"
import jwt from 'jsonwebtoken'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateEmail(email) {
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        throw new ServerError('Email is incorrect', 400)
    }
}

async function sendVerificationEmailTo(email) {
    const verification_email_token = jwt.sign(
        {
            email: email
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: '7d'
        }
    )

    const verification_email_url =
        ENVIRONMENT.URL_FRONTEND +
        '/verify-email?verification_token=' +
        verification_email_token

    await mailer_transporter.sendMail({
        to: email,
        from: ENVIRONMENT.GMAIL_USER || ENVIRONMENT.SMTP_USER,
        subject: "Verifica tu cuenta - Metales Reciclaje",
        html: verificationEmailTemplate(verification_email_url)
    })
}

async function sendPasswordResetEmailTo(email) {
    const reset_password_token = jwt.sign(
        {
            email: email,
            purpose: 'password_reset'
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: '1h'
        }
    )

    const reset_password_url =
        ENVIRONMENT.URL_FRONTEND +
        '/reset-password?reset_token=' +
        reset_password_token

    await mailer_transporter.sendMail({
        to: email,
        from: ENVIRONMENT.GMAIL_USER || ENVIRONMENT.SMTP_USER,
        subject: "Restablece tu contraseña - Metales Reciclaje",
        html: resetPasswordEmailTemplate(reset_password_url)
    })
}

export async function registerUser(username, email, password) {
    if (!username || !email || !password) {
        throw new ServerError("Email, password and username is required", 400)
    }

    const normalizedEmail = email.toLowerCase().trim()
    const normalizedUsername = username.trim()

    validateEmail(normalizedEmail)

    const user_already_exist = await user_repository.getByEmail(normalizedEmail)
    if (user_already_exist) {
        throw new ServerError('Email is already used', 400)
    }

    const password_hash = await generateHash(password)

    const createdUser = await user_repository.create(normalizedUsername, normalizedEmail, password_hash)

    try {
        await sendVerificationEmailTo(normalizedEmail)
    } catch (error) {
        console.error('[Register - Error enviando email de verificacion]:', error)
        await user_repository.deleteById(createdUser._id)
        throw new ServerError('No se pudo enviar el correo de verificacion. Revisa la configuracion de Gmail/SMTP e intenta nuevamente.', 502)
    }
}

export async function loginUser(email, password) {
    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
        throw new ServerError("Email and password are required", 400)
    }

    const normalizedEmail = email.toLowerCase().trim()
    validateEmail(normalizedEmail)

    const user = await user_repository.getByEmail(normalizedEmail)
    if (!user) {
        throw new ServerError("Invalid email or password", 401)
    }

    const isPasswordValid = await compareHash(password, user.password)
    if (!isPasswordValid) {
        throw new ServerError("Invalid email or password", 401)
    }

    if (!user.activo) {
        throw new ServerError('Usuario desactivado de la plataforma', 403)
    }

    if (!user.email_verificado) {
        throw new ServerError('Email no verificado', 403)
    }

    const auth_token = jwt.sign(
        {
            id: user._id,
            name: user.nombre,
            email: user.email
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        {
            expiresIn: ENVIRONMENT.JWT_EXPIRES_IN || '24h'
        }
    )

    return {
        auth_token,
        user: {
            id: user._id,
            nombre: user.nombre,
            email: user.email
        }
    }
}

export async function verifyUserEmail(verification_token) {
    if (!verification_token) {
        throw new ServerError('Token de verificacion requerido', 400)
    }

    let token_payload
    try {
        token_payload = jwt.verify(verification_token, ENVIRONMENT.JWT_SECRET_KEY)
    }
    catch (error) {
        throw new ServerError('El token de verificacion es invalido o expiro', 400)
    }

    const user_found = await user_repository.getByEmail(token_payload.email)
    if (!user_found) {
        throw new ServerError('Usuario no encontrado', 404)
    }

    if (!user_found.activo) {
        throw new ServerError('Usuario esta desactivado de la plataforma, contactate con soporte si consideras que esto es un error', 403)
    }

    if (user_found.email_verificado) {
        throw new ServerError('Ya estas verificado', 400)
    }

    await user_repository.updateById(user_found._id, {
        email_verificado: true
    })
}

export async function resendVerificationEmail(email) {
    const normalizedEmail = typeof email === 'string' ? email.toLowerCase().trim() : email
    validateEmail(normalizedEmail)

    const user_found = await user_repository.getByEmail(normalizedEmail)

    if (user_found && user_found.activo && !user_found.email_verificado) {
        await sendVerificationEmailTo(normalizedEmail)
    }
}

export async function forgotPassword(email) {
    const normalizedEmail = typeof email === 'string' ? email.toLowerCase().trim() : email
    validateEmail(normalizedEmail)

    const user_found = await user_repository.getByEmail(normalizedEmail)

    if (user_found && user_found.activo) {
        await sendPasswordResetEmailTo(normalizedEmail)
    }
}

export async function resetPassword(reset_token, password) {
    if (!reset_token || typeof reset_token !== 'string') {
        throw new ServerError('Token de restablecimiento requerido', 400)
    }

    if (!password || typeof password !== 'string') {
        throw new ServerError('La nueva contrasena es requerida', 400)
    }

    let token_payload
    try {
        token_payload = jwt.verify(reset_token, ENVIRONMENT.JWT_SECRET_KEY)
    }
    catch (error) {
        throw new ServerError('El token de restablecimiento es invalido o expiro', 400)
    }

    if (token_payload.purpose !== 'password_reset') {
        throw new ServerError('El token de restablecimiento es invalido', 400)
    }

    const user_found = await user_repository.getByEmail(token_payload.email)
    if (!user_found) {
        throw new ServerError('Usuario no encontrado', 404)
    }

    if (!user_found.activo) {
        throw new ServerError('Usuario esta desactivado de la plataforma, contactate con soporte si consideras que esto es un error', 403)
    }

    const password_hash = await generateHash(password)

    await user_repository.updateById(user_found._id, {
        password: password_hash
    })
}

export async function getUserProfile(user_id) {
    const user = await user_repository.getById(user_id)
    if (!user) {
        throw new ServerError('Usuario no encontrado', 404)
    }
    return user
}
