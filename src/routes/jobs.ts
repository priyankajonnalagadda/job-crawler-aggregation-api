
import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../db";

export const jobsRouter = Router();

// Validate query parameters
const jobsQuerySchema = z.object({
  q: z.string().optional(),
  location: z.string().optional(),
  company: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["newest", "oldest"]).default("newest"),
});

// GET /api/v1/jobs
// Search and retrieve jobs with pagination
jobsRouter.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = jobsQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        return res.status(400).json({
          error: "Invalid query parameters",
          details: parsed.error.flatten(),
        });
      }

      const query = parsed.data;

      const { q, location, company, page, limit, sort } = query;

      const where: any = {};

      // General search
      if (q) {
        where.OR = [
          {
            title: {
              contains: q,
              mode: "insensitive",
            },
          },
          {
            description: {
              contains: q,
              mode: "insensitive",
            },
          },
        ];
      }

      // Filter by location
      if (location) {
        where.location = {
          contains: location,
          mode: "insensitive",
        };
      }

      // Filter by company
      if (company) {
        where.company = {
          contains: company,
          mode: "insensitive",
        };
      }

      const skip = (page - 1) * limit;

      // Fetch jobs and total count
      const [items, total] = await Promise.all([
        prisma.job.findMany({
          where,
          skip,
          take: limit,
          orderBy: {
            publishedAt: sort === "newest" ? "desc" : "asc",
          },
        }),

        prisma.job.count({
          where,
        }),
      ]);

      return res.status(200).json({
        data: items,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      return next(error);
    }
  }
);

// GET /api/v1/jobs/:id
// Retrieve a single job by ID
jobsRouter.get(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const job = await prisma.job.findUnique({
        where: {
        id: String(req.params.id),
        },
      });

      if (!job) {
        return res.status(404).json({
          error: "Job not found",
        });
      }

      return res.status(200).json({
        data: job,
      });
    } catch (error) {
      return next(error);
    }
  }
);
