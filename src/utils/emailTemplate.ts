export const sendVerifyTokenEmailTemplate = (account: any, token: string): string =>{
  const firstName = account?.fullName || "there";
  const email = account?.email || "there";

  return `
    <p>Hello ${firstName},</p>
    <p>Thank you for registering with us. Please verify your email address by entering the following token:</p>
    <p> Your OTP: <strong>${token}</strong></p>
    <p>This token is valid for <strong>15 minutes</strong> only.</p>
    <p>If you didn't request this verification, please ignore this email.</p><br><br>
    <p> This message is sent from <strong>Darimaids</strong> is intended for <strong>${email}</strong> only. If you believe this message was sent to you in error, please contact us at <a href="mailto:hello@darimaids.com">hello@darimaids.com</a></p><br><br>
    <br><br>

    <p>Best regards,</p><br>
    <p>The Darimaid Team</p>
  `;
};


export const sendResetPasswordEmailTemplate = (account: any, token: string): string =>  {
    const firstName = account?.fullName || "there";
    const email = account?.email || "there";
    return `
    <p>Hello ${firstName},</p>
    <p>You have requested to reset your password. Please enter the following token to reset your password:</p>
    <p> Your OTP: <strong>${token}</strong></p>
    <p>This token is valid for <strong>15 minutes</strong> only.</p>
    <p>If you didn't request this password reset, please ignore this email.</p>
    <p> This message is sent from <strong>Darimaids</strong> is intended for <strong>${email}</strong> only. If you believe this message was sent to you in error, please contact us at <a href="mailto:hello@darimaids.com">hello@darimaids.com</a></p><br><br>
    <br><br>


    <p>Best regards,</p><br>
    <p>The Darimaids Team</p>
  `;
  };
  


export const sendWorkerRegisteredEmailTemplate = (account: any, password: string): string => {
  // const firstName = fullName?.split(" ")[0] || "there";

  return `
  <div style="font-family: Arial, sans-serif; background-color: #f9fafb; padding: 20px;">
    <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,0.1);">
      
      <div style="background: #2e86de; color: white; padding: 20px; text-align: center;">
        <h2>Welcome to Darimaids!</h2>
      </div>
      
      <div style="padding: 25px;">
        <p>Hello <strong>${account.fullName}</strong>,</p>
        <p>We’re excited to let you know that your account has been created by the Darimaids Admin team.</p>
        
        <p>You can now log in using the details below:</p>
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 15px 0;">
          <p><strong>Email:</strong> ${account.email}</p>
          <p><strong>Password:</strong> ${password}</p>
        </div>
        
        <p>Click the button below to log in to your dashboard:</p>
        <div style="text-align: center; margin: 25px 0;">
          <a href="https://darimaids-app.com/login}"
             style="background-color: #2e86de; color: white; padding: 12px 25px; border-radius: 6px; text-decoration: none; font-weight: bold;">
            Log In to Your Account
          </a>
        </div>

        <p>For security, we recommend changing your password immediately after your first login.</p>
        
        <p>Welcome aboard! 🎉</p>
        <br>
        <p>Best regards,</p>
        <p><strong>The Darimaids Team</strong></p>
      </div>
    </div>
    
    <p style="text-align: center; font-size: 12px; color: #999; margin-top: 20px;">
      © ${new Date().getFullYear()} Darimaids. All rights reserved.
    </p>
  </div>
  `;
};


export const sendBookingEmailTemplate = (account: any, booking: any): string => {
  const firstName = account?.firstName || account?.fullName?.split(" ")[0] || "there";
  const bookingId = booking?._id || "your booking";

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Booking Confirmation - Darimaids</title>
      <style>
          body {
              font-family: 'Arial', sans-serif;
              background-color: #f9f9f9;
              color: #333;
              margin: 0;
              padding: 0;
          }
          .email-container {
              max-width: 600px;
              background-color: #ffffff;
              margin: 40px auto;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          }
          .header {
              background-color: #0066cc;
              color: #ffffff;
              text-align: center;
              padding: 20px;
          }
          .header h1 {
              margin: 0;
              font-size: 22px;
          }
          .content {
              padding: 30px 25px;
              line-height: 1.6;
          }
          .content p {
              margin: 0 0 15px;
          }
          .button {
              display: inline-block;
              padding: 12px 25px;
              background-color: #0066cc;
              color: #ffffff;
              text-decoration: none;
              border-radius: 5px;
              font-weight: bold;
          }
          .button:hover {
              background-color: #004da3;
          }
          .footer {
              background-color: #f1f1f1;
              color: #555;
              text-align: center;
              padding: 15px;
              font-size: 14px;
          }
      </style>
  </head>
  <body>
      <div class="email-container">
          <div class="header">
              <h1>Booking Confirmation</h1>
          </div>
          <div class="content">
              <p>Dear ${firstName},</p>
              <p>Thank you for choosing <strong>Darimaids</strong> for your cleaning needs! We're excited to help make your home sparkle ✨.</p>
              <p>Please click the button below to complete your payment and confirm your booking:</p>

              <p style="text-align:center;">
                  <a href="http://localhost:9900/confirmBooking/${bookingId}" style="background-color: #0066cc; color: #fff; padding: 10px 20px; border-radius: 5px; text-decoration: none; font-weight: bold; display: inline-block; margin: 10px 0;">Complete Your Payment</a>
              </p>

              <p>If you have any questions or need further assistance, our support team is happy to help at 
              <a href="mailto:support@darimaids.com">support@darimaids.com</a>.</p>

              <p>Best regards,<br/><strong>The Darimaids Team</strong></p>
          </div>
          <div class="footer">
              <p>© ${new Date().getFullYear()} Darimaids. All rights reserved.</p>
          </div>
      </div>
  </body>
  </html>
  `;
};



export const sendBookingPaymentEmailTemplate = (account: any, checkoutUrl: any): string => {
  const firstName = account?.firstName || account?.fullName?.split(" ")[0] || "there";
  
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Booking Payment Confirmation - Darimaids</title>
      <style>
          body {
              font-family: 'Arial', sans-serif;
              background-color: #f9f9f9;
              color: #333;
              margin: 0;
              padding: 0;
          }
          .email-container {
              max-width: 600px;
              background-color: #ffffff;
              margin: 40px auto;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          }
          .header {
              background-color: #0066cc;
              color: #ffffff;
              text-align: center;
              padding: 20px;
          }
          .header h1 {
              margin: 0;
              font-size: 22px;
          }
          .content {
              padding: 30px 25px;
              line-height: 1.6;
          }
          .content p {
              margin: 0 0 15px;
          }
          .button {
              display: inline-block;
              padding: 12px 25px;
              background-color: #0066cc;
              color: #ffffff;
              text-decoration: none;
              border-radius: 5px;
              font-weight: bold;
          }
          .button:hover {
              background-color: #004da3;
          }
          .footer {
              background-color: #f1f1f1;
              color: #555;
              text-align: center;
              padding: 15px;
              font-size: 14px;
          }
      </style>
  </head>
  <body>
      <div class="email-container">
          <div class="header">
              <h1>Booking Payment Confirmation</h1>
          </div>
          <div class="content">
              <p>Dear ${firstName},</p>
              <p>Thank you for choosing <strong>Darimaids</strong> for your cleaning needs! We're excited to help make your home sparkle ✨.</p>
              <p>Please click the button below to complete your payment and confirm your booking:</p>

              <p style="text-align:center;">
                  <a href="${checkoutUrl}" style="background-color: #0066cc; color: #fff; padding: 10px 20px; border-radius: 5px; text-decoration: none; font-weight: bold; display: inline-block; margin: 10px 0;">Complete Your Payment</a>
              </p>

              <p>If you have any questions or need further assistance, our support team is happy to help at 
              <a href="mailto:support@darimaids.com">support@darimaids.com</a>.</p>

              <p>Best regards,<br/><strong>The Darimaids Team</strong></p>
          </div>
          <div class="footer">
              <p>© ${new Date().getFullYear()} Darimaids. All rights reserved.</p>
          </div>
      </div>
  </body>
  </html>
  `;
};
