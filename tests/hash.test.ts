import { describe, it, expect } from "vitest";
import { hashJob } from "../src/lib/hash";
describe("hashJob", () => {
  it("creates a stable hash for the same job", () => {
    const job = { title: "Backend Engineer", company: "Acme", url: "https://example.com/1" };
    expect(hashJob(job)).toBe(hashJob(job));
  });
  it("changes when the URL changes", () => {
    expect(hashJob({ title: "A", url: "https://a.com" })).not.toBe(hashJob({ title: "A", url: "https://b.com" }));
  });
});