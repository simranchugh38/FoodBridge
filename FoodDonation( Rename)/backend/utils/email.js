const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email error:', error.message);
    // Don't throw - email failure shouldn't break the app
  }
};

// Email templates
const emailTemplates = {
  donationCreated: (donorName, foodName) => ({
    subject: '✅ Donation Listed - FoodBridge',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
        <div style="background: linear-gradient(135deg, #16a34a, #15803d); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🍽️ FoodBridge</h1>
          <p style="color: #bbf7d0; margin: 8px 0 0;">Community Food Donation Platform</p>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2 style="color: #1f2937;">Hi ${donorName}! 👋</h2>
          <p style="color: #6b7280; font-size: 16px; line-height: 1.6;">
            Your donation of <strong style="color: #16a34a;">"${foodName}"</strong> has been successfully listed on FoodBridge.
          </p>
          <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 15px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 0; color: #15803d; font-weight: 600;">Your food will help feed those in need. Thank you for your generosity! 💚</p>
          </div>
          <p style="color: #6b7280;">NGOs in your area will be notified and can accept your donation shortly.</p>
          <a href="${process.env.FRONTEND_URL}/donor/dashboard" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 10px;">View Dashboard</a>
        </div>
        <p style="text-align: center; color: #9ca3af; font-size: 12px; margin-top: 20px;">© 2024 FoodBridge. Reducing food waste, one meal at a time.</p>
      </div>
    `,
  }),

  donationAccepted: (donorName, foodName, ngoName) => ({
    subject: '🎉 Your Donation Was Accepted - FoodBridge',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
        <div style="background: linear-gradient(135deg, #16a34a, #15803d); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🍽️ FoodBridge</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2 style="color: #1f2937;">Great News, ${donorName}! 🎉</h2>
          <p style="color: #6b7280; font-size: 16px; line-height: 1.6;">
            Your donation of <strong style="color: #16a34a;">"${foodName}"</strong> has been accepted by <strong>${ngoName}</strong>.
          </p>
          <p style="color: #6b7280;">A volunteer will be assigned for pickup shortly. Please keep the food ready.</p>
          <a href="${process.env.FRONTEND_URL}/donor/dashboard" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 10px;">Track Donation</a>
        </div>
      </div>
    `,
  }),

  donationDelivered: (donorName, foodName, servings) => ({
    subject: '🙏 Donation Delivered - Impact Made! - FoodBridge',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
        <div style="background: linear-gradient(135deg, #16a34a, #15803d); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🍽️ FoodBridge</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2 style="color: #1f2937;">You Made a Difference! 🙏</h2>
          <p style="color: #6b7280; font-size: 16px; line-height: 1.6;">
            Your donation of <strong style="color: #16a34a;">"${foodName}"</strong> has been delivered successfully!
          </p>
          <div style="background: #f0fdf4; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <p style="font-size: 36px; margin: 0;">🍽️</p>
            <p style="font-size: 24px; font-weight: bold; color: #16a34a; margin: 8px 0;">${servings} Meals Served</p>
            <p style="color: #6b7280; margin: 0;">Thanks to your generosity</p>
          </div>
          <a href="${process.env.FRONTEND_URL}/donor/dashboard" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">View Impact</a>
        </div>
      </div>
    `,
  }),

  resetPassword: (name, resetUrl) => ({
    subject: '🔑 Password Reset Request - FoodBridge',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
        <div style="background: linear-gradient(135deg, #16a34a, #15803d); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">🍽️ FoodBridge</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
          <h2 style="color: #1f2937;">Hi ${name},</h2>
          <p style="color: #6b7280;">You requested a password reset. Click the button below to reset your password. This link expires in 10 minutes.</p>
          <a href="${resetUrl}" style="display: inline-block; background: #dc2626; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0;">Reset Password</a>
          <p style="color: #9ca3af; font-size: 14px;">If you didn't request this, please ignore this email.</p>
        </div>
      </div>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
