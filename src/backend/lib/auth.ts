import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { compare, hash } from 'bcryptjs';

const SECRET_KEY = process.env.ADMIN_SECRET || 'your-fallback-secret-key-change-this';
const key = new TextEncoder().encode(SECRET_KEY);

interface SessionPayload {
    role: 'admin';
    expires: number;
}

export async function encrypt(payload: SessionPayload) {
    return await new SignJWT(payload as any)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('1 day')
        .sign(key);
}

export async function decrypt(input: string): Promise<SessionPayload | null> {
    try {
        const { payload } = await jwtVerify(input, key, {
            algorithms: ['HS256'],
        });
        return payload as any;
    } catch {
        return null;
    }
}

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
