import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './localization/routing';

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Handle Admin Routes
    if (pathname.startsWith('/admin')) {
        // Allow login page
        if (pathname === '/admin/login') {
            return NextResponse.next();
        }

        // Check for auth cookie
        const authCookie = request.cookies.get('admin_session');

        // In a real app, verify the token. Here we just check existence and value against secret.
        // For simplicity, we are checking if cookie is set.
        if (!authCookie || authCookie.value !== process.env.ADMIN_SECRET) {
            // Only redirect if NOT on login page
            const loginUrl = new URL('/admin/login', request.url);
            return NextResponse.redirect(loginUrl);
        }

        return NextResponse.next();
    }

    // Handle Internationalized Routes
    return intlMiddleware(request);
}

export const config = {
    // Update matcher to include admin
    matcher: ['/', '/(ar|en|de)/:path*', '/admin/:path*']
};
