import { Queue } from "bullmq";
import IORedis from "ioredis";
import { config } from "./config";
export const connection = new IORedis(config.REDIS_URL, { maxRetriesPerRequest: null });
export const crawlQueue = new Queue("job-crawl", { connection });
export async function enqueueCrawl() {
  return crawlQueue.add("crawl-all-feeds", {}, {
    attempts: 3, backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 100, removeOnFail: 200
  });
}