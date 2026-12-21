import { describe, expect, it } from "vitest";
import { hasContactErrors, validateContact } from "@/lib/validation";

describe("contact form validation", () => {
  it("accepts a complete, well-formed message", () => {
    const errors = validateContact({
      name: "Asha Producer",
      email: "asha@example.com",
      message: "Hi, do you ship the lavender polo to Udaipur?",
    });
    expect(hasContactErrors(errors)).toBe(false);
  });

  it("requires a name, a valid email and a real message", () => {
    expect(validateContact({ name: "", email: "", message: "" })).toMatchObject({
      name: expect.any(String),
      email: expect.any(String),
      message: expect.any(String),
    });
  });

  it("rejects malformed emails", () => {
    expect(validateContact({ name: "Asha", email: "not-an-email", message: "Hello there, friend." }).email).toBeTruthy();
    expect(validateContact({ name: "Asha", email: "a@b", message: "Hello there, friend." }).email).toBeTruthy();
  });

  it("enforces length limits", () => {
    expect(validateContact({ name: "A", email: "a@b.com", message: "Short." }).name).toBeTruthy();
    expect(validateContact({ name: "Asha", email: "a@b.com", message: "hi" }).message).toBeTruthy();
    expect(validateContact({ name: "A".repeat(121), email: "a@b.com", message: "Long enough message." }).name).toBeTruthy();
    expect(validateContact({ name: "Asha", email: "a@b.com", message: "x".repeat(4001) }).message).toBeTruthy();
  });
});
