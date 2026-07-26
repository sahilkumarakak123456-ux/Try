export class EmailService {
  async sendOTP(email: string, code: string): Promise<void> {
    // Mocking email sending for production-ready logic placeholder
    console.log(`Sending OTP ${code} to ${email}`);
    // In a real environment, you would use nodemailer here:
    // const transporter = nodemailer.createTransport({...});
    // await transporter.sendMail({...});
  }
}
