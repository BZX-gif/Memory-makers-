import { createHash } from "node:crypto";

const TAG_ID_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,31}$/i;
const CLAIM_CODE_PATTERN = /^[a-f0-9]{48}$/i;

export function normalizeMemoryTagId(value: string) {
  return TAG_ID_PATTERN.test(value) ? value.toUpperCase() : null;
}

export function isMemoryTagClaimCode(value: string) {
  return CLAIM_CODE_PATTERN.test(value);
}

export function hashMemoryTagSecret(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function isValidMemoryStoryDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  const year = date.getUTCFullYear();
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && year >= 1900 && year <= 2100;
}
