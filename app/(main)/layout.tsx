import Navbar from "@/components/navbar"

export default function mainLayout({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <div>
            <Navbar />
            {children}
        </div>
    )
}