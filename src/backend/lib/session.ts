import { SignJWT, jwtVerify } from 'jose';

const SECRET_KEY = process.env.ADMIN_SECRET || 'your-fallback-secret-key-change-this';
const key = new TextEncoder().encode(SECRET_KEY);

export interface SessionPayload {
    role: 'admin';
    expires: number;
    iat?: number;
    [key: string]: any;
}

export async function encrypt(payload: SessionPayload) {
    return await new SignJWT(payload)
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
        return payload as SessionPayload;
    } catch (error) {
        return null;
    }
}
