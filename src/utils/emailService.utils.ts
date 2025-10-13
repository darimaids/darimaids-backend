const { SendMailClient } = require("zeptomail");
const { sendVerifyTokenEmailTemplate, sendResetPasswordEmailTemplate } = require("../utils/emailTemplate");
const url = "api.zeptomail.com/";
const token = process.env.ZEPTO_TOKEN;
const client = new SendMailClient({ url, token });

type EmailOptions = {
    to: string;
    subject: string;
    htmlContent: string;
};

const sendEmail = async ({ to, subject, htmlContent }: EmailOptions) => {
    try {
        const response = await client.sendMail({
            from: {
                address: "reva@usecentry.com",
                name: "Reva"
            },
            to: [
                {
                    email_address: {
                        address: to,
                        name: to.split('@')[0]
                    }
                }
            ],
            subject,
            htmlbody: htmlContent,
        });
        return response;
    } catch (error: any) {
        console.log(error);
        throw new Error('Failed to send email', error?.message);
    }
};

// Email templates
export const sendVerifyTokenEmail = async (account: any) => {
    return sendEmail({
        to: account.email,
        subject: "Welcome to Darimaid - Verify Your Email",
        htmlContent: sendVerifyTokenEmailTemplate(account)
    });
};


export const sendResetPasswordEmail = async (account: any, token: string) => {
    return sendEmail({
        to: account.email,
        subject: "Reset Your Password",
        htmlContent: sendResetPasswordEmailTemplate(account, token)
    });
};


export const sendForgotPasswordEmail = async (account: any, token: string) => {
    return sendEmail({
        to: account.email,
        subject: "Reset Your Password",
        htmlContent: sendResetPasswordEmailTemplate(account, token)
    });
}
