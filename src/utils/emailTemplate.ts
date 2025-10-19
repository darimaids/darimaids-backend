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
        <h2>Welcome to Reva!</h2>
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
