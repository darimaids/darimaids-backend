const { SendMailClient } = require("zeptomail");
import { sendVerifyTokenEmailTemplate, sendResetPasswordEmailTemplate, sendWorkerRegisteredEmailTemplate, sendBookingEmailTemplate, sendBookingPaymentEmailTemplate } from "../utils/emailTemplate";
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
                address: "hello@darimaids.com",
                name: "Darimaids"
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
export const sendVerifyTokenEmail = async (account: any, token: any) => {
    return sendEmail({
        to: account.email,
        subject: "Welcome to Darimaids - Verify Your Email",
        htmlContent: sendVerifyTokenEmailTemplate(account, token)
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
        subject: "Forgot Your Password",
        htmlContent: sendResetPasswordEmailTemplate(account, token)
    });
}


export const sendWorkerRegisteredEmail = async ( account: any, password: string )=>{
    return sendEmail({
        to: account.email,
        subject: "Your Darimaids Account Has Been Created",
        htmlContent: sendWorkerRegisteredEmailTemplate(account, password)
    })
}

export const sendBookingEmail = async(account: any, booking: any)=>{
    return sendEmail({
        to: account.email,
        subject: "Your Darimaids Booking Confirmation",
        htmlContent: sendBookingEmailTemplate(account, booking)
    })
}


export const sendBookingPaymentEmail = async(account: any, checkoutUrl: string)=>{
    return sendEmail({
        to: account.email,
        subject: "Complete Your Booking Payment",
        htmlContent: sendBookingPaymentEmailTemplate(account, checkoutUrl)
    })
}
