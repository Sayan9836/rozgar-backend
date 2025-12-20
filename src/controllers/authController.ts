import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db.js';

/**
 * POST /api/auth/google
 * Authenticates a user with their Firebase token and creates/updates user in DB.
 *
 * The Firebase token should be verified by authMiddleware before this runs.
 */
export const googleAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const user = req.user;

        if (!user || !user.uid || !user.email) {
            res.status(400).json({ error: 'Invalid user data from Firebase' });
            return;
        }

        // Upsert user - create if doesn't exist, update if exists
        const dbUser = await prisma.user.upsert({
            where: { firebaseUid: user.uid },
            update: {
                email: user.email,
                displayName: user.name || null,
                photoUrl: user.picture || null,
            },
            create: {
                firebaseUid: user.uid,
                email: user.email,
                displayName: user.name || null,
                photoUrl: user.picture || null,
            },
            include: {
                shop: true,
            },
        });

        res.status(200).json({
            message: 'Authentication successful',
            user: {
                id: dbUser.id,
                email: dbUser.email,
                displayName: dbUser.displayName,
                photoUrl: dbUser.photoUrl,
                hasShop: !!dbUser.shop,
                shop: dbUser.shop,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/auth/me
 * Returns the current authenticated user's profile.
 */
export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const user = req.user;

        if (!user || !user.uid) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const dbUser = await prisma.user.findUnique({
            where: { firebaseUid: user.uid },
            include: {
                shop: true,
            },
        });

        if (!dbUser) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.status(200).json({
            user: {
                id: dbUser.id,
                email: dbUser.email,
                displayName: dbUser.displayName,
                photoUrl: dbUser.photoUrl,
                hasShop: !!dbUser.shop,
                shop: dbUser.shop,
            },
        });
    } catch (error) {
        next(error);
    }
};
