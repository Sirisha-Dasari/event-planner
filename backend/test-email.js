require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
    // Create transporter
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_APP_PASSWORD
        }
    });

    try {
        // Verify connection
        await transporter.verify();
        console.log('Connection verified successfully');

        // Send test email
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_USER,
            subject: 'Test Email from EventPro',
            text: 'If you receive this email, your email configuration is working correctly.',
            html: '<h1>Test Email</h1><p>If you receive this email, your email configuration is working correctly.</p>'
        });

        console.log('Test email sent successfully');
        console.log('Message ID:', info.messageId);
        console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error('Error:', error);
    }
}

testEmail(); 