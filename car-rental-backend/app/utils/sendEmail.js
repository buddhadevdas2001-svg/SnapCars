const transporter = require("../config/emailConfig");

const sendEmail = async ({ to, subject, html }) => {
  try {
    const mailOptions = {
      from: `"Car Rental System" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    };
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email send error:", error.message);
    return { success: false, error: error.message };
  }
};

const sendOtpEmail = async (email, otp) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #1a1a2e, #16213e); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: #e94560; margin: 0;">🚗 Car Rental System</h1>
        <p style="color: #ccc; margin: 8px 0 0;">Email Verification</p>
      </div>
      <div style="background: #fff; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e0e0e0;">
        <h2 style="color: #333; margin-top: 0;">Verify Your Email Address</h2>
        <p style="color: #555; line-height: 1.6;">
          Thank you for registering with Car Rental System. Use the OTP below to verify your email address.
        </p>
        <div style="background: #f8f9fa; border: 2px dashed #e94560; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
          <p style="color: #888; font-size: 14px; margin: 0 0 8px;">Your OTP Code</p>
          <h1 style="color: #e94560; font-size: 42px; letter-spacing: 8px; margin: 0;">${otp}</h1>
        </div>
        <p style="color: #888; font-size: 13px;">
          ⏰ This OTP expires in <strong>${process.env.OTP_EXPIRY_MINUTES || 10} minutes</strong>.
          Do not share this code with anyone.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;">
        <p style="color: #aaa; font-size: 12px; text-align: center; margin: 0;">
          If you did not register, please ignore this email.
        </p>
      </div>
    </div>
  `;
  return sendEmail({ to: email, subject: "Email Verification OTP – Car Rental", html });
};

const sendBookingConfirmationEmail = async (email, bookingDetails) => {
  const { userName, vehicleName, startDate, endDate, totalAmount, bookingId } = bookingDetails;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #1a1a2e, #16213e); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: #e94560; margin: 0;">🚗 Car Rental System</h1>
        <p style="color: #ccc; margin: 8px 0 0;">Booking Confirmation</p>
      </div>
      <div style="background: #fff; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e0e0e0;">
        <h2 style="color: #333;">Booking Confirmed! 🎉</h2>
        <p style="color: #555;">Dear <strong>${userName}</strong>, your booking has been confirmed.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background: #f8f9fa;"><td style="padding: 12px; font-weight: bold; color: #555;">Booking ID</td><td style="padding: 12px;">${bookingId}</td></tr>
          <tr><td style="padding: 12px; font-weight: bold; color: #555;">Vehicle</td><td style="padding: 12px;">${vehicleName}</td></tr>
          <tr style="background: #f8f9fa;"><td style="padding: 12px; font-weight: bold; color: #555;">Start Date</td><td style="padding: 12px;">${new Date(startDate).toDateString()}</td></tr>
          <tr><td style="padding: 12px; font-weight: bold; color: #555;">End Date</td><td style="padding: 12px;">${new Date(endDate).toDateString()}</td></tr>
          <tr style="background: #f8f9fa;"><td style="padding: 12px; font-weight: bold; color: #555;">Total Amount</td><td style="padding: 12px; color: #e94560; font-weight: bold;">₹${totalAmount}</td></tr>
        </table>
        <p style="color: #888; font-size: 13px;">Thank you for choosing Car Rental System!</p>
      </div>
    </div>
  `;
  return sendEmail({ to: email, subject: "Booking Confirmation – Car Rental", html });
};

module.exports = { sendEmail, sendOtpEmail, sendBookingConfirmationEmail };
