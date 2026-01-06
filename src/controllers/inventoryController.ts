import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { prisma } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiSuccess } from "../utils/ApiSuccess.js";

const getShopId = async (userUid: string): Promise<string | null> => {
  const dbUser = await prisma.user.findUnique({
    where: { firebaseUid: userUid },
    include: { shop: true },
  });

  if (!dbUser) return null;

  if (!dbUser.shopId) {
    const newShop = await prisma.shop.create({
      data: {
        phoneNumber: `temp-${userUid}`,
        ownerName: dbUser.displayName || "Shop Owner",
      },
    });
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { shopId: newShop.id },
    });
    return newShop.id;
  }

  return dbUser.shopId;
};

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const shopId = await getShopId(user.uid);
    if (!shopId) {
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");
    }

    const products = await prisma.product.findMany({
      where: { shopId },
      orderBy: { createdAt: "desc" },
    });

    const response = new ApiSuccess(httpStatus.OK, { products });
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const shopId = await getShopId(user.uid);
    if (!shopId) {
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");
    }

    const { name, price, productQty, unit, category, barcode } = req.body;

    const product = await prisma.product.create({
      data: {
        shopId,
        name,
        price,
        productQty: productQty || 1,
        unit: unit || "pcs",
        category: category || "Other",
        barcode: barcode || null,
      },
    });

    const response = new ApiSuccess(
      httpStatus.CREATED,
      { product },
      "Product created successfully"
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

export const bulkCreateProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const shopId = await getShopId(user.uid);
    if (!shopId) {
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");
    }

    const { products } = req.body;

    const createdProducts = await prisma.product.createMany({
      data: products.map(
        (p: {
          name: string;
          price: number;
          productQty?: number;
          unit?: string;
          category?: string;
          barcode?: string;
        }) => ({
          shopId,
          name: p.name,
          price: p.price,
          productQty: p.productQty || 1,
          unit: p.unit || "pcs",
          category: p.category || "Other",
          barcode: p.barcode || null,
        })
      ),
    });

    const allProducts = await prisma.product.findMany({
      where: { shopId },
      orderBy: { createdAt: "desc" },
      take: products.length,
    });

    const response = new ApiSuccess(
      httpStatus.CREATED,
      { count: createdProducts.count, products: allProducts },
      "Products created successfully"
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const shopId = await getShopId(user.uid);
    if (!shopId) {
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");
    }

    const id = req.params.id;
    if (!id) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Product ID required");
    }

    const existing = await prisma.product.findFirst({
      where: { id, shopId },
    });

    if (!existing) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
    }

    const { name, price, productQty, unit, category, barcode } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(price !== undefined && { price }),
        ...(productQty !== undefined && { productQty }),
        ...(unit !== undefined && { unit }),
        ...(category !== undefined && { category }),
        ...(barcode !== undefined && { barcode }),
      },
    });

    const response = new ApiSuccess(
      httpStatus.OK,
      { product },
      "Product updated successfully"
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const shopId = await getShopId(user.uid);
    if (!shopId) {
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");
    }

    const id = req.params.id;
    if (!id) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Product ID required");
    }

    const existing = await prisma.product.findFirst({
      where: { id, shopId },
    });

    if (!existing) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
    }

    await prisma.product.delete({ where: { id } });

    const response = new ApiSuccess(
      httpStatus.OK,
      null,
      "Product deleted successfully"
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

export const clearAllProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const shopId = await getShopId(user.uid);
    if (!shopId) {
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");
    }

    const result = await prisma.product.deleteMany({ where: { shopId } });

    const response = new ApiSuccess(
      httpStatus.OK,
      { count: result.count },
      "All products cleared"
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};
