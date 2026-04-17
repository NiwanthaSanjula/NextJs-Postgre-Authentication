"use client"

import { resetPasswordAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { Eye, EyeClosed } from "lucide-react";

const initialState: { error?: string; success?: string } = {}

export default function ResetPassword() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [state, formAction, isPending] = useActionState(
        resetPasswordAction,
        initialState
    );

    // No token in URL
    if (!token) {
        return (
            <div className="text-center flex flex-col gap-4">
                <h1 className="text-2xl font-bold text-red-500">Invalid Link</h1>
                <p className="text-gray-500">No reset token found.</p>
                <Link href="/forgot-password" className="text-blue-600 hover:underline">
                    Request a new one
                </Link>
            </div>
        )
    }

    return (
        <div>
            <h1 className="text-4xl font-bold mb-2 text-emerald-400 text-center">
                Reset Password
            </h1>
            <p className="text-gray-400 text-sm text-center mb-6">
                Enter your new password below
            </p>

            {state?.success ? (
                <div className="text-center flex flex-col gap-4">
                    <div className="text-5xl">✅</div>
                    <p className="text-emerald-400 font-semibold">{state.success}</p>
                    <Link
                        href="/login"
                        className="text-blue-600 hover:underline text-sm"
                    >
                        Go to login
                    </Link>
                </div>
            ) : (
                <form action={formAction} className="flex flex-col gap-4">
                    {/* Pass token as hidden field */}
                    <input type="hidden" name="token" value={token} />

                    <FieldSet>
                        <FieldGroup>
                            <Field>
                                <FieldLabel>New Password</FieldLabel>

                                <div className="relative">
                                    <Input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="off"
                                        placeholder="Min 8 chars, 1 uppercase, 1 number"
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(prev => !prev)}
                                        className="text-gray-300 absolute right-3 top-1/2 -translate-y-1/2"
                                    >
                                        {showPassword ? (
                                            <EyeClosed size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
                            </Field>
                            <Field>
                                <FieldLabel>Confirm Password</FieldLabel>
                                <div className="relative">
                                    <Input
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        autoComplete="off"
                                        placeholder="Repeat your password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(prev => !prev)}
                                        className="text-gray-300 absolute right-3 top-1/2 -translate-y-1/2"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeClosed size={16} />
                                        ) : (
                                            <Eye size={16} />
                                        )}
                                    </button>
                                </div>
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
                        {isPending ? "Resetting..." : "Reset Password"}
                    </Button>

                </form>
            )}
        </div>
    )
}