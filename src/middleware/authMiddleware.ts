import { OAuth2Client } from 'google-auth-library';
import type { Request, Response, NextFunction } from 'express';
import { auth } from '../config/firebase.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Missing or invalid authorization header' });
        return;
    }

    const idToken = authHeader.split('Bearer ')[1];

    if (!idToken) {
        res.status(401).json({ error: 'Missing token' });
        return;
    }

    try {
        // 1. Try Firebase Verification
        const decodedToken = await auth.verifyIdToken(idToken);
        req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            name: decodedToken.name as string | undefined,
            picture: decodedToken.picture,
        };
        next();
    } catch (firebaseError: any) {
        // 2. If Firebase fails (likely 'incorrect "aud" claim'), try Google Verification
        try {
            // We verify the token, but we don't strictly enforce audience here unless configured
            // Ideally, pass `audience: process.env.GOOGLE_CLIENT_ID` to verifyIdToken
            const verifyOptions: { idToken: string; audience?: string } = {
                idToken: idToken,
            };

            if (process.env.GOOGLE_CLIENT_ID) {
                verifyOptions.audience = process.env.GOOGLE_CLIENT_ID;
            }

            const ticket = await googleClient.verifyIdToken(verifyOptions);
            const payload = ticket.getPayload();

            if (!payload || !payload.email) {
                throw new Error('Invalid Google Token payload');
            }

            req.user = {
                uid: payload.sub, // Google User ID
                email: payload.email,
                name: payload.name,
                picture: payload.picture,
            };
            next();
        } catch (googleError) {
            console.error('Token verification failed:', firebaseError.message, '+ Google fallback:', googleError);
            res.status(401).json({ error: 'Invalid or expired token' });
        }
    }
};

/**
 * Optional auth - doesn't block if no token, but populates user if present
 */
export const optionalAuthMiddleware = async (
    req: Request,
    _res: Response,
    next: NextFunction,
): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        next();
        return;
    }

    const idToken = authHeader.split('Bearer ')[1];

    if (!idToken) {
        next();
        return;
    }

    try {
        const decodedToken = await auth.verifyIdToken(idToken);
        req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            name: decodedToken.name as string | undefined,
            picture: decodedToken.picture,
        };
    } catch {
        // Token invalid, but optional so continue
    }
    next();
};
