import { createHash } from "node:crypto";
export function hashJob(input: { title: string; company?: string | null; url: string }) {
  const canonical = `${input.title.trim().toLowerCase()}|${(input.company ?? "").trim().toLowerCase()}|${input.url.trim().toLowerCase()}`;
  return createHash("sha256").update(canonical).digest("hex");
}