//auth.config.ts

import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { LoginSchema } from "./lib/validations/authValidation";
import { prisma } from "./lib/prisma";
import bcrypt from "bcryptjs";

export const authConfig: NextAuthConfig = {
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
        Credentials({
            async authorize(credentials) {

                // auto login bypass after email verification
                if (credentials.isEmailVerification === "true") {
                    const user = await prisma.user.findUnique({
                        where: { email: credentials.email as string },
                    });
                    if (user?.emailVerified) return user;
                    return null;
                }

                // Validate inputs
                const validated = LoginSchema.safeParse(credentials);
                if (!validated.success) return null;

                const { email, password } = validated.data;

                // Find user in DB
                const user = await prisma.user.findUnique({
                    where: { email },
                });

                // No user or no-password ( Google user trying credentials)
                if (!user || !user.password) return null;

                // Block unverified users
                if (!user.emailVerified) {
                    throw new Error("EMAIL_NOT_VERIFIED");
                }

                const passwordMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!passwordMatch) return null;

                // Return user - Auth.js creates session from this
                return user;
            }
        })
    ],
    session: { strategy: "jwt" },
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id!;
                token.role = user.role!
            } return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
            }
            return session;
        },
    },
};