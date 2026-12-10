
import { hashJob } from "../lib/hash";

export type NormalizedJob = {
  title: string;
  company: string | null;
  location: string | null;
  description: string | null;
  url: string;
  source: string;
  employmentType: string | null;
  tags: string[];
  publishedAt: Date | null;
  contentHash: string;
};

export function normalizeJob(
  raw: any,
  source: string
): NormalizedJob | null {
  const title = String(raw.title ?? "")
    .replace(/\s+/g, " ")
    .trim();

  const url = String(raw.link ?? raw.url ?? "").trim();

  // Validate job title and URL
  if (!title || !/^https?:\/\//i.test(url)) {
    return null;
  }

  const company = raw.company
    ? String(raw.company).trim()
    : null;

  const date = raw.isoDate ?? raw.pubDate ?? raw.publishedAt;
  const parsedDate = date ? new Date(date) : null;

  return {
    title,
    company,

    location: raw.location
      ? String(raw.location).trim()
      : null,

    description:
      raw.contentSnippet ??
      raw.description ??
      raw.content ??
      null,

    url,
    source,

    employmentType: raw.employmentType ?? null,

    tags: Array.isArray(raw.tags)
      ? raw.tags.map(String)
      : [],

    publishedAt:
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate
        : null,

    contentHash: hashJob({
      title,
      company,
      url,
    }),
  };
}
