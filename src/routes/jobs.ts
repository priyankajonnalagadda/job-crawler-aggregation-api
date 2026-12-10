import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
export const jobsRouter = Router();
jobsRouter.get("/", async (req, res, next) => {
  try {
    const query = z.object({
      q: z.string().optional(), location: z.string().optional(), company: z.string().optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      sort: z.enum(["newest", "oldest"]).default("newest")
    }).parse(req.query);
    const where: any = {};
    if (query.q) where.OR = [
      { title: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } }
    ];
    if (query.location) where.location = { contains: query.location, mode: "insensitive" };
    if (query.company) where.company = { contains: query.company, mode: "insensitive" };
    const [items, total] = await Promise.all([
      prisma.job.findMany({ where, skip: (query.page - 1) * query.limit, take: query.limit,
        orderBy: { publishedAt: query.sort === "newest" ? "desc" : "asc" } }),
      prisma.job.count({ where })
    ]);
    res.json({ data: items, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } });
  } catch (e) { next(e); }
});
jobsRouter.get("/:id", async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({ where: { id: req.params.id } });
    if (!job) return res.status(404).json({ error: "Job not found" });
    res.json({ data: job });
  } catch (e) { next(e); }
});