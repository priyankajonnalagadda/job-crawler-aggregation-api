
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { jobsRouter } from "./routes/jobs";
import { adminRouter } from "./routes/admin";

export const app = express();

// Security and middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("combined"));

// Health check
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "job-crawler-api"
  });
});

// API routes
app.use("/api/v1/jobs", jobsRouter);
app.use("/api/v1/admin", adminRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});

// Error handler
app.use((
  err: any,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  const status = err.name === "ZodError" ? 400 : 500;

  res.status(status).json({
    error: status === 400
      ? "Invalid request"
      : "Internal server error"
  });
});
