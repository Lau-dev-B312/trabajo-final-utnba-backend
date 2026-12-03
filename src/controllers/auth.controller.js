/*
El controller es la capa HTTP: lee lo que llega en el request,
delega la logica de negocio a la capa de servicios
y arma la response para el cliente.
*/

import * as auth_services from "../services/auth.services.js"

export async function register(request, response) {
    const { username, name, email, password } = request.body

    await auth_services.registerUser(username || name, email, password)

    return response.status(201).send({
        ok: true,
        status: 201,
        message: "User registered successfully"
    })
}

export async function login(request, response) {
    const { email, password } = request.body

    const { auth_token, user } = await auth_services.loginUser(email, password)

    return response.status(200).send({
        ok: true,
        message: "You have logged in successfully",
        status: 200,
        data: {
            auth_token,
            user
        }
    })
}

export async function verifyEmail(request, response) {
    const { verification_token } = request.query

    await auth_services.verifyUserEmail(verification_token)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Usuario verificado exitosamente'
    })
}

export async function resendVerificationEmail(request, response) {
    const { email } = request.params

    await auth_services.resendVerificationEmail(email)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Se enviara un mail con los pasos para verificar en caso de que esta cuenta sea real'
    })
}

export async function forgotPassword(request, response) {
    const { email } = request.body

    await auth_services.forgotPassword(email)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Se enviara un mail con los pasos para restablecer la contrasena en caso de que esta cuenta sea real'
    })
}

export async function resetPassword(request, response) {
    const { reset_token, password } = request.body

    await auth_services.resetPassword(reset_token, password)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Contrasena restablecida exitosamente, ya podes iniciar sesion con tu nueva contrasena'
    })
}

export async function getMe(request, response) {
    const user = await auth_services.getUserProfile(request.user.id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Perfil obtenido correctamente',
        data: {
            user
        }
    })
}
