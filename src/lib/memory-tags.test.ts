import { describe, expect, it } from "vitest";
import { hashMemoryTagSecret, isMemoryTagClaimCode, isValidMemoryStoryDate, normalizeMemoryTagId } from "@/lib/memory-tags";

describe("Memory Tag public identifiers and secret formats", () => {
  it("normalizes valid IDs and rejects unsafe path-shaped values", () => {
    expect(normalizeMemoryTagId("mm-0001")).toBe("MM-0001");
    expect(normalizeMemoryTagId("TAG-ABC-123")).toBe("TAG-ABC-123");
    expect(normalizeMemoryTagId("../secret")).toBeNull();
    expect(normalizeMemoryTagId("x")).toBeNull();
  });

  it("accepts only a full 24-byte hex claim code", () => {
    expect(isMemoryTagClaimCode("a1".repeat(24))).toBe(true);
    expect(isMemoryTagClaimCode("A1".repeat(24))).toBe(true);
    expect(isMemoryTagClaimCode("a1".repeat(23))).toBe(false);
    expect(isMemoryTagClaimCode(`${"a1".repeat(24)}x`)).toBe(false);
  });

  it("hashes transfer and claim secrets with the documented SHA-256 format", () => {
    expect(hashMemoryTagSecret("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });

  it("rejects impossible and out-of-policy story dates", () => {
    expect(isValidMemoryStoryDate("2024-02-29")).toBe(true);
    expect(isValidMemoryStoryDate("2023-02-29")).toBe(false);
    expect(isValidMemoryStoryDate("2026-02-31")).toBe(false);
    expect(isValidMemoryStoryDate("1800-01-01")).toBe(false);
    expect(isValidMemoryStoryDate("2101-01-01")).toBe(false);
  });
});
