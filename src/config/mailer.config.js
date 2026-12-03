import nodemailer from "nodemailer";
import ENVIRONMENT from "./environment.config.js";

function createTransporter() {
    if (ENVIRONMENT.SMTP_HOST) {
        return nodemailer.createTransport({
            host: ENVIRONMENT.SMTP_HOST,
            port: Number(ENVIRONMENT.SMTP_PORT) || 587,
            secure: Number(ENVIRONMENT.SMTP_PORT) === 465,
            auth: {
                user: ENVIRONMENT.SMTP_USER,
                pass: ENVIRONMENT.SMTP_PASS
            }
        });
    }

    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: ENVIRONMENT.GMAIL_USER,
            pass: ENVIRONMENT.GMAIL_PASSWORD
        }
    });
}

const mailer_transporter = createTransporter();

export default mailer_transporter;
