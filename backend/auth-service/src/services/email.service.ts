import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpSecure = process.env.SMTP_SECURE === 'true';
const emailFrom = process.env.EMAIL_FROM || 'CareerPilot <no-reply@carrierpilot.ai>';
const emailReplyTo = process.env.EMAIL_REPLY_TO || undefined;

const buildFromAddress = (): string | { name: string; address: string } => {
  const fromName = process.env.EMAIL_FROM_NAME?.trim();
  const fromAddress = process.env.EMAIL_FROM_ADDRESS?.trim();

  if (fromName && fromAddress) {
    return {
      name: fromName,
      address: fromAddress,
    };
  }

  return emailFrom;
};

const isSmtpConfigured = (): boolean =>
  Boolean(smtpHost && smtpPort && smtpUser && smtpPass);

let transporter: nodemailer.Transporter | null = null;

const getTransporter = (): nodemailer.Transporter => {
  if (transporter) return transporter;

  if (!isSmtpConfigured()) {
    throw new Error('SMTP is not configured');
  }

  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  return transporter;
};

export const canSendEmail = (): boolean => isSmtpConfigured();

export const sendPasswordResetEmail = async (toEmail: string, resetUrl: string): Promise<void> => {
  const transport = getTransporter();

  await transport.sendMail({
    from: buildFromAddress(),
    replyTo: emailReplyTo,
    to: toEmail,
    subject: 'Reset your CarrierPilot password',
    headers: {
      'X-Auto-Response-Suppress': 'OOF, AutoReply',
      'X-Priority': '3',
    },
    text: [
      'You requested a password reset for your CarrierPilot account.',
      '',
      `Reset link: ${resetUrl}`,
      '',
      'This link will expire in 60 minutes.',
      'If you did not request this, you can ignore this email.',
    ].join('\n'),
    html: [
      '<p>You requested a password reset for your CarrierPilot account.</p>',
      `<p><a href="${resetUrl}">Click here to reset your password</a></p>`,
      '<p>This link will expire in 60 minutes.</p>',
      '<p>If you did not request this, you can ignore this email.</p>',
    ].join(''),
  });

  logger.info(`Password reset email sent to ${toEmail}`);
};