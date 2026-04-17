"use server"

import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs"
import { NewPasswordSchema, RegisterShema } from "../lib/validations/authValidation";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { generatePasswordResetToken, generateVerificationToken } from "@/lib/tokens";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/mail";

// Registration________________________________________________________________________________________
export async function registerAction(
    _prevState: unknown,
    formData: FormData
): Promise<{
    error?: string;
    success?: string;
    email?: string,
    fields?: {
        name: string;
        email: string;
    }
}> {

    // Get raw form values
    const raw = {
        name: formData.get("name") as string,
        email: formData.get("email") as string,
        password: formData.get("password") as string,
        confirmPassword: formData.get("confirmPassword") as string,
    };

    // Validate with zod
    const validated = RegisterShema.safeParse(raw);
    if (!validated.success) {
        return {
            error: validated.error.issues[0].message,
            fields: {
                name: raw.name,
                email: raw.email
            }
        };
    }
    const { name, email, password } = validated.data;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        return {
            error: "Email already registered",
            fields: {
                name: raw.name,
                email: raw.email
            }
        }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
        },
    });

    // Generate token and send email
    const verificationToken = await generateVerificationToken(email);
    await sendVerificationEmail(email, verificationToken.token)

    //redirect("/login")
    return { success: "true", email }
}

// LOGIN________________________________________________________________________________________________
export async function loginAction(
    _prevState: unknown,
    formData: FormData
): Promise<{ error?: string, fields?: { email: string } }> {

    const raw = {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
    };

    try {
        await signIn("credentials", {
            email: raw.email,
            password: raw.password,
            redirectTo: "/"
        });

    } catch (error) {
        if (error instanceof AuthError) {

            if (error.type === "CallbackRouteError") {
                return {
                    error: "Please verify your email first",
                    fields: {
                        email: raw.email
                    }
                }
            }

            switch (error.type) {
                case "CredentialsSignin":
                    return {
                        error: "Invalid email or password",
                        fields: {
                            email: raw.email
                        }
                    };
                default:
                    return {
                        error: "Something went wrong",
                        fields: {
                            email: raw.email
                        }
                    }
            }
        }

        // IMPORTANT: re-throw redirect errors - Next.js needs these
        throw error;
    }

    return {};
}

// Resend Verification Email________________________________________________________________________________
export async function resendVerificationAction(
    _prevState: unknown,
    formData: FormData
): Promise<{ error?: string; success?: string }> {
    const email = formData.get("email") as string;

    if (!email) return { error: "Email is required" };

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) return { error: "No action found with this email" };
    if (user.emailVerified) return { error: "Email is already verified" };

    // Rate limit - check if a token was created in last 60 seconds
    const recentToken = await prisma.verificationToken.findFirst({
        where: {
            email,
            type: "EMAIL_VERIFY",
            expires: {
                gt: new Date(Date.now() + 24 * 60 * 60 * 1000 - 60 * 1000)
            }
        }
    });

    if (recentToken) {
        return { error: "Please wait 60 seconds before requesting another email" };
    }

    const verificationToken = await generateVerificationToken(email);
    await sendVerificationEmail(email, verificationToken.token);

    return { success: "Verification email resent!" }
}


// Forgot Password_______________________________________________________________________________________
export async function forgotPasswordAction(
    _prevState: unknown,
    formData: FormData
): Promise<{ error?: string; success?: string }> {
    const email = formData.get("email") as string;

    if (!email) return { error: "Email is required" };

    const user = await prisma.user.findUnique({ where: { email } });

    // Security: always retrun success even if email not found
    // This prevents attackers from knowing which email are registered
    if (!user || !user.password) {
        return { success: "If an account with this email exists, a reset link has been sent." }
    }

    const resetToken = await generatePasswordResetToken(email);
    await sendPasswordResetEmail(email, resetToken.token);

    return { success: "Reset link sent!" }
}

// Reset Password_______________________________________________________________________________________
export async function resetPasswordAction(
    _prevState: unknown,
    formData: FormData
): Promise<{ error?: string; success?: string }> {
    const token = formData.get("token") as string;
    const password = formData.get("password") as string;
    const confirmpassword = formData.get("confirmPassword") as string;

    if (!token) return { error: "Invalid reset link" };

    if (password !== confirmpassword) {
        return { error: "Password do not match" };
    }

    const validated = NewPasswordSchema.safeParse({ password });
    if (!validated.success) {
        return { error: validated.error.issues[0].message }
    }

    const resetToken = await prisma.verificationToken.findUnique({
        where: { token }
    });

    if (!resetToken || resetToken.type !== "PASSWORD_RESET") {
        return { error: "Invalid reset link" }
    }

    if (resetToken.expires < new Date()) {
        await prisma.verificationToken.delete({ where: { token } });
        return { error: "Reset link has expired.Please request a new one." }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.update({
        where: { email: resetToken.email },
        data: { password: hashedPassword },
    });

    await prisma.verificationToken.delete({ where: { token } });

    return { success: "Password reset successfully!, Plase log in." }
}