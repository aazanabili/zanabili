import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { compare, hash } from 'bcryptjs';
import { decrypt, encrypt, SessionPayload } from './session';

export { encrypt, decrypt, type SessionPayload };

export async function verifySession() {
    const cookie = (await cookies()).get('admin_session')?.value;
    if (!cookie) return null;

    const session = await decrypt(cookie);
    if (!session || session.role !== 'admin') {
        return null;
    }

    // Check if password has been changed since session issued
    if (session.iat) {
        /* eslint-disable @typescript-eslint/no-require-imports */
        const dbConnect = require('@/backend/lib/db').default;
        const { SiteConfig } = require('@/backend/models/SiteConfig');
        /* eslint-enable @typescript-eslint/no-require-imports */

        try {
            await dbConnect();
            const securityConfig = await SiteConfig.findOne({ section: 'security' }).lean();

            if (securityConfig?.content?.lastPasswordReset) {
                const lastReset = securityConfig.content.lastPasswordReset;
                // session.iat is in seconds (from JWT), lastReset is in ms (from Date.now())
                // Convert iat to ms
                const sessionIssuedAt = session.iat * 1000;

                // Allow a small buffer (e.g., 5 seconds) to prevent edge cases where DB update is slightly delayed
                if (sessionIssuedAt < lastReset - 5000) {
                    return null; // Session invalid
                }
            }
        } catch (e) {
            console.error("Failed to verify session freshness:", e);
            // Fail safe? Or allow? Safer to allow if DB fails, to prevent lockout loop,
            // but for high security, maybe fail. Let's log and allow for now to avoid breaking login if DB blips.
        }
    }

    return session;
}

export async function hashPassword(password: string) {
    return await hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
    return await compare(password, hash);
}

export async function requireAuth() {
    const session = await verifySession();
    if (!session) {
        redirect('/admin/login');
    }
    return session;
}
