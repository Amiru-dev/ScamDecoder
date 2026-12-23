import { describe, expect, it } from "vitest";
import {
  collectEvidence,
  extractAmounts,
  extractEmails,
  extractPhones,
  extractUpiIds,
  extractUrls,
  normalizeDefanged,
} from "@/lib/engine/extractors";

describe("extractors", () => {
  it("normalizes defanged links without touching the original message", () => {
    expect(normalizeDefanged("hxxps://sbi-kyc-update[.]xyz/verify")).toBe("https://sbi-kyc-update.xyz/verify");
    expect(normalizeDefanged("pay at bit[dot]ly/abc")).toBe("pay at bit.ly/abc");
  });

  it("extracts scheme, www, defanged, and bare suspicious URLs", () => {
    const message =
      "Open hxxp://sbi-kyc-update[.]xyz/verify or www.example-top.top and parcel-release.click/pay. Also see https://www.sbi.co.in.";
    const result = extractUrls(message);
    expect(result.defanged).toBe(true);
    expect(result.urls).toContain("http://sbi-kyc-update.xyz/verify");
    expect(result.urls).toContain("https://www.example-top.top");
    expect(result.urls).toContain("http://parcel-release.click/pay");
    expect(result.urls).toContain("https://www.sbi.co.in");
  });

  it("does not extract the domain of an email as a bare URL", () => {
    const { urls } = extractUrls("Write to support@bank-verify.xyz for help with your account.");
    expect(urls.some((url) => url.includes("bank-verify.xyz"))).toBe(false);
  });

  it("removes trailing punctuation from URLs", () => {
    const { urls } = extractUrls("Click http://sbi-kyc-update.xyz/verify, then wait.");
    expect(urls).toEqual(["http://sbi-kyc-update.xyz/verify"]);
  });

  it("extracts phones, UPI IDs, emails, and amounts", () => {
    const message =
      "Call 1800 123 4567 or +91 90000 00001. Send Rs 2,500 to parcelclear@upi or email scam@example.com. Pay ₹1.5 lakh or $200.";
    expect(extractPhones(message).length).toBeGreaterThanOrEqual(2);
    expect(extractUpiIds(message)).toContain("parcelclear@upi");
    expect(extractEmails(message)).toContain("scam@example.com");
    const amounts = extractAmounts(message).join(" | ");
    expect(amounts).toContain("Rs 2,500");
    expect(amounts).toContain("₹1.5 lakh");
    expect(amounts).toContain("$200");
  });

  it("collects a full evidence bundle with text stats", () => {
    const evidence = collectEvidence("URGENT! Pay Rs 499 at http://gas-bill.online NOW!!!");
    expect(evidence.urls).toEqual(["http://gas-bill.online"]);
    expect(evidence.domains).toEqual(["gas-bill.online"]);
    expect(evidence.amounts).toContain("Rs 499");
    expect(evidence.stats.exclamationCount).toBe(4);
    expect(evidence.stats.uppercaseRatio).toBeGreaterThan(0.3);
  });
});
