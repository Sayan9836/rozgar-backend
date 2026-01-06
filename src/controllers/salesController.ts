import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { prisma } from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiSuccess } from "../utils/ApiSuccess.js";

interface SaleItemInput {
  productId?: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

/**
 * POST /api/sales - Log a new sale with multiple items
 */
export const logSale = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const { items } = req.body as { items: SaleItemInput[] };

    const dbUser = await prisma.user.findUnique({
      where: { firebaseUid: user.uid },
      include: { shop: true },
    });

    if (!dbUser) {
      throw new ApiError(httpStatus.NOT_FOUND, "User not found");
    }

    let shopId = dbUser.shopId;
    if (!shopId) {
      const newShop = await prisma.shop.create({
        data: {
          phoneNumber: `temp-${user.uid}`,
          ownerName: dbUser.displayName || "Shop Owner",
        },
      });
      await prisma.user.update({
        where: { id: dbUser.id },
        data: { shopId: newShop.id },
      });
      shopId = newShop.id;
    }

    const totalAmount = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );

    const sale = await prisma.sale.create({
      data: {
        shopId,
        totalAmount,
        items: {
          create: items.map((item) => ({
            productId: item.productId || null,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.quantity * item.unitPrice,
          })),
        },
      },
      include: { items: true },
    });

    const response = new ApiSuccess(
      httpStatus.CREATED,
      { sale },
      "Sale logged successfully"
    );
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/sales/today - Get today's sales for the current user's shop
 */
export const getTodaySales = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const dbUser = await prisma.user.findUnique({
      where: { firebaseUid: user.uid },
      include: { shop: true },
    });

    if (!dbUser?.shopId) {
      const response = new ApiSuccess(httpStatus.OK, {
        sales: [],
        total: 0,
        count: 0,
      });
      res.status(response.statusCode).json(response);
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const sales = await prisma.sale.findMany({
      where: {
        shopId: dbUser.shopId,
        createdAt: { gte: today, lt: tomorrow },
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    const total = sales.reduce((sum, sale) => sum + (sale.totalAmount || 0), 0);

    const response = new ApiSuccess(httpStatus.OK, {
      sales,
      total,
      count: sales.length,
    });
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/sales/history - Get sales history with optional date filtering
 */
export const getSalesHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = req.user;
    if (!user?.uid) {
      throw new ApiError(httpStatus.UNAUTHORIZED, "Not authenticated");
    }

    const { startDate, endDate, limit = 100 } = req.query;

    const dbUser = await prisma.user.findUnique({
      where: { firebaseUid: user.uid },
      include: { shop: true },
    });

    if (!dbUser?.shopId) {
      const response = new ApiSuccess(httpStatus.OK, {
        sales: [],
        total: 0,
        count: 0,
      });
      res.status(response.statusCode).json(response);
      return;
    }

    const whereClause: Record<string, unknown> = { shopId: dbUser.shopId };

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        (whereClause.createdAt as Record<string, Date>).gte = new Date(
          startDate as string
        );
      }
      if (endDate) {
        (whereClause.createdAt as Record<string, Date>).lte = new Date(
          endDate as string
        );
      }
    }

    const sales = await prisma.sale.findMany({
      where: whereClause,
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: Number(limit),
    });

    const total = sales.reduce((sum, sale) => sum + (sale.totalAmount || 0), 0);

    const response = new ApiSuccess(httpStatus.OK, {
      sales,
      total,
      count: sales.length,
    });
    res.status(response.statusCode).json(response);
  } catch (error) {
    next(error);
  }
};
