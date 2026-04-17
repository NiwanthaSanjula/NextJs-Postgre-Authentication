import { prisma } from "./prisma";
import { v4 as uuidv4 } from "uuid";

export async function generateVerificationToken(email: string) {
    const token = uuidv4();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Delete any existing token for this email
    await prisma.verificationToken.deleteMany({
        where: {
            email,
            type: "EMAIL_VERIFY"
        }
    });

    // Create new token
    const verificationToken = await prisma.verificationToken.create({
        data: {
            email,
            token,
            type: "EMAIL_VERIFY",
            expires
        },
    });

    return verificationToken;
}

export async function generatePasswordResetToken(email: string) {
    const token = uuidv4();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins only

    await prisma.verificationToken.deleteMany({
        where: { email, type: "PASSWORD_RESET" },
    });

    const resetToken = await prisma.verificationToken.create({
        data: {
            email,
            token,
            type: "PASSWORD_RESET",
            expires,
        },
    });

    return resetToken;
}