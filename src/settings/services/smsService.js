import axios from 'axios';

const FAST2SMS_API_KEY = process.env.FAST2SMS_API_KEY;
const SMS_TEMPLATE_ID = process.env.SMS_TEMPLATE_ID;
const SMS_SENDER_ID = process.env.SMS_SENDER_ID;

const FAST2SMS_URL = 'https://www.fast2sms.com/dev/bulkV2';

/**
 * Sends OTP via Fast2SMS API.
 * @param {string} phoneNumber - Recipient mobile number.
 * @param {string} otpCode - 6-digit OTP code.
 * @returns {Promise<boolean>} - Resolves true on success, false on failure.
 */
export async function sendOtpViaFast2SMS(phoneNumber, otpCode) {
  if (!FAST2SMS_API_KEY || !SMS_TEMPLATE_ID || !SMS_SENDER_ID) {
    console.error('❌ Missing Fast2SMS environment variables.');
    return false;
  }

  const payload = {
    sender_id: SMS_SENDER_ID,
    message: SMS_TEMPLATE_ID,
    variables_values: otpCode,
    flash: 0,
    route: 'dlt',
    numbers: phoneNumber,
  };

  try {
    const response = await axios.post(FAST2SMS_URL, payload, {
      headers: {
        authorization: FAST2SMS_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    const rawMessage = response.data?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(' ').toLowerCase()
      : String(rawMessage).toLowerCase();

    if (message.includes('sms sent successfully')) {
      console.log(`✅ OTP sent to ${phoneNumber}`);
      return true;
    }

    console.error(`❌ Fast2SMS failed: ${message}`);
    return false;
  } catch (err) {
    console.error('❌ SMS sending failed:', err.message);
    return false;
  }
}
