import { Router } from "express";
import { enqueueCrawl } from "../queue";
import { prisma } from "../db";
import { apiKeyAuth } from "../middleware/auth";
export const adminRouter = Router();
adminRouter.use(apiKeyAuth);
adminRouter.post("/crawl", async (_req, res, next) => {
  try { const job = await enqueueCrawl(); res.status(202).json({ message: "Crawl queued", queueJobId: job.id }); }
  catch (e) { next(e); }
});
adminRouter.get("/crawl-runs", async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const runs = await prisma.crawlRun.findMany({ take: limit, orderBy: { startedAt: "desc" } });
    res.json({ data: runs });
  } catch (e) { next(e); }
});