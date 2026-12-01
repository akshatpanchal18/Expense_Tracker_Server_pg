import { emailTransporter } from "../config/email.js";

interface SendEmailInput {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
}

class EmailService {
  static async sendEmail(data: SendEmailInput) {
    const { to, subject, text, html, cc, bcc, replyTo } = data;

    if (!text && !html) {
      throw new Error("Email must contain text or HTML content");
    }

    try {
      const info = await emailTransporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
        html,
        cc,
        bcc,
        replyTo,
      });

      return {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
      };
    } catch (error) {
      console.error("Email sending failed:", error);
      throw error;
    }
  }

  static async verifyConnection() {
    try {
      await emailTransporter.verify();
      console.log("Email SMTP connection established");
      return true;
    } catch (error) {
      console.error("Email SMTP connection failed:", error);
      throw error;
    }
  }
}
export default EmailService;
