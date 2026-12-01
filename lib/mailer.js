import nodemailer from 'nodemailer';

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const FROM_EMAIL = process.env.FROM_EMAIL || SMTP_USER;

let transporter;
if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,  // true for 465 (SSL), false for 587 (TLS)
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
} else {
  console.warn('SMTP not configured; verification emails will not be sent.');
}

const LOGO_URL = 'https://traveleasyhai.vercel.app/images/logo.png';
const APP_URL = 'https://traveleasyhai.vercel.app';
const YEAR = new Date().getFullYear();

function emailShell(bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <meta http-equiv="X-UA-Compatible" content="IE=edge"/>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f3f4f6;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:520px;">

        <!-- BRAND HEADER -->
        <tr>
          <td style="background:#7c3aed;border-radius:12px 12px 0 0;padding:28px 40px 24px 40px;text-align:center;">
            <img src="${LOGO_URL}" width="52" height="52" alt="TravelEasyHai" style="display:block;margin:0 auto 14px auto;border-radius:10px;border:2px solid rgba(255,255,255,0.25);"/>
            <div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.3px;line-height:1.2;">
              TravelEasy<span style="color:#ddd6fe;">Hai</span>
            </div>
            <div style="font-size:12px;color:rgba(255,255,255,0.7);margin-top:4px;letter-spacing:0.5px;">
              India's most affordable carpooling platform
            </div>
          </td>
        </tr>

        <!-- CARD -->
        <tr>
          <td style="background:#ffffff;border-radius:0 0 12px 12px;border:1px solid #e5e7eb;border-top:none;padding:36px 40px;">
            ${bodyHtml}
          </td>
        </tr>

        <!-- FOOTER -->
        <tr>
          <td style="padding:20px 0 0 0;text-align:center;">
            <span style="font-size:12px;color:#9ca3af;">
              © ${YEAR} TravelEasyHai &nbsp;·&nbsp;
              <a href="${APP_URL}" style="color:#9ca3af;text-decoration:none;">traveleasyhai.vercel.app</a>
            </span>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendVerificationEmail(to, verificationCode, name) {
  if (!transporter) return false;

  const verifyLink = `${APP_URL}/verifyemail?email=${encodeURIComponent(to)}`;

  const body = `
    <p style="margin:0 0 4px 0;font-size:20px;font-weight:800;color:#111827;line-height:1.3;">
      Verify your email address
    </p>
    <p style="margin:0 0 28px 0;font-size:14px;color:#6b7280;line-height:1.7;">
      Hi <strong style="color:#111827;">${name}</strong>,<br/>
      Thank you for signing up! Enter the code below on the verification page to<br/>
      activate your <strong style="color:#7c3aed;">TravelEasyHai</strong> account.
    </p>

    <!-- OTP box -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
      <tr><td align="center">
        <div style="display:inline-block;background:#faf5ff;border:1.5px solid #ddd6fe;border-radius:12px;padding:20px 44px;text-align:center;">
          <div style="font-size:11px;font-weight:700;color:#8b5cf6;text-transform:uppercase;letter-spacing:2.5px;margin-bottom:12px;">
            Verification Code
          </div>
          <div style="font-size:40px;font-weight:800;color:#111827;letter-spacing:12px;font-family:'Courier New',Courier,monospace;line-height:1;">
            ${verificationCode}
          </div>
          <div style="font-size:12px;color:#9ca3af;margin-top:10px;font-weight:500;">
            Expires in <strong style="color:#7c3aed;">30 minutes</strong>
          </div>
        </div>
      </td></tr>
    </table>

    <!-- CTA -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
      <tr><td align="center">
        <a href="${verifyLink}" style="display:inline-block;background:#7c3aed;color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:13px 32px;border-radius:8px;letter-spacing:0.2px;">
          Verify Email Address
        </a>
      </td></tr>
    </table>

    <hr style="border:none;border-top:1px solid #f3f4f6;margin:0 0 20px 0;"/>

    <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.8;">
      If you did not create a TravelEasyHai account, you can safely ignore this email.<br/>
      This code will expire in 30 minutes for your security.
    </p>
  `;

  return transporter.sendMail({
    from: `"TravelEasyHai" <${FROM_EMAIL}>`,
    to,
    subject: `${verificationCode} — Verify your TravelEasyHai account`,
    html: emailShell(body),
  });
}

export async function sendLoginOtpEmail(to, otp, name) {
  if (!transporter) return false;

  const body = `
    <p style="margin:0 0 4px 0;font-size:20px;font-weight:800;color:#111827;line-height:1.3;">
      Your one-time login code
    </p>
    <p style="margin:0 0 28px 0;font-size:14px;color:#6b7280;line-height:1.7;">
      Hi <strong style="color:#111827;">${name}</strong>,<br/>
      Use the code below to sign in to your <strong style="color:#7c3aed;">TravelEasyHai</strong> account.<br/>
      Do not share this code with anyone.
    </p>

    <!-- OTP box -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
      <tr><td align="center">
        <div style="display:inline-block;background:#faf5ff;border:1.5px solid #ddd6fe;border-radius:12px;padding:20px 44px;text-align:center;">
          <div style="font-size:11px;font-weight:700;color:#8b5cf6;text-transform:uppercase;letter-spacing:2.5px;margin-bottom:12px;">
            One-Time Password
          </div>
          <div style="font-size:40px;font-weight:800;color:#111827;letter-spacing:12px;font-family:'Courier New',Courier,monospace;line-height:1;">
            ${otp}
          </div>
          <div style="font-size:12px;color:#9ca3af;margin-top:10px;font-weight:500;">
            Expires in <strong style="color:#7c3aed;">10 minutes</strong>
          </div>
        </div>
      </td></tr>
    </table>

    <hr style="border:none;border-top:1px solid #f3f4f6;margin:0 0 20px 0;"/>

    <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.8;">
      <strong style="color:#374151;">Security notice:</strong> TravelEasyHai will never ask for your OTP over a call, SMS, or chat.<br/>
      If you did not request this code, please ignore this email — your account remains secure.
    </p>
  `;

  return transporter.sendMail({
    from: `"TravelEasyHai" <${FROM_EMAIL}>`,
    to,
    subject: `${otp} is your TravelEasyHai login code`,
    html: emailShell(body),
  });
}

export default { sendVerificationEmail, sendLoginOtpEmail };
