import { describe, expect, it, vi } from "vitest";
import { heuristicUrlSignals, inspectLinks, parseRdapResponse } from "@/lib/engine/link-intel";

describe("link intelligence", () => {
  it("does not flag an official bank domain", () => {
    const result = heuristicUrlSignals("https://www.sbi.co.in/web/personal-banking");
    expect(result.riskScore).toBeLessThan(15);
    expect(result.signals.some((signal) => signal.label.includes("Imitates"))).toBe(false);
  });

  it("flags a brand lookalike on a suspicious TLD", () => {
    const result = heuristicUrlSignals("http://sbi-kyc-update.xyz/verify");
    expect(result.riskScore).toBeGreaterThanOrEqual(60);
    expect(result.verdict).toBe("high");
    expect(result.signals.map((signal) => signal.label).join(" | ")).toMatch(/Imitates the brand "sbi"/);
    expect(result.signals.map((signal) => signal.label).join(" | ")).toMatch(/High-risk domain ending \.xyz/);
    expect(result.signals.map((signal) => signal.label).join(" | ")).toMatch(/No HTTPS/);
  });

  it("flags shortened links, raw IP hosts, punycode, and the @ trick", () => {
    expect(heuristicUrlSignals("https://bit.ly/abc123").signals.some((s) => s.label.includes("shortener"))).toBe(true);
    expect(heuristicUrlSignals("http://192.168.10.20/login").signals.some((s) => s.label.includes("Raw IP"))).toBe(true);
    expect(heuristicUrlSignals("https://xn--sbi-kyc.xyz/").signals.some((s) => s.label.includes("Punycode"))).toBe(true);
    expect(heuristicUrlSignals("https://www.sbi.co.in@evil-host.com/login").signals.some((s) => s.label.includes("@"))).toBe(true);
  });

  it("returns low risk for an ordinary unrelated domain", () => {
    const result = heuristicUrlSignals("https://www.example.com/articles/hello");
    expect(result.riskScore).toBeLessThan(25);
  });

  it("skipNetwork mode returns notOpened and never calls fetch", async () => {
    const fetchImpl = vi.fn();
    const links = await inspectLinks(["http://sbi-kyc-update.xyz/verify"], {
      skipNetwork: true,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(links).toHaveLength(1);
    expect(links[0].notOpened).toBe(true);
    expect(links[0].rdapStatus).toBe("skipped");
    expect(links[0].signals.some((signal) => signal.label.includes("Imitates the brand"))).toBe(true);
  });

  it("looks up RDAP only, adds domain-age risk, and never fetches the target link", async () => {
    const now = Date.parse("2026-12-23T00:00:00Z");
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      expect(url).toContain("rdap.org/domain/");
      expect(url).not.toContain("sbi.co.in@");
      return new Response(
        JSON.stringify({
          events: [{ eventAction: "registration", eventDate: "2026-12-10T00:00:00Z" }],
          entities: [{ roles: ["registrar"], vCardArray: ["vcard", [["fn", {}, "text", "Test Registrar"]]] }],
          status: ["client transfer prohibited"],
        }),
        { status: 200, headers: { "Content-Type": "application/rdap+json" } },
      );
    });

    const links = await inspectLinks(["https://my-new-site.example/"], {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      now,
      useCache: false,
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [link] = links;
    expect(link.notOpened).toBe(true);
    expect(link.rdapStatus).toBe("ok");
    expect(link.rdap?.ageDays).toBe(13);
    expect(link.rdap?.registrar).toBe("Test Registrar");
    expect(link.signals.some((signal) => signal.label === "Domain is brand new")).toBe(true);
  });

  it("parses RDAP records and computes age", () => {
    const info = parseRdapResponse(
      {
        events: [
          { eventAction: "registration", eventDate: "2026-01-01T00:00:00Z" },
          { eventAction: "expiration", eventDate: "2027-01-01T00:00:00Z" },
        ],
        status: ["active"],
      },
      Date.parse("2026-12-23T00:00:00Z"),
    );
    expect(info?.createdAt).toBe("2026-01-01T00:00:00.000Z");
    expect(info?.ageDays).toBe(356);
  });

  it("treats RDAP 404 as not_found and network errors as unavailable", async () => {
    const notFound = vi.fn(async () => new Response("not found", { status: 404 }));
    const [linkA] = await inspectLinks(["https://fake-domain.xyz/"], { fetchImpl: notFound as unknown as typeof fetch, useCache: false });
    expect(linkA.rdapStatus).toBe("not_found");
    expect(linkA.signals.some((signal) => signal.label.includes("No domain registration"))).toBe(true);

    const failing = vi.fn(async () => {
      throw new Error("offline");
    });
    const [linkB] = await inspectLinks(["https://another-fake-site.xyz/"], { fetchImpl: failing as unknown as typeof fetch, useCache: false });
    expect(linkB.rdapStatus).toBe("unavailable");
    expect(linkB.notOpened).toBe(true);
  });
});
