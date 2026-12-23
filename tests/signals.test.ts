import { describe, expect, it } from "vitest";
import { applySignals } from "@/lib/engine/signals";

describe("tactic signal rules", () => {
  it("finds the core tactics in a KYC phishing message", () => {
    const report = applySignals(
      "SBI-KYC ALERT: Dear Customer, your SBI account will be blocked today because your KYC is incomplete. Update your PAN and Aadhaar immediately at http://sbi-kyc-update.xyz/verify or your account will be frozen.",
    );
    const ids = report.findings.map((finding) => finding.id);
    expect(ids).toEqual(expect.arrayContaining(["threat", "urgency", "personal_data_request", "link_present", "generic_greeting"]));
    expect(report.ruleScore).toBeGreaterThanOrEqual(60);
    expect(report.mitigators).toHaveLength(0);
  });

  it("does not treat 'do not share this OTP' as a credential request", () => {
    const report = applySignals("482913 is your OTP for HDFC Bank net banking. Valid for 10 minutes. Do not share this OTP with anyone.");
    expect(report.findings.some((finding) => finding.id === "credential_request")).toBe(false);
    expect(report.mitigators.some((mitigator) => mitigator.id === "legit_otp_warning")).toBe(true);
    expect(report.ruleScore).toBe(0);
  });

  it("does not flag a genuine delivery OTP handover instruction", () => {
    const report = applySignals(
      "Your package is out for delivery. Please share the delivery OTP 7391 with the delivery associate only when you receive it.",
    );
    expect(report.findings.some((finding) => finding.id === "credential_request")).toBe(false);
    expect(report.ruleScore).toBeLessThan(35);
  });

  it("still flags an explicit request to share the OTP with bank staff", () => {
    const report = applySignals(
      "Dear customer, your bank account will be closed tonight. To keep it active, share the OTP you just received with our verification officer.",
    );
    const ids = report.findings.map((finding) => finding.id);
    expect(ids).toContain("credential_request");
    expect(ids).toContain("threat");
  });

  it("applies mitigating signals to legitimate refund wording", () => {
    const report = applySignals(
      "Aapka Rs 1,500 ka refund 3 working days mein original payment method mein aa jayega. Koi OTP ya PIN share karne ki zaroorat nahi hai.",
    );
    expect(report.findings.some((finding) => finding.id === "credential_request")).toBe(false);
    expect(report.mitigators.map((mitigator) => mitigator.id)).toEqual(
      expect.arrayContaining(["legit_refund_policy", "legit_otp_warning"]),
    );
    expect(report.ruleScore).toBe(0);
  });

  it("does not treat an official-app bill reminder as a payment demand", () => {
    const report = applySignals(
      "Your electricity bill for December is Rs 1,860 and is due on 4 January. View and pay through the official electricity board app.",
    );
    expect(report.findings.some((finding) => finding.id === "payment_request")).toBe(false);
    expect(report.mitigators.some((mitigator) => mitigator.id === "legit_official_channel")).toBe(true);
  });

  it("flags secrecy and digital-arrest language", () => {
    const report = applySignals(
      "This is CBI. Your Aadhaar is linked to a money laundering case. Stay on this video call and do not tell anyone. Transfer Rs 50,000 to the verification account.",
    );
    const ids = report.findings.map((finding) => finding.id);
    expect(ids).toEqual(expect.arrayContaining(["secrecy_or_isolation", "authority_impersonation", "payment_request"]));
  });

  it("flags Hinglish payment pressure and emergency language", () => {
    const report = applySignals(
      "Aapka beta accident mein hai, hospital mein Rs 30,000 turant bhejo. Ye account number hai, jaldi karo.",
    );
    const ids = report.findings.map((finding) => finding.id);
    expect(ids).toEqual(expect.arrayContaining(["payment_request", "urgency"]));
  });

  it("ignores a harmless standalone greeting", () => {
    const report = applySignals("Hello, how are you?");
    expect(report.findings).toHaveLength(0);
    expect(report.ruleScore).toBe(0);
  });
});
