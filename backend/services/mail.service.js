const nodemailer = require("nodemailer");

const createTransporter = () => {
  if (
    process.env.MAILTRAP_HOST &&
    process.env.MAILTRAP_PORT &&
    process.env.MAILTRAP_USER &&
    process.env.MAILTRAP_PASS
  ) {
    return {
      transporter: nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST,
        port: Number(process.env.MAILTRAP_PORT),
        secure: false,
        auth: {
          user: process.env.MAILTRAP_USER,
          pass: process.env.MAILTRAP_PASS,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 10000,
      }),
      from: process.env.MAILTRAP_FROM || "WheelDeal <no-reply@wheeldeal.com>",
    };
  }

  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return {
      transporter: nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      }),
      from:
        process.env.MAILTRAP_FROM ||
        `WheelDeal <${process.env.EMAIL_USER}>`,
    };
  }

  throw new Error("Email service is not configured properly");
};

exports.sendResetEmail = async (to, resetLink) => {
  const { transporter, from } = createTransporter();

  await transporter.sendMail({
    from,
    to,
    subject: "Reset Your Password - WheelDeal",
    html: `
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password.</p>
      <p>Click the link below to reset it:</p>
      <a href="${resetLink}" target="_blank">${resetLink}</a>
      <p>This link will expire in 15 minutes.</p>
      <p>If you did not request this, you can ignore this email.</p>
    `,
  });
};
