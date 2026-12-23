import type { Channel } from "@/lib/types";

export interface SampleCase {
  id: string;
  chipLabel: string;
  title: string;
  blurb: string;
  channel: Channel;
  text: string;
  tag: string;
  tone: "danger" | "warning" | "safe" | "info";
}

export const SAMPLES: SampleCase[] = [
  {
    id: "kyc",
    chipLabel: "KYC block",
    title: "The “account will be blocked” SMS",
    blurb: "A fake KYC deadline, a shortened-looking domain, and a demand for PAN and Aadhaar.",
    channel: "sms",
    tag: "Bank / KYC impersonation",
    tone: "danger",
    text: "SBI-KYC ALERT: Dear Customer, your SBI account will be blocked today because your KYC is incomplete. Update your PAN and Aadhaar immediately at http://sbi-kyc-update.xyz/verify or your account will be frozen.",
  },
  {
    id: "parcel",
    chipLabel: "Parcel fee",
    title: "The “parcel held at customs” text",
    blurb: "A fake courier notice that invents illegal contents and demands a clearance fee.",
    channel: "sms",
    tag: "Parcel / customs fee",
    tone: "warning",
    text: "DHL Express: Your parcel is held at customs for containing prohibited items. Pay the clearance fee of Rs 3,200 at http://dhl-customs-clear.top within 24 hours or the package will be destroyed.",
  },
  {
    id: "digital-arrest",
    chipLabel: "Digital arrest",
    title: "The “CBI officer on video call” script",
    blurb: "Authority, secrecy, and a stay-on-the-call instruction — the digital-arrest playbook.",
    channel: "call",
    tag: "Digital arrest",
    tone: "danger",
    text: "This is Inspector Sharma from the CBI Cyber Crime Branch. A money laundering case has been registered against your Aadhaar. Stay on this video call, do not tell anyone, and transfer Rs 50,000 to the government verification account now.",
  },
  {
    id: "job",
    chipLabel: "Fake job",
    title: "The “earn ₹3,000 a day” job offer",
    blurb: "Easy money for liking videos, followed by a registration fee to “activate” your account.",
    channel: "whatsapp",
    tag: "Fake job / task scam",
    tone: "warning",
    text: "Congratulations! You are selected for a part-time online job. Earn Rs 3,000 daily by liking videos on YouTube. Pay a one-time registration fee of Rs 500 on UPI to activate your account.",
  },
  {
    id: "legit-otp",
    chipLabel: "Real OTP alert",
    title: "A genuine bank OTP alert",
    blurb: "Looks alarming at a glance, but it never asks for the code — and warns you not to share it.",
    channel: "sms",
    tag: "Routine OTP alert",
    tone: "safe",
    text: "482913 is your OTP for HDFC Bank net banking. Valid for 10 minutes. Do not share this OTP with anyone, including bank staff.",
  },
];

export const SAMPLE_MAP: Record<string, SampleCase> = Object.fromEntries(SAMPLES.map((sample) => [sample.id, sample]));
