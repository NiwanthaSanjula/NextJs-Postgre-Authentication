export default function AuthLayout({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center">
            <div className="w-full max-w-sm md:max-w-md border p-6 rounded-xl">
                {children}
            </div>
        </div>
    )
}
