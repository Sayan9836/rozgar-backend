import type { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validate = (schema: Joi.ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const { error } = schema.validate(
            {
                body: req.body,
                query: req.query,
                params: req.params,
            },
            { abortEarly: false, stripUnknown: true }
        );

        if (error) {
            const errorMessage = error.details
                .map((detail) => detail.message)
                .join(', ');

            res.status(400).json({
                error: 'Validation Error',
                details: errorMessage,
            });
            return;
        }

        next();
    };
};
