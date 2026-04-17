//verify-email

import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const token = request.nextUrl.searchParams.get("token");

    if (!token) {
        return NextResponse.redirect(new URL("/login?error=invalid", request.url));
    }

    const verificationToken = await prisma.verificationToken.findUnique({
        where: { token }
    });

    if (!verificationToken) {
        return NextResponse.redirect(new URL("/login?error=invalid", request.url));
    }

    if (verificationToken.expires < new Date()) {
        await prisma.verificationToken.delete({ where: { token } });
        return NextResponse.redirect(new URL("/login?error=expired", request.url));
    }

    await prisma.user.update({
        where: { email: verificationToken.email },
        data: { emailVerified: new Date() },
    });

    await prisma.verificationToken.delete({ where: { token } });

    await signIn("credentials", {
        email: verificationToken.email,
        isEmailVerification: "true",
        redirectTo: "/"
    });

}