import 'server-only';
import { cookies } from 'next/headers';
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
        throw new Error('Unauthorized');
    }
    return session;
}
