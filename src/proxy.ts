import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './localization/routing';
import { decrypt } from './backend/lib/session';

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    // 1. Secure Admin Routes
    if (pathname.startsWith('/admin')) {
        // Allow public access to login page
        if (pathname === '/admin/login') {
            return NextResponse.next();
        }

        const authCookie = request.cookies.get('admin_session');
        if (!authCookie) {
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }

        try {
            const session = await decrypt(authCookie.value);
            // Strict RBAC: Must be present, valid, and have 'admin' role
            if (!session || session.role !== 'admin') {
                /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                console.warn(`[Security] Unauthorized access attempt to ${pathname} from IP ${(request as any).ip || 'unknown'}`);
                return NextResponse.redirect(new URL('/admin/login', request.url));
            }
        } catch (error) {
            // If decryption fails (tampered cookie), redirect to login
            console.error('[Security] Session decryption failed:', error);
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }

        return NextResponse.next();
    }

    // 2. Internationalization Middleware for public routes
    return intlMiddleware(request);
}

export const config = {
    matcher: ['/', '/(ar|en|de)/:path*', '/admin/:path*']
};
