import { VERDICT_LABELS } from "@/lib/engine/verdict";
import { CHANNELS, type AnalysisResult, type Language, type Severity, type Verdict } from "@/lib/types";

export const VERDICT_META: Record<
  Verdict,
  { bar: string; gauge: string; title: string; pill: string; glow: string; chip: string }
> = {
  likely_scam: {
    bar: "bg-[#ff8264]",
    gauge: "#ff8264",
    title: "text-[#ff9278]",
    pill: "bg-signal text-white",
    glow: "bg-signal/20",
    chip: "border-[#ff8264]/25 bg-[#ff8264]/12 text-[#ffb29f]",
  },
  suspicious: {
    bar: "bg-[#f3bd5c]",
    gauge: "#f3bd5c",
    title: "text-[#f6c76e]",
    pill: "bg-[#f5c56e] text-ink",
    glow: "bg-amber/20",
    chip: "border-[#f3bd5c]/25 bg-[#f3bd5c]/12 text-[#f6d28e]",
  },
  likely_legit: {
    bar: "bg-[#83d8c8]",
    gauge: "#83d8c8",
    title: "text-[#9be3d4]",
    pill: "bg-[#bfeee4] text-[#0a4a42]",
    glow: "bg-teal/25",
    chip: "border-[#83d8c8]/25 bg-[#83d8c8]/12 text-[#a9e7db]",
  },
  unclear: {
    bar: "bg-paper-light/50",
    gauge: "#cbd5d8",
    title: "text-paper-light",
    pill: "bg-white/15 text-paper-light",
    glow: "bg-white/10",
    chip: "border-white/15 bg-white/[0.06] text-paper-light/70",
  },
};

export const SEVERITY_DOT: Record<Severity, string> = {
  high: "bg-signal",
  medium: "bg-amber",
  low: "bg-muted/55",
};

export const SEVERITY_BADGE: Record<Severity, string> = {
  high: "bg-signal text-white",
  medium: "bg-[#f3bd5c] text-ink",
  low: "bg-paper-dark text-ink-soft",
};

export const SEVERITY_MARK: Record<Severity, string> = {
  high: "bg-danger-soft decoration-signal",
  medium: "bg-amber-soft decoration-amber",
  low: "bg-paper-dark decoration-muted/60",
};

export const RISK_LABEL: Record<Severity, { en: string; hi: string; pill: string }> = {
  high: { en: "High risk", hi: "उच्च जोखिम", pill: "bg-danger-soft text-danger border-danger/20" },
  medium: { en: "Suspicious", hi: "संदिग्ध", pill: "bg-amber-soft text-amber border-amber/25" },
  low: { en: "No strong signals", hi: "कोई मजबूत संकेत नहीं", pill: "bg-teal-soft text-teal border-teal/20" },
};

export const RESULT_COPY = {
  en: {
    verdict: "Scam verdict",
    whatTheyWant: "What they're after",
    doThisNow: "Do this now",
    doThisNowSub: "Tap each step once you've handled it.",
    verify: "Verify before you trust",
    ifEngaged: "If you already responded",
    insideMessage: "Inside the message",
    messageChecked: "The message we checked",
    noFlags: "No individual phrases were flagged as scam indicators.",
    linkIntel: "Link intelligence",
    linkIntelSub: "Structural checks and public registration records. We never visit the destination.",
    notOpened: "Not opened",
    noLinkSignals: "No structural red flags were found in this link.",
    rdapSkipped: "Registration lookup skipped in this offline run.",
    rdapUnavailable: "Registration lookup (RDAP) was unavailable for this domain right now.",
    rdapNotFound: "No public domain registration record was found.",
    rdapRegistered: "Registered",
    rdapRegistrar: "Registrar",
    tactics: "Tactics we found",
    tacticsSub: "The manipulation techniques detected in this message.",
    closestPlaybooks: "Closest playbooks from the knowledge base",
    trace: "How the four agents decided",
    traceSub: "The audit trail from this check — including any challenge, score adjustment, or fallback.",
    goodToKnow: "Good to know",
    checkAnother: "Check another message",
    copy: "Copy report",
    copied: "Copied!",
    print: "Print / PDF",
    localEngine: "Local ML + evidence",
    hybridEngine: "Hybrid: LLM agents + evidence",
    redFlags: "red flags",
    tacticsCount: "tactics",
    confidence: "Confidence",
    riskLabel: "Risk score",
    routineMessage: "Routine message",
    youChecked: "You checked",
    ifEngagedSub: "Act quickly — these steps matter more than anything else on this page.",
  },
  hi: {
    verdict: "स्कैम फैसला",
    whatTheyWant: "भेजने वाला क्या चाहता है",
    doThisNow: "अब क्या करें",
    doThisNowSub: "हर कदम पूरा होने पर उस पर टिक करें।",
    verify: "भरोसा करने से पहले पुष्टि करें",
    ifEngaged: "अगर आपने पहले ही जवाब दे दिया है",
    insideMessage: "संदेश के अंदर",
    messageChecked: "जिस संदेश की जाँच की गई",
    noFlags: "किसी खास वाक्यांश को स्कैम संकेत के रूप में नहीं चुना गया।",
    linkIntel: "लिंक की जानकारी",
    linkIntelSub: "लिंक की बनावट और सार्वजनिक रजिस्ट्रेशन रिकॉर्ड की जाँच। हम लिंक कभी नहीं खोलते।",
    notOpened: "नहीं खोला गया",
    noLinkSignals: "इस लिंक में बनावट से जुड़े कोई बड़े खतरे नहीं मिले।",
    rdapSkipped: "इस ऑफलाइन रन में रजिस्ट्रेशन जाँच छोड़ दी गई।",
    rdapUnavailable: "इस डोमेन का रजिस्ट्रेशन रिकॉर्ड (RDAP) अभी उपलब्ध नहीं था।",
    rdapNotFound: "सार्वजनिक डोमेन रजिस्ट्रेशन रिकॉर्ड नहीं मिला।",
    rdapRegistered: "रजिस्टर्ड",
    rdapRegistrar: "रजिस्ट्रार",
    tactics: "पहचाने गए तरीके",
    tacticsSub: "इस संदेश में पहचानी गई मनिपुलेशन तकनीकें।",
    closestPlaybooks: "नॉलेज बेस से सबसे मिलते-जुलते स्कैम पैटर्न",
    trace: "चार एजेंट्स ने कैसे तय किया",
    traceSub: "इस जाँच का ऑडिट ट्रेस — चुनौती, स्कोर बदलाव या फॉलबैक सहित (नोट्स अंग्रेज़ी में हैं)।",
    goodToKnow: "जानना ज़रूरी है",
    checkAnother: "दूसरा संदेश जाँचें",
    copy: "रिपोर्ट कॉपी करें",
    copied: "कॉपी हो गई!",
    print: "प्रिंट / PDF",
    localEngine: "लोकल ML + साक्ष्य",
    hybridEngine: "हाइब्रिड: LLM एजेंट + साक्ष्य",
    redFlags: "संदिग्ध संकेत",
    tacticsCount: "तरीके",
    confidence: "विश्वास",
    riskLabel: "जोखिम स्कोर",
    routineMessage: "सामान्य संदेश",
    youChecked: "आपने जाँचा",
    ifEngagedSub: "जल्दी करें — इस पेज पर बाकी सबसे ज़्यादा ज़रूरी यही कदम हैं।",
  },
} as const;

export function getChannelLabel(result: AnalysisResult): string {
  return CHANNELS.find((channel) => channel.id === result.input.channel)?.label ?? "Other";
}

export function getVerdictTitle(result: AnalysisResult): string {
  return VERDICT_LABELS[result.verdict][result.input.language === "hi" ? "hi" : "en"];
}

export function getVerdictShort(result: AnalysisResult): string {
  return VERDICT_LABELS[result.verdict][result.input.language === "hi" ? "hiShort" : "enShort"];
}

export function formatDuration(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.max(1, Math.round(ms))}ms`;
}

export function formatIsoDate(iso: string | undefined, language: Language): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}

export function buildReportText(result: AnalysisResult): string {
  const isHi = result.input.language === "hi";
  const label = VERDICT_LABELS[result.verdict][isHi ? "hi" : "en"];
  const copy = RESULT_COPY[isHi ? "hi" : "en"];
  const lines: string[] = [
    "ScamDecoder report",
    `${label} — risk ${result.riskScore}/100, confidence ${result.confidence}%`,
  ];
  if (result.scamTypeId !== "none") lines.push(`${isHi ? "प्रकार" : "Type"}: ${result.scamType}`);
  lines.push("", `${isHi ? "संदेश" : "Message"}: ${result.input.message}`, "", `${isHi ? "सार" : "Summary"}: ${result.summary}`, "");
  lines.push(`${copy.whatTheyWant}: ${result.whatTheyWant}`, "", `${copy.doThisNow}:`);
  result.actions.forEach((action, index) => lines.push(`${index + 1}. ${action}`));
  lines.push("", `${copy.verify}:`);
  result.verificationSteps.forEach((step, index) => lines.push(`${index + 1}. ${step}`));
  lines.push("", `${copy.ifEngaged}:`);
  result.ifAlreadyEngaged.forEach((step, index) => lines.push(`${index + 1}. ${step}`));
  if (result.redFlags.length > 0) {
    lines.push("", `${copy.insideMessage}:`);
    result.redFlags.forEach((flag, index) => lines.push(`${index + 1}. "${flag.phrase}" — ${flag.label}: ${flag.explanation}`));
  }
  if (result.links.length > 0) {
    lines.push("", `${copy.linkIntel} (${copy.notOpened.toLowerCase()}):`);
    for (const link of result.links) {
      lines.push(`- ${link.url} — risk ${link.riskScore}/100`);
      for (const signal of link.signals) lines.push(`  · ${signal.label}: ${signal.detail}`);
    }
  }
  lines.push("", `${copy.goodToKnow}:`);
  for (const limitation of result.limitations) lines.push(`- ${limitation}`);
  lines.push("", "Generated by ScamDecoder — a decision aid, not a guarantee.");
  return lines.join("\n");
}
