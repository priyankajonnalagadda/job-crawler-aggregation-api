
import { Request, Response, NextFunction } from "express";
import { config } from "../config";

export function apiKeyAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const apiKey = req.header("x-api-key")?.trim();
  const expectedKey = config.API_KEY.trim();

  if (!apiKey || apiKey !== expectedKey) {
    console.log("API authentication failed");
    console.log("Received key length:", apiKey?.length ?? 0);
    console.log("Expected key length:", expectedKey.length);

    return res.status(401).json({
      error: "Invalid API key"
    });
  }

  next();
}
