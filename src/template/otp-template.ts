interface OtpVerificationTemplateInput {
  otp: string;
  expiresInMinutes?: number;
  appName?: string;
}

export const otpVerificationTemplate = ({ otp, expiresInMinutes = 5, appName = "Your App" }: OtpVerificationTemplateInput): string => {
  const safeAppName = escapeHtml(appName);
  const safeOtp = escapeHtml(otp);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify your email</title>
</head>

<body style="
  margin: 0;
  padding: 0;
  background-color: #f4f7fb;
  font-family: Arial, Helvetica, sans-serif;
  color: #1e293b;
">

  <table width="100%" cellpadding="0" cellspacing="0"
    style="padding: 40px 16px; background-color: #f4f7fb;">
    <tr>
      <td align="center">

        <table width="100%" cellpadding="0" cellspacing="0"
          style="
            max-width: 520px;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            border: 1px solid #e2e8f0;
          ">

          <!-- Header -->
          <tr>
            <td style="
              padding: 32px 40px;
              text-align: center;
              background-color: #064e3b;
            ">
              <h1 style="
                margin: 0;
                color: #ffffff;
                font-size: 25px;
                font-weight: 700;
              ">
                ${safeAppName}
              </h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px;">

              <h2 style="
                margin: 0 0 16px;
                font-size: 23px;
                color: #0f172a;
              ">
                Verify your email address
              </h2>

              <p style="
                margin: 0 0 12px;
                font-size: 15px;
                line-height: 24px;
                color: #475569;
              ">
                Hello,
              </p>

              <p style="
                margin: 0 0 28px;
                font-size: 15px;
                line-height: 24px;
                color: #475569;
              ">
                Thank you for getting started with ${safeAppName}.
                Please use the verification code below to verify
                your email address.
              </p>

              <!-- OTP -->
              <div style="
                padding: 24px;
                background-color: #f0fdf4;
                border: 1px solid #bbf7d0;
                border-radius: 12px;
                text-align: center;
              ">
                <p style="
                  margin: 0 0 12px;
                  font-size: 12px;
                  font-weight: 600;
                  letter-spacing: 1.5px;
                  color: #166534;
                  text-transform: uppercase;
                ">
                  Your verification code
                </p>

                <h1 style="
                  margin: 0;
                  font-size: 36px;
                  letter-spacing: 10px;
                  color: #064e3b;
                  font-weight: 700;
                  font-family: monospace;
                ">
                  ${safeOtp}
                </h1>
              </div>

              <p style="
                margin: 24px 0 0;
                font-size: 14px;
                line-height: 22px;
                color: #64748b;
                text-align: center;
              ">
                This code will expire in
                <strong>${expiresInMinutes} minutes</strong>.
                Please do not share it with anyone.
              </p>

              <hr style="
                margin: 32px 0;
                border: 0;
                border-top: 1px solid #e2e8f0;
              " />

              <p style="
                margin: 0;
                font-size: 13px;
                line-height: 21px;
                color: #64748b;
              ">
                If you didn't request this verification code,
                you can safely ignore this email. Someone may have
                entered your email address by mistake.
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="
              padding: 24px 40px;
              background-color: #f8fafc;
              text-align: center;
            ">
              <p style="
                margin: 0;
                font-size: 12px;
                color: #94a3b8;
              ">
                © ${new Date().getFullYear()} ${safeAppName}.
                All rights reserved.
              </p>

              <p style="
                margin: 8px 0 0;
                font-size: 12px;
                color: #94a3b8;
              ">
                This is an automated email. Please do not reply.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
  `;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}
