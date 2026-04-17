import { auth, signOut } from "@/auth"
import { Button } from "./ui/button"

export default async function Navbar() {
    const session = await auth()

    return (
        <nav className="flex items-center justify-between p-4 max-w-7xl mx-auto">
            <h1
                className="font-bold text-3xl uppercase text-emerald-500"
            >
                LOGO
            </h1>

            <form action={async () => {
                "use server"
                await signOut({ redirectTo: "/login" })
            }}>
                <Button
                    className="bg-red-500 text-white font-bold cursor-pointer "
                >
                    Sign Out
                </Button>
            </form>


        </nav>
    )
}