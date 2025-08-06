const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');
const { google } = require('googleapis');
const OAuth2 = google.auth.OAuth2;

console.log('Email Configuration:', {
    service: process.env.EMAIL_SERVICE,
    user: process.env.EMAIL_USER,
    passwordLength: process.env.EMAIL_PASSWORD ? process.env.EMAIL_PASSWORD.length : 0,
    from: process.env.EMAIL_FROM
});

const oauth2Client = new OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    'https://developers.google.com/oauthplayground'
);

oauth2Client.setCredentials({
    refresh_token: process.env.GMAIL_REFRESH_TOKEN
});

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

// Load email template
async function loadTemplate(templateName) {
    const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.hbs`);
    const template = await fs.readFile(templatePath, 'utf-8');
    return handlebars.compile(template);
}

// Send email function
async function sendEmail({ to, subject, template, context }) {
    try {
        // Load and compile template
        const templateContent = await loadTemplate(template);
        const html = templateContent(context);

        // Send email
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            html
        });

        console.log(`Email sent successfully to ${to}:`, info.messageId);
        return true;
    } catch (error) {
        console.error('Email sending failed:', error);
        return false;
    }
}

// Send contact form email
async function sendContactEmail(contactData) {
    try {
        console.log('Starting email process...');
        
        // First, send email to admin
        console.log('Sending admin notification...');
        const adminMailOptions = {
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_USER,
            subject: `New Contact Message: ${contactData.subject}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">New Contact Message</h2>
                    <div style="background: #f9f9f9; padding: 20px; border-radius: 5px;">
                        <p><strong>From:</strong> ${contactData.name} (${contactData.email})</p>
                        <p><strong>Subject:</strong> ${contactData.subject}</p>
                        <p><strong>Message:</strong></p>
                        <p style="background: #fff; padding: 15px; border-radius: 5px;">${contactData.message}</p>
                    </div>
                    <p style="color: #666; font-size: 14px;">Sent from: EventPro Contact Form</p>
                </div>
            `
        };

        const adminEmailResult = await transporter.sendMail(adminMailOptions);
        console.log('Admin email sent:', adminEmailResult.messageId);

        // Then, send auto-reply to user
        console.log('Sending auto-reply to user...');
        const autoReplyOptions = {
            from: process.env.EMAIL_FROM,
            to: contactData.email,
            subject: 'Thank you for contacting EventPro',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">Thank You for Contacting Us</h2>
                    <div style="background: #f9f9f9; padding: 20px; border-radius: 5px;">
                        <p>Dear ${contactData.name},</p>
                        <p>Thank you for reaching out to EventPro. We have received your message and will get back to you as soon as possible.</p>
                        <p>For your reference, here's a copy of your message:</p>
                        <div style="background: #fff; padding: 15px; border-radius: 5px; margin: 15px 0;">
                            <p><strong>Subject:</strong> ${contactData.subject}</p>
                            <p><strong>Message:</strong></p>
                            <p>${contactData.message}</p>
                        </div>
                        <p>If you have any urgent queries, please feel free to call us at +91 934 706 9366.</p>
                        <p>Best regards,<br>The EventPro Team</p>
                    </div>
                    <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
                        <p style="color: #666; font-size: 14px;">
                            Contact Information:<br>
                            Phone: +91 934 706 9366<br>
                            Email: info@eventpro.com<br>
                            Address: 123 Event Street, Mumbai, India
                        </p>
                    </div>
                </div>
            `
        };

        const userEmailResult = await transporter.sendMail(autoReplyOptions);
        console.log('Auto-reply sent:', userEmailResult.messageId);

        return {
            success: true,
            adminEmailId: adminEmailResult.messageId,
            userEmailId: userEmailResult.messageId
        };

    } catch (error) {
        console.error('Email sending failed:', error);
        throw {
            success: false,
            error: error.message,
            details: error
        };
    }
}

// Test the email configuration on startup
transporter.verify()
    .then(() => console.log('Email configuration is correct'))
    .catch(error => console.error('Email configuration error:', error));

// Export functions
module.exports = {
    sendEmail,
    sendContactEmail
}; 