import type { NextRequest } from 'next/server';

/**
 * Extracts the JWT token from either:
 * 1. The `Authorization: Bearer <token>` header (for mobile/Flutter clients)
 * 2. The `token` cookie (for the web app)
 * 
 * This allows both the browser-based Next.js app and the Flutter app
 * to authenticate against the same API routes.
 */
export function getToken(req: NextRequest | Request): string | undefined {
    // 1. Try Authorization header first (mobile clients)
    const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
        return authHeader.slice(7);
    }

    // 2. Fall back to cookie (web browser)
    if ('cookies' in req && typeof (req as NextRequest).cookies?.get === 'function') {
        return (req as NextRequest).cookies.get('token')?.value;
    }

    return undefined;
}
