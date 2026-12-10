
import Parser from "rss-parser";
import { prisma } from "../db";
import { feeds } from "../config";
import { normalizeJob } from "./normalize";

const parser = new Parser();

export async function crawlFeed(feedUrl: string) {
  const run = await prisma.crawlRun.create({
    data: {
      source: feedUrl,
      status: "RUNNING"
    }
  });

  let fetched = 0;
  let inserted = 0;
  let duplicates = 0;

  try {
    const feed = await parser.parseURL(feedUrl);

    for (const item of feed.items) {
      fetched++;

      const job = normalizeJob(
        item,
        feed.title || new URL(feedUrl).hostname
      );

      if (!job) continue;

      try {
        await prisma.job.create({
          data: job
        });

        inserted++;
      } catch (error: any) {
        if (error.code === "P2002") {
          duplicates++;
        } else {
          throw error;
        }
      }
    }

    await prisma.crawlRun.update({
      where: { id: run.id },
      data: {
        status: "COMPLETED",
        fetched,
        inserted,
        duplicates,
        finishedAt: new Date()
      }
    });

    return {
      source: feedUrl,
      fetched,
      inserted,
      duplicates,
      status: "COMPLETED"
    };

  } catch (error: any) {
    await prisma.crawlRun.update({
      where: { id: run.id },
      data: {
        status: "FAILED",
        fetched,
        inserted,
        duplicates,
        error: String(error.message ?? error).slice(0, 1000),
        finishedAt: new Date()
      }
    });

    throw error;
  }
}

export async function crawlAll() {
  if (feeds.length === 0) {
    throw new Error(
      "No RSS feeds configured. Please add JOB_FEEDS to your .env file."
    );
  }

  const results = [];

  for (const feed of feeds) {
    try {
      const result = await crawlFeed(feed);
      results.push(result);
    } catch (error: any) {
      results.push({
        source: feed,
        status: "FAILED",
        error: String(error.message ?? error)
      });
    }
  }

  return results;
}
