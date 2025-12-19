import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './localization/routing';
import { decrypt } from './backend/lib/session';

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    if (pathname.startsWith('/admin')) {
        if (pathname === '/admin/login') {
            return NextResponse.next();
        }

        const authCookie = request.cookies.get('admin_session');
        if (!authCookie) {
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }

        const session = await decrypt(authCookie.value);
        if (!session || session.role !== 'admin') {
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }

        return NextResponse.next();
    }

    return intlMiddleware(request);
}

export const config = {
    matcher: ['/', '/(ar|en|de)/:path*', '/admin/:path*']
};
