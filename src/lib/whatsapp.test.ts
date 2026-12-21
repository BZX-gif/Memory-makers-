import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

describe("WhatsApp contact links", () => {
  it("uses the official click-to-chat URL with proper encoding", () => {
    const url = buildWhatsAppUrl("Hello Memory Makers, I have a question!");
    expect(url).toBe("https://wa.me/918128464638?text=Hello%20Memory%20Makers%2C%20I%20have%20a%20question!");
  });

  it("refuses empty messages", () => {
    expect(buildWhatsAppUrl("   ")).toBeNull();
  });

  it("refuses malformed numbers instead of linking to a fake destination", () => {
    expect(buildWhatsAppUrl("Hello", "")).toBeNull();
    expect(buildWhatsAppUrl("Hello", "not-a-number")).toBeNull();
    expect(buildWhatsAppUrl("Hello", "0000000000")).toBeNull();
  });

  it("encodes line breaks safely", () => {
    const url = buildWhatsAppUrl("Line one\nLine two");
    expect(url).toContain("Line%20one%0ALine%20two");
  });
});
