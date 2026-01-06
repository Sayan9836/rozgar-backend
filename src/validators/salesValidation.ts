import Joi from "joi";

const saleItemSchema = Joi.object({
  productId: Joi.string().allow(null, "").optional(),
  productName: Joi.string().required().messages({
    "string.empty": "Product name is required",
    "any.required": "Product name is required",
  }),
  quantity: Joi.number().integer().required().messages({
    "number.base": "Quantity must be a number",
    "any.required": "Quantity is required",
  }),
  unitPrice: Joi.number().min(0).required().messages({
    "number.base": "Unit price must be a number",
    "number.min": "Unit price cannot be negative",
    "any.required": "Unit price is required",
  }),
});

export const salesValidation = {
  logSale: {
    body: Joi.object({
      items: Joi.array().items(saleItemSchema).min(1).required().messages({
        "array.min": "At least one item is required",
        "any.required": "Items array is required",
      }),
    }),
  },

  getTodaySales: {},

  getSalesHistory: {
    query: Joi.object({
      startDate: Joi.date().iso().optional(),
      endDate: Joi.date().iso().optional(),
      limit: Joi.number().integer().min(1).max(1000).optional().default(100),
    }),
  },
};
