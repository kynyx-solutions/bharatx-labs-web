import nodemailer from 'nodemailer';
import { site } from '@/lib/site';
import { alertEmail } from './settings';

export const mailReady = () => Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM);

/** Sends a plain-text email. Returns false (and logs why) instead of throwing, so a saved form is never lost to a mail problem. */
export async function sendMail(to: string, subject: string, body: string) {
  if (!mailReady() || !to) return false;
  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
    });
    await transport.sendMail({ from: process.env.MAIL_FROM, to, subject: subject.replace(/[\r\n]+/g, ' '), text: body });
    return true;
  } catch (e) {
    console.error('[mail]', e instanceof Error ? e.message : e);
    return false;
  }
}

export async function sendAlert(subject: string, lines: [string, string][], path: string) {
  const body = [...lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), '', `Open in the admin: ${site.url}${path}`].join('\n');
  return sendMail(await alertEmail().catch(() => ''), subject, body);
}
