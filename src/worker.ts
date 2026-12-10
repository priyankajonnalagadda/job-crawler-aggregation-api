
import { Worker, Queue } from "bullmq";
import { connection } from "./queue";
import { crawlAll } from "./services/crawler";
import { config } from "./config";

const QUEUE_NAME = "job-crawl";

const worker = new Worker(
  QUEUE_NAME,
  async (job) => {
    console.log(`Starting crawl job: ${job.id}`);

    const results = await crawlAll();

    console.log("Crawl results:", results);

    return results;
  },
  {
    connection,
    concurrency: 1
  }
);

worker.on("completed", (job, result) => {
  console.log(`Crawl ${job.id} completed`);
  console.log(JSON.stringify(result, null, 2));
});

worker.on("failed", (job, error) => {
  console.error(`Crawl ${job?.id} failed:`, error.message);
});

async function startWorker() {
  await worker.waitUntilReady();

  const schedulerQueue = new Queue(QUEUE_NAME, {
    connection
  });

  const interval = Math.max(
    1,
    config.CRAWL_INTERVAL_MINUTES
  ) * 60_000;

  await schedulerQueue.add(
    "scheduled-crawl",
    {},
    {
      repeat: {
        every: interval
      },
      removeOnComplete: 100,
      removeOnFail: 200
    }
  );

  console.log(
    `Worker ready. Scheduled crawl every ${config.CRAWL_INTERVAL_MINUTES} minutes.`
  );
}

startWorker().catch((error) => {
  console.error("Worker startup failed:", error);
  process.exit(1);
});
