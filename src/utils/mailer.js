import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';
dotenv.config();

sgMail.setApiKey(process.env.OMS_SENDGRID_API_KEY);

export const sendEmail = async (to, subject, text) => {
  const msg = {
    to,
    from: process.env.OMS_SENDGRID_FROM_EMAIL,
    subject,
    html: `<p>${text}</p>`
  };

  try {
    await sgMail.send(msg);
    console.log(`✅ Email sent to ${to}`);
    return true;
  } catch (err) {
    console.error('❌ SendGrid error:', err.response?.body || err.message);
    return false;
  }
};
