
import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  API_KEY: z.string().min(1),
  CRAWL_INTERVAL_MINUTES: z.coerce.number().positive().default(30),
  JOB_FEEDS: z.string().default("")
});

export const config = schema.parse(process.env);

export const feeds = config.JOB_FEEDS
  .split(/[,\n]/)
  .map((feed) => feed.trim())
  .filter((feed) => feed.length > 0);

if (feeds.length === 0) {
  console.warn(
    "WARNING: No RSS feeds configured. Add JOB_FEEDS to your .env file."
  );
}
