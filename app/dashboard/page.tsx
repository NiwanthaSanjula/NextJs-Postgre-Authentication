import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";

export default async function DashboardPage() {
    const session = await auth();

    if (!session) redirect("/login");

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md text-center">
                <h1 className="text-2xl font-bold mb-2">Dashboard</h1>
                <p className="text-gray-600 mb-1">
                    Welcome, <span className="font-semibold">{session.user?.name}</span>!
                </p>
                <p className="text-gray-500 text-sm mb-6">{session.user?.email}</p>

                <form
                    action={async () => {
                        "use server";
                        await signOut({ redirectTo: "/login" });
                    }}
                >
                    <button
                        type="submit"
                        className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition"
                    >
                        Sign Out
                    </button>
                </form>
            </div>
        </div>
    );
}