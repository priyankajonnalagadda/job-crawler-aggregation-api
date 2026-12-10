
import { Request, Response, NextFunction } from "express";
import { config } from "../config";

export function apiKeyAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const apiKey = req.header("x-api-key");

  if (apiKey !== config.API_KEY) {
    return res.status(401).json({
      error: "Invalid API key"
    });
  }

  next();
}
