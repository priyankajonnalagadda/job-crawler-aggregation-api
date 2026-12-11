import { Router } from "express";
import { prisma } from "../db";
import { apiKeyAuth } from "../middleware/auth";
import { crawlAll } from "../services/crawler";

export const adminRouter = Router();

adminRouter.use(apiKeyAuth);

adminRouter.post("/crawl", async (req, res, next) => {
  try {
    const results = await crawlAll();

    res.status(200).json({
      message: "Crawl completed",
      results
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/crawl-runs", async (req, res, next) => {
  try {
    const runs = await prisma.crawlRun.findMany({
      take: 20,
      orderBy: { startedAt: "desc" }
    });

    res.json({ data: runs });
  } catch (error) {
    next(error);
  }
});