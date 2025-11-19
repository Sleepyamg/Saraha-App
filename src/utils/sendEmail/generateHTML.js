export function generateVerificationEmail(name,otp) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Verification Code</title>
  </head>
  <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: auto; background-color: #fff; border-radius: 8px; padding: 20px;">
      <tr>
        <td style="text-align: center;">
          <h2>Hello ${escapeHtml(name)},</h2>
          <p>Your verification code is:</p>
          <h1 style="background: #222; color: #fff; display: inline-block; padding: 10px 20px; border-radius: 6px;">${escapeHtml(
            otp
          )}</h1>
          <p style="margin-top: 20px;">Thanks for joining us!</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
