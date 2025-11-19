import { EventEmitter } from "events";
export const emailEmitter = new EventEmitter();
import { generateVerificationEmail } from "../../utils/sendEmail/generateHTML.js";
import { sendEmail } from "../../utils/sendEmail/sendEmail.js";
emailEmitter.on(
  "confirmEmail",
  async ({ email, userName, otp,}) => {
    const subject = "confirm email";
    const html = generateVerificationEmail(userName, otp);
    await sendEmail({ to: email }, subject, html);
  }
);
emailEmitter.on(
  "sendPasswordOTP",
  async ({ email, userName, otp,}) => {
    const subject = "forget password";
    const html = generateVerificationEmail(userName, otp);
    await sendEmail({ to: email }, subject, html);
  }
);