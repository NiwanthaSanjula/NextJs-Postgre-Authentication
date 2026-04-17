"use client"

import { forgotPasswordAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Mail } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

const initialState: {
    error?: string,
    success?: string,
} = {};

export default function ForgotPasswordPage() {
    const [state, formAction, isPending] = useActionState(
        forgotPasswordAction,
        initialState
    );

    return (
        <div>
            <h1 className="text-4xl font-bold mb-2 text-emerald-400 text-center">
                Forgot Password
            </h1>

            <p className="text-gray-400 text-sm text-center mb-6">
                Enter your email and we'll send you a reset link
            </p>

            {/* Show form only if not submitted yet */}
            {!state?.success ? (
                <form action={formAction} className="flex flex-col gap-4">
                    <FieldSet>
                        <FieldGroup>
                            <Field>
                                <FieldLabel>Email</FieldLabel>
                                <Input
                                    name="email"
                                    type="email"
                                    autoComplete="off"
                                    placeholder="your@email.com"
                                    required
                                />
                            </Field>
                        </FieldGroup>
                    </FieldSet>

                    {state?.error && (
                        <p className="text-red-500 text-sm bg-red-500/25 p-2 rounded">
                            {state.error}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 font-bold"
                    >
                        {isPending ? "Sending..." : "Send Reset Link"}
                    </Button>
                </form>
            ) : (
                // Success card
                <div className="text-center flex flex-col gap-4">
                    <div className="text-5xl"><Mail className="text-emerald-500 mx-auto" /></div>
                    <p className="text-emerald-400 font-semibold">{state.success}</p>
                    <p className="text-gray-500 text-sm">
                        Check your inbox. The link expires in 1 hour.
                    </p>
                </div>
            )}

            <p className="text-center text-sm mt-6 text-gray-600">
                Remember your password?{" "}
                <Link href="/login" className="text-blue-600 hover:underline">
                    Sign in
                </Link>
            </p>
        </div>
    )
}