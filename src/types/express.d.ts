
import 'express';

declare module 'express' {
    export interface Request {
        user?: {
            uid: string;
            email: string | undefined;
            name: string | undefined;
            picture: string | undefined;
        };
    }
}
