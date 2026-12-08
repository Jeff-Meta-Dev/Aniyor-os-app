const twilio = require('twilio');
require('dotenv').config();

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

const sendOtp = async (phone) => {
  return await client.verify.v2.services(serviceSid).verifications.create({
    to: phone,
    channel: 'sms',
  });
};

const verifyOtp = async (phone, code) => {
  return await client.verify.v2.services(serviceSid).verificationChecks.create({
    to: phone,
    code: code,
  });
};

module.exports = { sendOtp, verifyOtp };