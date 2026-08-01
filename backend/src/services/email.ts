import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter =
  env.smtpHost && env.smtpUser
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpPort === 465,
        auth: { user: env.smtpUser, pass: env.smtpPass },
      })
    : null;

export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendVerificationCodeEmail(to: string, name: string, code: string) {
  if (!transporter) {
    console.warn(
      `[email] SMTP not configured — verification code for ${name} <${to}> is ${code}`
    );
    return;
  }

  await transporter.sendMail({
    from: env.smtpFrom,
    to,
    subject: "Votre code de vérification Recall",
    text: `Bonjour ${name},\n\nVotre code de vérification pour ajouter des souvenirs sur Recall est : ${code}\n\nMerci !`,
    html: `<p>Bonjour ${name},</p><p>Votre code de vérification pour ajouter des souvenirs sur Recall est : <strong>${code}</strong></p><p>Merci !</p>`,
  });
}
