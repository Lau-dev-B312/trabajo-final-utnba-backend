/*
Templates HTML de los correos electronicos enviados con Nodemailer.
Usan tablas y estilos inline por compatibilidad con Gmail y Outlook.
*/

export function verificationEmailTemplate(verification_email_url) {
    return `
        <!DOCTYPE html>
        <html>
            <body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: Arial, Helvetica, sans-serif;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f5f7; padding: 32px 16px;">
                    <tr>
                        <td align="center">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px;">
                                <tr>
                                    <td align="center" style="padding-bottom: 20px;">
                                        <span style="display: inline-block; background-color: #25272a; color: #ffffff; font-weight: bold; font-size: 18px; padding: 10px 20px; border-radius: 10px; border-bottom: 3px solid #24a148;">
                                            Metales Reciclaje · Compra y Venta de Metales
                                        </span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="background-color: #ffffff; border-radius: 12px; padding: 40px 32px; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
                                        <h1 style="margin: 0 0 12px 0; font-size: 22px; color: #111418; text-align: center;">
                                            Bienvenido a Metales Reciclaje
                                        </h1>
                                        <p style="margin: 0 0 24px 0; font-size: 15px; color: #4b525d; line-height: 1.6; text-align: center;">
                                            Necesitamos verificar tu correo electronico para activar tu cuenta y permitirte gestionar materiales y categorias.
                                            Hace click en el boton de abajo para confirmar tu registro.
                                        </p>
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center">
                                                    <a
                                                        href="${verification_email_url}"
                                                        style="display: inline-block; background-color: #24a148; color: #ffffff; font-size: 16px; font-weight: bold; text-decoration: none; padding: 14px 36px; border-radius: 8px;"
                                                    >
                                                        Verificar mi cuenta
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                        <p style="margin: 28px 0 0 0; font-size: 13px; color: #71717a; line-height: 1.6; text-align: center;">
                                            Si el boton no funciona, copia y pega este link en tu navegador:
                                            <br />
                                            <a href="${verification_email_url}" style="color: #24a148; word-break: break-all;">
                                                ${verification_email_url}
                                            </a>
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding-top: 16px;">
                                        <p style="margin: 0; font-size: 12px; color: #9ca3af; line-height: 1.6; text-align: center;">
                                            Este link de verificacion vence en 7 dias. Si no creaste esta cuenta, podes ignorar este mensaje.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
        </html>
    `
}

export function resetPasswordEmailTemplate(reset_password_url) {
    return `
        <!DOCTYPE html>
        <html>
            <body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: Arial, Helvetica, sans-serif;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f5f7; padding: 32px 16px;">
                    <tr>
                        <td align="center">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px;">
                                <tr>
                                    <td align="center" style="padding-bottom: 20px;">
                                        <span style="display: inline-block; background-color: #25272a; color: #ffffff; font-weight: bold; font-size: 18px; padding: 10px 20px; border-radius: 10px; border-bottom: 3px solid #24a148;">
                                            Metales Reciclaje · Compra y Venta de Metales
                                        </span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="background-color: #ffffff; border-radius: 12px; padding: 40px 32px; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
                                        <h1 style="margin: 0 0 12px 0; font-size: 22px; color: #111418; text-align: center;">
                                            Restablece tu contrasena
                                        </h1>
                                        <p style="margin: 0 0 24px 0; font-size: 15px; color: #4b525d; line-height: 1.6; text-align: center;">
                                            Recibimos una solicitud para restablecer la contrasena de tu cuenta.
                                            Hace click en el boton de abajo para elegir una nueva contrasena.
                                        </p>
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center">
                                                    <a
                                                        href="${reset_password_url}"
                                                        style="display: inline-block; background-color: #24a148; color: #ffffff; font-size: 16px; font-weight: bold; text-decoration: none; padding: 14px 36px; border-radius: 8px;"
                                                    >
                                                        Restablecer mi contrasena
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                        <p style="margin: 28px 0 0 0; font-size: 13px; color: #71717a; line-height: 1.6; text-align: center;">
                                            Si el boton no funciona, copia y pega este link en tu navegador:
                                            <br />
                                            <a href="${reset_password_url}" style="color: #24a148; word-break: break-all;">
                                                ${reset_password_url}
                                            </a>
                                        </p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding-top: 16px;">
                                        <p style="margin: 0; font-size: 12px; color: #9ca3af; line-height: 1.6; text-align: center;">
                                            Este link vence en 1 hora. Si no pediste restablecer tu contrasena, podes ignorar este mensaje.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
        </html>
    `
}
