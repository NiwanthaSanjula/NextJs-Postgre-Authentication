import { NextResponse } from "next/server";
import { auth } from "./auth";

export default auth((req) => {
    const isLoggedIn = !!req.auth;
    const role = req.auth?.user?.role;
    const { nextUrl } = req;

    const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
    const isAuthRoute = ["/login", "/register", "reset-password", "forgot-password", "verify-email"].includes(nextUrl.pathname);

    if (isAuthRoute) {
        if (isLoggedIn) {
            return NextResponse.redirect(new URL("/dashboard", nextUrl));
        }
        return NextResponse.next();
    }

    if (isOnDashboard && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    if (isOnDashboard && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", nextUrl));
    }
    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}