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
  
