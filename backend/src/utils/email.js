import nodemailer from 'nodemailer';

const RESEND_API_URL = 'https://api.resend.com/emails';

async function sendEmailWithSMTP({ to, subject, text, html }) {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    const result = await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        subject,
        text,
        html
    });

    console.log('SMTP email sent successfully:', result.messageId);

    return result;
}

async function sendEmailWithResend({ to, subject, text, html }) {
    const response = await fetch(RESEND_API_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: process.env.MAIL_FROM,
            to,
            subject,
            text,
            html
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || 'Resend email failed.'
        );
    }

    return result;
}

export async function sendEmail({ to, subject, text, html }) {
    const smtpConfigured =
        process.env.SMTP_HOST &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASS;

    if (smtpConfigured) {
        return await sendEmailWithSMTP({
            to,
            subject,
            text,
            html
        });
    }

    if (process.env.RESEND_API_KEY) {
        return await sendEmailWithResend({
            to,
            subject,
            text,
            html
        });
    }

    throw new Error('No email service configured.');
}

// EMAIL VERIFICATION
export async function sendProviderApprovalEmail(provider) {
    const name = provider.user.name;
    const email = provider.user.email;
    const businessName = provider.businessName;

    const frontendUrl = (
        process.env.FRONTEND_URL || 'http://localhost:5173'
    ).replace(/\/$/, '');

    const loginUrl = `${frontendUrl}/login`;

    await sendEmail({
        to: email,
        subject: 'ApnaParking - Your Provider Account Is Approved!',

        text: `Hello ${name},

Congratulations! Your ApnaParking provider account has been approved.

Business Name: ${businessName}
Registered Name: ${name}
Registered Email: ${email}

You can now log in and manage your parking services.

Visit ApnaParking: ${frontendUrl}
Provider Dashboard Login: ${loginUrl}

Regards,
ApnaParking Team`,

        html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:30px;color:#1e293b;">

            <h1 style="color:#0f766e;">ApnaParking</h1>

            <h2>Congratulations, ${name}!</h2>

            <p>Your <strong>ApnaParking provider account</strong> has been approved successfully.</p>

            <div style="background:#f1f5f9;padding:20px;border-radius:10px;margin:20px 0;">
                <h3>Provider Account Details</h3>
                <p><strong>Business Name:</strong> ${businessName}</p>
                <p><strong>Registered Name:</strong> ${name}</p>
                <p><strong>Email Address:</strong> ${email}</p>
                <p><strong>Account Status:</strong>
                    <span style="color:green;font-weight:bold;">Approved</span>
                </p>
            </div>

            <p>You can now log in and submit your parking locations for approval.</p>

            <a href="${frontendUrl}"
               style="display:inline-block;background:#0f766e;color:white;padding:13px 22px;text-decoration:none;border-radius:7px;margin:8px 0;">
               Visit ApnaParking
            </a>

            <br>

            <a href="${loginUrl}"
               style="display:inline-block;background:#2563eb;color:white;padding:13px 22px;text-decoration:none;border-radius:7px;margin:8px 0;">
               Go to Provider Dashboard
            </a>

            <p style="margin-top:30px;">
                Regards,<br>
                <strong>ApnaParking Team</strong>
            </p>

        </div>
        `
    });
}

// EMAIL CONFIGURATION TEST
export async function testEmailConnection(receiverEmail) {
    await sendEmail({
        to: receiverEmail,
        subject: 'ApnaParking - Email Configuration Test',
        text: 'Congratulations! Your ApnaParking email configuration is working correctly.',
        html: '<h2>ApnaParking email configuration is working correctly.</h2>'
    });

    return true;
}