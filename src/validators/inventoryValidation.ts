import Joi from "joi";

const productSchema = Joi.object({
  name: Joi.string().required().min(1).max(100),
  price: Joi.number().required().min(0),
  productQty: Joi.number().integer().min(1).default(1),
  unit: Joi.string().valid("g", "kg", "ml", "L", "pcs").default("pcs"),
  category: Joi.string()
    .valid("Dairy", "Bakery", "Snacks", "Grocery", "Other")
    .default("Other"),
  barcode: Joi.string().optional().allow(null, ""),
});

const updateProductSchema = Joi.object({
  name: Joi.string().min(1).max(100),
  price: Joi.number().min(0),
  productQty: Joi.number().integer().min(1),
  unit: Joi.string().valid("g", "kg", "ml", "L", "pcs"),
  category: Joi.string().valid("Dairy", "Bakery", "Snacks", "Grocery", "Other"),
  barcode: Joi.string().optional().allow(null, ""),
}).min(1);

export const inventoryValidation = {
  createProduct: {
    body: productSchema,
  },

  updateProduct: {
    params: Joi.object({
      id: Joi.string().required(),
    }),
    body: updateProductSchema,
  },

  deleteProduct: {
    params: Joi.object({
      id: Joi.string().required(),
    }),
  },

  bulkCreate: {
    body: Joi.object({
      products: Joi.array().items(productSchema).min(1).required(),
    }),
  },
};
