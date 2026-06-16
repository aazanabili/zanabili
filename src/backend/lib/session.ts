import { SignJWT, jwtVerify } from 'jose';

function getSecretKey(): Uint8Array {
    const secret = process.env.ADMIN_SECRET;
    if (!secret) {
        throw new Error('ADMIN_SECRET environment variable is not set. JWT signing requires a secure secret.');
    }
    if (secret.length < 16) {
        throw new Error('ADMIN_SECRET must be at least 16 characters for HS256 security.');
    }
    return new TextEncoder().encode(secret);
}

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
        .sign(getSecretKey());
}

export async function decrypt(input: string): Promise<SessionPayload | null> {
    try {
        const { payload } = await jwtVerify(input, getSecretKey(), {
            algorithms: ['HS256'],
        });
        return payload as SessionPayload;
    } catch (error) {
        return null;
    }
}
