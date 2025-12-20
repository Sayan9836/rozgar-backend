import Joi from 'joi';

export const authSchema = {
    googleAuth: Joi.object({
        // Currently we rely on headers, but this is ready for future body params
        body: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        params: Joi.object({}).unknown(true),
    }),
    getMe: Joi.object({
        body: Joi.object({}).unknown(true),
        query: Joi.object({}).unknown(true),
        params: Joi.object({}).unknown(true),
    }),
};
