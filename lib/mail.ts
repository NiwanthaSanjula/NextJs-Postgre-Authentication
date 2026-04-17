import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendVerificationEmail(email: string, token: string) {
    const verifyUrl = `${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}`;

    await resend.emails.send({
        from: "onboarding@resend.dev",
        to: email,
        subject: "Verify your email address",
        html: `
            <div>
                <h2>Verify your email</h2>
                <p>Click the link below to verify your email address. This link expires in 24 hours.</p>
                <a href="${verifyUrl}" style="background:#10b981;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;">
                    Verify Email
                </a>
                <p>Or copy this link: ${verifyUrl}</p>
            </div>
        `
    })
}

export async function sendPasswordResetEmail(email: string, token: string) {
    const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`

    await resend.emails.send({
        from: "onboarding@resend.dev",
        to: email,
        subject: "Reset your password",
        html: `
            <div>
                <h2>Reset your password</h2>
                <p>Click the link below to reset your password. This link expires in 1 hour.</p>
                <a href="${resetUrl}" style="background:#10b981;color:white;padding:10px 20px;border-radius:6px;text-decoration:none;">
                    Reset Password
                </a>
                <p>If you didn't request this, ignore this email.</p>
                <p>Or copy this link: ${resetUrl}</p>
            </div>
        `,
    })
}