import nodemailer from 'nodemailer';

// Get the deployed frontend URL from environment variables
const getFrontendUrl = () => {
  const url = process.env.FRONTEND_URL;

  if (!url) {
    throw new Error('FRONTEND_URL is not configured.');
  }

  // Only allow HTTPS production URLs
  const parsedUrl = new URL(url);

  if (parsedUrl.protocol !== 'https:') {
    throw new Error('FRONTEND_URL must use HTTPS.');
  }

  return parsedUrl.origin;
};

// Escape user-provided content before inserting into HTML
const escapeHtml = (value) => {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

// Create reusable transporter object using Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });
};

// Send contact form email to support
export const sendContactEmail = async ({
  name,
  email,
  message,
  userId = null
}) => {
  try {
    const transporter = createTransporter();

    // Safely escape user-provided values
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message);
    const safeUserId = escapeHtml(userId);

    const receivedAt = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'long'
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.SUPPORT_EMAIL,
      replyTo: email,
      subject: `New Contact Form Submission from ${name}`,

      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
              color: white;
              padding: 30px;
              border-radius: 12px 12px 0 0;
              text-align: center;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border: 1px solid #e5e7eb;
              border-radius: 0 0 12px 12px;
            }
            .field {
              background: white;
              padding: 16px;
              margin-bottom: 16px;
              border-radius: 8px;
              border-left: 4px solid #0ea5e9;
              box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            }
            .field-label {
              font-weight: bold;
              color: #0ea5e9;
              margin-bottom: 8px;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .field-value {
              color: #1f2937;
              font-size: 15px;
              overflow-wrap: anywhere;
            }
            .message-box {
              background: white;
              padding: 20px;
              border-radius: 8px;
              border-left: 4px solid #0ea5e9;
              margin-top: 16px;
              box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            }
            .footer {
              text-align: center;
              margin-top: 24px;
              padding-top: 24px;
              border-top: 2px solid #e5e7eb;
              color: #6b7280;
              font-size: 12px;
            }
            .badge {
              display: inline-block;
              padding: 4px 12px;
              background: #0ea5e9;
              color: white;
              border-radius: 12px;
              font-size: 11px;
              font-weight: bold;
            }
            .logo {
              font-size: 24px;
              font-weight: bold;
              margin: 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="logo">📧 New Message</h1>
            <p style="margin: 5px 0 0 0; opacity: 0.9;">
              Nimbus Blogs Contact Form
            </p>
          </div>

          <div class="content">
            <p style="margin-top: 0; font-size: 15px; color: #4b5563;">
              You have received a new message from your website contact form:
            </p>

            <div class="field">
              <div class="field-label">👤 Name</div>
              <div class="field-value">${safeName}</div>
            </div>

            <div class="field">
              <div class="field-label">📧 Email Address</div>
              <div class="field-value">
                <a href="mailto:${safeEmail}"
                   style="color: #0ea5e9; text-decoration: none;">
                  ${safeEmail}
                </a>
              </div>
            </div>

            ${userId ? `
              <div class="field">
                <div class="field-label">🆔 User ID</div>
                <div class="field-value">
                  <span class="badge">${safeUserId}</span>
                </div>
              </div>
            ` : `
              <div class="field">
                <div class="field-label">🔓 User Status</div>
                <div class="field-value">
                  <span style="color: #f59e0b; font-weight: 500;">
                    Guest User (Not Logged In)
                  </span>
                </div>
              </div>
            `}

            <div class="message-box">
              <div class="field-label">💬 Message</div>
              <div class="field-value"
                   style="margin-top: 12px; white-space: pre-wrap; line-height: 1.6;">
                ${safeMessage}
              </div>
            </div>

            <div class="footer">
              <p style="margin: 0 0 8px 0;">
                <strong>Sent via Nimbus Blogs Contact Form</strong>
              </p>
              <p style="margin: 0;">Received on ${escapeHtml(receivedAt)}</p>
            </div>
          </div>
        </body>
        </html>
      `,

      text: `
New Contact Form Submission - Nimbus Blogs

Name: ${name}
Email: ${email}
User ID: ${userId || 'Guest User (Not Logged In)'}

Message:
${message}

---
Sent via Nimbus Blogs Contact Form
Received on ${receivedAt}
      `.trim(),
    };

    const info = await transporter.sendMail(mailOptions);

    console.log('✅ Contact email sent successfully:', info.messageId);

    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error('❌ Error sending contact email:', error);
    throw new Error('Failed to send contact email');
  }
};

// Send confirmation email to user
export const sendConfirmationEmail = async ({ name, email }) => {
  try {
    const transporter = createTransporter();

    const safeName = escapeHtml(name);
    const frontendUrl = getFrontendUrl();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'We received your message - Nimbus Blogs',

      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
              color: white;
              padding: 40px;
              border-radius: 12px;
              text-align: center;
            }
            .content {
              padding: 30px 0;
            }
            .button {
              display: inline-block;
              padding: 14px 32px;
              background: #0ea5e9;
              color: white;
              text-decoration: none;
              border-radius: 8px;
              margin-top: 20px;
              font-weight: 600;
            }
            .logo {
              font-size: 28px;
              font-weight: bold;
              margin: 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="logo">✅ Message Received!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.95; font-size: 16px;">
              Thank you for contacting us
            </p>
          </div>

          <div class="content">
            <p>Hi <strong>${safeName}</strong>,</p>

            <p>
              Thank you for reaching out to <strong>Nimbus Blogs</strong>!
              We've successfully received your message and our support team
              will review it shortly.
            </p>

            <p>
              We typically respond within <strong>24-48 hours</strong>
              during business days (Monday - Friday, 9AM - 6PM IST).
            </p>

            <p>
              If your query is urgent, feel free to reply directly to this email.
            </p>

            <a href="${frontendUrl}" class="button">
              Visit Nimbus Blogs
            </a>

            <p style="margin-top: 40px; color: #6b7280; font-size: 14px;">
              Best regards,<br>
              <strong style="color: #1f2937;">
                The Nimbus Blogs Team
              </strong>
            </p>
          </div>
        </body>
        </html>
      `,

      text: `
Hi ${name},

Thank you for reaching out to Nimbus Blogs!
We've successfully received your message and our support team will review it shortly.

We typically respond within 24-48 hours during business days (Monday - Friday, 9AM - 6PM IST).

Visit Nimbus Blogs: ${frontendUrl}

Best regards,
The Nimbus Blogs Team
      `.trim(),
    };

    await transporter.sendMail(mailOptions);

    console.log('✅ Confirmation email sent to user');

  } catch (error) {
    console.error('❌ Error sending confirmation email:', error);
  }
};
