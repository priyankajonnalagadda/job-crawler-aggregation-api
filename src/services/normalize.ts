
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

function clean(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const result = value.replace(/\s+/g, " ").trim();

  return result.length > 0 ? result : null;
}

function extractLocation(raw: any): string | null {
  // Check common location fields supplied by different RSS feeds.
  const directLocation =
    clean(raw.location) ??
    clean(raw.locationName) ??
    clean(raw.jobLocation) ??
    clean(raw.city) ??
    clean(raw.region);

  if (directLocation) return directLocation;

  // Check structured job location data, if available.
  const structuredLocation =
    raw.jobLocation?.address?.addressLocality ??
    raw.jobLocation?.address?.addressRegion ??
    raw.jobLocation?.address?.addressCountry;

  if (typeof structuredLocation === "string") {
    return clean(structuredLocation);
  }

  // Extract an explicitly labelled location from the description.
  const text = clean(
    raw.contentSnippet ?? raw.description ?? raw.content
  );

  if (text) {
    const match = text.match(
      /(?:location|based in|headquarters)\s*:\s*([^.;\n]+)/i
    );

    if (match?.[1]) return clean(match[1]);
  }

  // Extract a location in parentheses in the job title.
  const title = clean(raw.title);
  const titleMatch = title?.match(/\(([^()]+)\)\s*$/);

  if (titleMatch?.[1]) return clean(titleMatch[1]);

  // Do not invent a location when the feed doesn't provide one.
  return null;
}

export function normalizeJob(
  raw: any,
  source: string
): NormalizedJob | null {
  const title = String(raw.title ?? "")
    .replace(/\s+/g, " ")
    .trim();

  const url = String(raw.link ?? raw.url ?? "").trim();

  if (!title || !/^https?:\/\//i.test(url)) {
    return null;
  }

  const company = clean(raw.company);

  const description =
    clean(raw.contentSnippet) ??
    clean(raw.description) ??
    clean(raw.content);

  const date = raw.isoDate ?? raw.pubDate ?? raw.publishedAt;
  const parsedDate = date ? new Date(date) : null;

  return {
    title,
    company,
    location: extractLocation(raw),
    description,
    url,
    source,
    employmentType: clean(raw.employmentType),
    tags: Array.isArray(raw.categories)
      ? raw.categories.map(String)
      : Array.isArray(raw.tags)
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
