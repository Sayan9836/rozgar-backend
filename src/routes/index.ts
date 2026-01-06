import { Router } from 'express';
import authRoutes from './authRoutes.js';
import salesRoutes from './salesRoutes.js';
import inventoryRoutes from './inventoryRoutes.js';

const router = Router();

interface Route {
    path: string;
    route: Router;
}

const defaultRoutes: Route[] = [
    {
        path: '/auth',
        route: authRoutes,
    },
    {
        path: '/sales',
        route: salesRoutes,
    },
    {
        path: '/inventory',
        route: inventoryRoutes,
    },
];

const devRoutes: Route[] = [
    // Routes available only in development mode
    // {
    //   path: '/docs',
    //   route: docsRoute,
    // },
];

defaultRoutes.forEach((route) => {
    router.use(route.path, route.route);
});

// Mount dev routes if in development environment
if (process.env.NODE_ENV === 'development') {
    devRoutes.forEach((route) => {
        router.use(route.path, route.route);
    });
}

export default router;
