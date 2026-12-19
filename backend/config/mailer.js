import nodemailer from 'nodemailer';
import { env } from './env.js';

const configured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
const transporter = configured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.smtpSecure,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
    })
  : null;

export async function sendEmail({ to, subject, text, html }) {
  if (!transporter) {
    console.warn('Email not sent: SMTP is not configured');
    return false;
  }
  await transporter.sendMail({ from: env.MAIL_FROM, to, subject, text, html });
  return true;
}

export async function sendManagerAlert(subject, text) {
  if (!env.MANAGER_ALERT_EMAIL) {
    console.warn('Manager alert not sent: MANAGER_ALERT_EMAIL is not configured');
    return false;
  }
  return sendEmail({ to: env.MANAGER_ALERT_EMAIL, subject, text });
}
