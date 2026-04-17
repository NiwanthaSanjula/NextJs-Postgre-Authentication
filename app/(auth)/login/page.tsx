import { auth } from "@/auth"
import { redirect } from "next/navigation";
import LoginForm from "./login-form";

const initialState: { error?: string, fields?: { email: string } } = {}

export default async function Login() {
    const session = await auth();

    // Protection: If already logged in, skip the login page
    if (session) {
        redirect("/dashboard")
    }

    return (
        <main className="max-w-7xl mx-auto">
            <LoginForm />
        </main>
    )

}