"use client"

import { loginAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";

const initialState: { error?: string, fields?: { email: string } } = {}

export default function LoginForm() {
    const searchParams = useSearchParams();
    const verified = searchParams.get("verified");
    const error = searchParams.get("error");

    const [state, formAction, isPending] = useActionState(
        loginAction,
        initialState
    )

    const [showPassword, setShowPassword] = useState(false)

    return (
        <div>
            <div className="">
                <h1 className="text-4xl font-bold mb-8 text-emerald-400 text-center">
                    Welcome back
                </h1>

                <button
                    onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                    className="flex items-center justify-center gap-4 border p-2 rounded-lg w-full font-medium hover:bg-gray-500/25 transition-colors cursor-pointer mb-4"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Continue with Google
                </button>

                <div className="flex items-center gap-2 mb-4">
                    <hr className="flex-1" />
                    <span className="text-sm text-gray-400">or</span>
                    <hr className="flex-1" />
                </div>

                <form action={formAction} className="flex flex-col gap-6 w-full">
                    <FieldSet>
                        <FieldGroup>
                            <Field>
                                <FieldLabel>Email</FieldLabel>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="off"
                                    placeholder="email address"
                                    required
                                    defaultValue={state?.fields?.email}
                                />
                            </Field>
                            <Field>
                                <FieldLabel>Password</FieldLabel>

                                <div className="relative">
                                    <Input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="off"
                                        placeholder="Password" required
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(prev => !prev)}
                                        className="text-gray-300 absolute right-3 top-1/2 -translate-y-1/2"  >
                                        {
                                            showPassword ? <EyeOff size={16} /> : <Eye size={16} />
                                        }
                                    </button>
                                </div>
                            </Field>
                        </FieldGroup>
                    </FieldSet>

                    <div className="flex justify-end">
                        <Link
                            href="/forgot-password"
                            className="text-sm text-blue-600 hover:underline"
                        >
                            Forgot password?
                        </Link>
                    </div>

                    {state?.error && (
                        <p className="text-red-500 text-sm bg-red-500/25 p-2 rounded">
                            {state.error}
                        </p>
                    )}

                    {verified === "true" && (
                        <p className="text-green-500 text-sm bg-green-500/25 p-2 rounded">
                            Email verified successfully. You can now login.
                        </p>
                    )}

                    {error === "invalid" && (
                        <p className="text-red-500 text-sm bg-red-500/25 p-2 rounded mb-4 text-center">
                            Invalid or already used verification link.
                        </p>
                    )}
                    {error === "expired" && (
                        <p className="text-red-500 text-sm bg-red-500/25 p-2 rounded mb-4 text-center">
                            Verification link expired. Please register again.
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={isPending}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 font-bold"
                    >
                        {isPending ? "Signing in..." : "Sign In"}
                    </Button>
                </form>

                <p className="text-center text-sm mt-4 text-gray-600">
                    Don't have an account?{" "}
                    <Link href="/register" className="text-blue-600 hover:underline">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    )
}