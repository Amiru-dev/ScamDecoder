import type { Severity } from "@/lib/types";

export interface SignalFinding {
  id: string;
  label: string;
  severity: Severity;
  weight: number;
  evidence: string;
  explanation: string;
  playbookId?: string;
}

export interface MitigatorFinding {
  id: string;
  label: string;
  weight: number;
  evidence: string;
  explanation: string;
}

export interface SignalReport {
  findings: SignalFinding[];
  mitigators: MitigatorFinding[];
  rawPositiveScore: number;
  rawMitigatorScore: number;
  ruleScore: number;
}

interface MatchContext {
  text: string;
  index: number;
  message: string;
}

interface SignalRule {
  id: string;
  label: string;
  severity: Severity;
  weight: number;
  explanation: string;
  patterns: RegExp[];
  playbookId?: string;
  accept?: (match: MatchContext) => boolean;
}

interface MitigatorRule {
  id: string;
  label: string;
  weight: number;
  explanation: string;
  patterns: RegExp[];
}

function cleanPhrase(text: string): string {
  return text.replace(/\s+/g, " ").replace(/^[\s,;:.-]+|[\s,;:.-]+$/g, "").slice(0, 180);
}

function negatedBefore(message: string, index: number): boolean {
  const prefix = message.slice(Math.max(0, index - 18), index);
  return /(?:\b(?:not|never|don'?t|doesn'?t|without|no need to)\s+|(?:नहीं|मत)\s*)$/i.test(prefix);
}

function isNegatedWindow(message: string, index: number, length: number): boolean {
  const window = message.slice(Math.max(0, index - 8), Math.min(message.length, index + length + 42));
  return /\b(?:not required|no need|not needed|never|nahi|mat)\b|नहीं|मत/i.test(window);
}

const DELIVERY_OTP_CONTEXT =
  /\b(?:delivery|rider|delivery associate|order arrives|receive (?:it|your order|the order))\b/i;
const FINANCIAL_CONTEXT =
  /\b(?:bank|account|wallet|upi|card|kyc|refund|cashback|password|net ?banking|loan|prize|reward)\b/i;

const RULES: SignalRule[] = [
  {
    id: "credential_request",
    label: "Asks for OTP, PIN, password, or card details",
    severity: "high",
    weight: 34,
    playbookId: "kyc_bank",
    explanation:
      "A genuine bank, wallet, delivery service, or company never asks you to share an OTP, UPI PIN, password, CVV, or full card details. Sharing these can empty your account.",
    patterns: [
      /\b(?:share|send|tell|give|forward|read(?:\s+out)?|provide|submit|enter(?:ing)?|confirm|verify)\b[^.!?\n]{0,55}?\b(?:otp|one[- ]time password|upi pin|atm pin|debit card pin|card pin|cvv|password|card number|card details|debit card|credit card|net ?banking (?:password|login|credentials?))\b/giu,
      /\b(?:otp|upi pin|cvv|password)\b[^.!?\n]{0,28}?\b(?:share|bhejo|batao|send)\b/giu,
      /\b(?:approve|accept)\b[^.!?\n]{0,30}?\b(?:collect request|payment request|upi mandate)\b/giu,
    ],
    accept: ({ message, index, text }) => {
      if (negatedBefore(message, index)) return false;
      if (DELIVERY_OTP_CONTEXT.test(text) && !FINANCIAL_CONTEXT.test(message)) return false;
      if (isNegatedWindow(message, index, text.length)) return false;
      return true;
    },
  },
  {
    id: "personal_data_request",
    label: "Requests sensitive identity details",
    severity: "medium",
    weight: 16,
    playbookId: "kyc_bank",
    explanation:
      "The message pushes you to submit or update Aadhaar, PAN, date of birth, or card details through an untrusted channel. Enter identity details only on the official app or website you opened yourself.",
    patterns: [
      /\b(?:submit|share|send|provide|enter|update|verify|confirm)\b[^.!?\n]{0,50}?\b(?:aadhaar|aadhar|pan card|pan number|date of birth|mother'?s maiden name|card number|cvv|card details)\b/giu,
      /\b(?:aadhaar|aadhar|pan|card details)\b[^.!?\n]{0,25}?\b(?:share|bhejo|batao|send|update)\b/giu,
    ],
    accept: ({ message, index, text }) =>
      !negatedBefore(message, index) && !isNegatedWindow(message, index, text.length),
  },
  {
    id: "payment_request",
    label: "Asks you to pay or transfer money",
    severity: "high",
    weight: 22,
    explanation:
      "The message wants you to move money — a fee, deposit, bill, or transfer — often before you have any reason to trust the sender. Verify the request in the official app before paying anyone.",
    patterns: [
      /\b(?:pay|transfer|send|deposit(?:ing)?|invest(?:ing)?|remit|wire|settle|credit)\b[^.!?\n]{0,42}?\b(?:rs\.?|inr|₹|\$|usd|amount|money|fee|charge|deposit|gst|tax|dues?|bill|clearance|payment|emi)\b/giu,
      /\b(?:processing|registration|joining|training|clearance|customs|delivery|security|verification|refundable|release|handling|redelivery|allotment|joining kit|unpaid|pending|outstanding|due|one[- ]time|additional|small)\s+(?:fee|charge|deposit|amount|cost|kit|dues?|bill|payment)\b/giu,
      /\b(?:bill|dues?|fee|payment)\b\s+(?:is|are)\s+(?:unpaid|pending|overdue|due)\b/giu,
      /\b(?:pay|transfer|deposit|send|settle|bhejo|jama)\b[^.!?\n]{0,45}?\b(?:this account|our account|this upi|our upi|account number|upi id|upi|agent|officer|executive|friend'?s account|wallet|link|qr|rupaye|paise)\b/giu,
      /\b(?:turant|jaldi|abhi)\b[^.!?\n]{0,24}?\b(?:bhejo|bhej do|bhejiye|transfer karo|pay karo|jama karo)\b/giu,
      /\b(?:enter|approve|scan)\b[^.!?\n]{0,35}?\b(?:upi pin|qr code|collect request|payment request)\b/giu,
    ],
    accept: ({ message, index, text }) => {
      const window = message.slice(Math.max(0, index - 24), Math.min(message.length, index + text.length + 24));
      if (/\b(?:official (?:app|website|bank app|portal)|through the official|via the official|in the app)\b/i.test(window)) {
        return false;
      }
      if (isNegatedWindow(message, index, text.length)) return false;
      return true;
    },
  },
  {
    id: "link_present",
    label: "Pushes you to open a link",
    severity: "medium",
    weight: 12,
    explanation:
      "The message contains a link. Scam links mimic real banks, parcel companies, and government portals. We checked the domain's structure and registration data without opening it.",
    patterns: [/https?:\/\/[^\s<>"')]+/giu, /\bwww\.[^\s<>"')]+/giu],
  },
  {
    id: "threat",
    label: "Threatens a block, cutoff, or legal trouble",
    severity: "high",
    weight: 24,
    explanation:
      "Fear of losing access or facing legal action is used to rush you. Real institutions usually contact you in writing through their official app or website, not through a sudden threat.",
    patterns: [
      /\b(?:account|card|wallet|connection|service|number|sim|policy|subscription|supply|plan)\b[^.!?\n]{0,50}?\b(?:block(?:ed)?|suspend(?:ed)?|frozen|freeze|closed?|deactivat(?:e|ed)|disconnect(?:ed)?|cut|terminated?|cancel(?:led|ed)?)\b/giu,
      /\b(?:legal action|police case|case (?:has been |is )?(?:registered|filed)|fir\b|warrant|arrest|digital arrest|jail|imprisonment|court notice|summons|destroyed|seized|prosecut(?:e|ed|ion)|non[- ]bailable)\b/giu,
      /\b(?:lose access|permanently blocked|account band|band ho jayega|kat jayegi|cut ho jayegi|warrant issued)\b/giu,
    ],
    accept: ({ message, index, text }) => {
      const window = message.slice(Math.max(0, index - 28), Math.min(message.length, index + text.length + 24));
      // A successful KYC / no-action confirmation is not a threat.
      if (/\b(?:kyc (?:verification )?(?:is )?complete|no further action|no action is needed|successfully updated|has been confirmed|was successful)\b/i.test(window)) {
        return false;
      }
      return true;
    },
  },
  {
    id: "urgency",
    label: "Creates time pressure",
    severity: "medium",
    weight: 14,
    explanation:
      "A tight deadline is meant to stop you from checking with the bank, family, or the official app. A real deadline will still exist after you verify it independently.",
    patterns: [
      /\b(?:immediately|urgent(?:ly)?|right now|act now|last chance|final (?:notice|warning)|expires? (?:today|tonight)|expiring (?:today|tonight)|within \d+ (?:hours?|minutes?|days?)|in \d+ (?:hours?|minutes?)|before \d{1,2}(?::\d{2})?\s*(?:am|pm)|aaj hi|turant|jaldi karo|abhi|warna)\b/giu,
    ],
    accept: ({ message, index, text }) => {
      const window = message.slice(Math.max(0, index - 28), Math.min(message.length, index + text.length + 28));
      // Routine delivery/credit timelines are not pressure tactics.
      if (/\b(?:expected|deliver(?:y|ed)?|reflect|credited|processed|arrive|shipped|dispatch|within \d+\s*[-–]\s*\d+ working days?)\b/i.test(window)) {
        return false;
      }
      return true;
    },
  },
  {
    id: "authority_impersonation",
    label: "Uses an official authority or brand to sound credible",
    severity: "medium",
    weight: 16,
    playbookId: "digital_arrest",
    explanation:
      "The sender borrows the name of a bank, police unit, government body, or well-known company. Scammers can spoof names and numbers, so the name itself is not proof.",
    patterns: [
      /\b(?:cbi|police|customs(?: officer| department)?|cyber crime(?: branch| cell)?|crime branch|income tax department|enforcement directorate|supreme court|high court|narcotics control bureau|government verification|verification account|inspector|sub[- ]inspector|government officer|court notice|rbi|sebi|trai)\b/giu,
    ],
    accept: ({ message, index, text }) => {
      const window = message.slice(Math.max(0, index - 24), Math.min(message.length, index + text.length + 24));
      if (/\b(?:refund|credited|statement|portal)\b/i.test(window)) return false;
      return true;
    },
  },
  {
    id: "secrecy_or_isolation",
    label: "Tells you to stay silent or stay on the call",
    severity: "high",
    weight: 30,
    playbookId: "digital_arrest",
    explanation:
      "No real bank, police officer, or government agency asks you to keep a call secret from your family or to stay connected while you transfer money. This is a hallmark of a digital-arrest scam.",
    patterns: [
      /\b(?:do not|don'?t|never|not to)\s+(?:tell|inform|discuss|share this with|involve|contact|call)\b[^.!?\n]{0,40}?\b(?:anyone|anybody|family|police|bank|friend|relative|parents|others)\b/giu,
      /\bkeep (?:this|it|the (?:call|case|matter)) (?:confidential|secret|private|between us)\b/giu,
      /\b(?:stay (?:on|connected (?:on|to)?) (?:this|the) (?:video )?call|do not (?:hang up|disconnect|end (?:the|this) call)|don'?t (?:hang up|disconnect))\b/giu,
      /\b(?:between (?:you and me|us)|just don'?t tell anyone|kisi ko mat batao)\b/giu,
    ],
  },
  {
    id: "too_good_to_be_true",
    label: "Promises easy money, prizes, or guaranteed returns",
    severity: "medium",
    weight: 20,
    explanation:
      "Guaranteed profits, huge prizes, or high daily income for little work are classic bait. Legitimate investments and employers never promise risk-free returns or ask you to pay to receive money.",
    patterns: [
      /\b(?:guaranteed?|assured|100%|zero[- ]risk|risk[- ]free|sure[- ]shot)\b[^.!?\n]{0,35}?\b(?:returns?|profit|gains?|income|tips?|investment|double)\b/giu,
      /\b(?:double|triple) your (?:money|investment|income)\b/giu,
      /\b(?:earn|make|get)\s+(?:rs\.?|inr|₹|\$)?\s*\d[\d,]*\s*(?:k|lakh|crore)?\s*(?:per day|daily|every day|per week|weekly|per month|from home|from your phone)\b/giu,
      /\b(?:free)\s+(?:iphone|ipad|laptop|gift|foreign trip|car|bike|royal enfield|smartphone)\b/giu,
      /\b(?:lucky draw|jackpot|lottery|prize money|cash prize|lucky winner|mega draw|unclaimed (?:lottery|prize))\b/giu,
      /\b(?:zero|no)\s+risk\b/giu,
    ],
  },
  {
    id: "job_lure",
    label: "Offers easy work with a fee or task deposit",
    severity: "medium",
    weight: 14,
    playbookId: "job_task",
    explanation:
      "This matches the 'pay-to-work' pattern: quick money for simple tasks, then a registration, training, or deposit request. Real employers pay you; they do not ask you to pay them.",
    patterns: [
      /\b(?:part[- ]time(?: job| offer| work)?|work from home|online job|data entry|typing job|hotel review|like (?:videos|youtube)|review task|simple tasks?|prepaid tasks?|daily payout|daily income|joining kit|no experience needed)\b/giu,
    ],
  },
  {
    id: "tech_support_bait",
    label: "Uses a fake security alert or support call",
    severity: "medium",
    weight: 18,
    playbookId: "tech_support",
    explanation:
      "Unexpected virus alerts, subscription warnings, or requests to install remote-access software are commonly fake support scams. Close the message and contact the company through its official app or website.",
    patterns: [
      /\b(?:install|allow|download)\b[^.!?\n]{0,30}?\b(?:anydesk|teamviewer|remote access|quick support|rustdesk)\b/giu,
      /\b(?:infected|virus(?:es)?|security alert|unauthorized login|pc will lock|license has expired|windows license)\b/giu,
      /\b(?:toll[- ]free|helpline|support executive|customer care number)\b/giu,
    ],
  },
  {
    id: "callback_pressure",
    label: "Pushes you to call or message an unofficial contact",
    severity: "low",
    weight: 10,
    explanation:
      "You are being directed to a phone number, WhatsApp chat, or Telegram group supplied by the sender. Find the official contact details yourself instead of using the ones in the message.",
    patterns: [
      /\b(?:join|message|contact|whatsapp|call)\b[^.!?\n]{0,34}?\b(?:telegram|whatsapp|toll[- ]free|helpline|claim agent|verification officer|customs officer|electricity officer|support executive|our executive|our agent)\b/giu,
    ],
  },
  {
    id: "generic_greeting",
    label: "Uses a generic greeting",
    severity: "low",
    weight: 6,
    explanation:
      "The message does not use your name. Real companies often personalize messages, while mass scams use 'Dear Customer' or 'Dear User'.",
    patterns: [
      /\b(?:dear (?:customer|user|winner|sir\/madam|madam|sir|beneficiary|account holder|consumer)|valued customer|congratulations!)\b/giu,
    ],
  },
];

const MITIGATORS: MitigatorRule[] = [
  {
    id: "legit_otp_warning",
    label: "Warns you never to share the code",
    weight: -20,
    explanation:
      "A genuine OTP alert tells you not to share the code. Scams usually ask you to share it or enter it on a link.",
    patterns: [
      /\b(?:do not|never|don'?t)\s+share\b[^.!?\n]{0,30}?\b(?:otp|code|pin|password)\b/giu,
      /\b(?:never|does not|doesn'?t|never) asks? for (?:your )?(?:otp|pin|password|code)\b/giu,
      /\b(?:no need to share|koi otp ya pin share karne ki zaroorat nahi|otp share karne ki zaroorat nahi)\b/giu,
    ],
  },
  {
    id: "legit_refund_policy",
    label: "Refund goes back to the original payment method",
    weight: -22,
    explanation:
      "Real refunds are sent back to the original payment method. They do not require you to approve a collect request or enter your PIN.",
    patterns: [
      /\b(?:original payment method|original account|reflect(?:s|ed)? within|5-7 (?:business|working) days)\b/giu,
    ],
  },
  {
    id: "legit_no_action",
    label: "Explicitly says no payment, fees, or further action",
    weight: -20,
    explanation:
      "The message explicitly states that no payment, fee, or further action is needed — a pattern rarely seen in scam messages.",
    patterns: [
      /\b(?:no (?:further )?(?:action|payment|fee|fees) (?:is |are )?(?:needed|required)|no fees are required|no payment is required|nothing to pay)\b/giu,
    ],
  },
  {
    id: "legit_official_channel",
    label: "Points to an official app, website, or portal",
    weight: -10,
    explanation:
      "The message tells you to use an official app or portal you already have, rather than a link or number supplied by the sender.",
    patterns: [
      /\b(?:official (?:app|website|bank app|electricity board app|lic app|company email|portal)|through the official|via the official|in the app|account settings|from our official)\b/giu,
    ],
  },
  {
    id: "legit_confirmation",
    label: "Reads like a routine transaction or booking confirmation",
    weight: -9,
    explanation:
      "The wording matches a routine confirmation (debit, credit, delivery, booking) without a suspicious ask attached.",
    patterns: [
      /\b(?:has been (?:debited|credited|received|processed|delivered|shipped|booked|renewed)|was (?:successful|delivered)|is confirmed|are confirmed|has been shortlisted|is scheduled|was booked)\b/giu,
    ],
  },
];

function firstMatch(message: string, patterns: RegExp[], accept?: (match: MatchContext) => boolean): MatchContext | null {
  for (const pattern of patterns) {
    // Always clone so lastIndex state can never leak between calls.
    const regex = new RegExp(pattern.source, pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(message)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex += 1;
        continue;
      }
      const context: MatchContext = { text: match[0], index: match.index, message };
      if (!accept || accept(context)) return context;
      if (regex.lastIndex === match.index) regex.lastIndex += 1;
    }
  }
  return null;
}

export function applySignals(message: string): SignalReport {
  const findings: SignalFinding[] = [];
  const mitigators: MitigatorFinding[] = [];

  for (const rule of RULES) {
    const match = firstMatch(message, rule.patterns, rule.accept);
    if (!match) continue;
    findings.push({
      id: rule.id,
      label: rule.label,
      severity: rule.severity,
      weight: rule.weight,
      evidence: cleanPhrase(match.text),
      explanation: rule.explanation,
      playbookId: rule.playbookId,
    });
  }

  for (const rule of MITIGATORS) {
    const match = firstMatch(message, rule.patterns);
    if (!match) continue;
    mitigators.push({
      id: rule.id,
      label: rule.label,
      weight: rule.weight,
      evidence: cleanPhrase(match.text),
      explanation: rule.explanation,
    });
  }

  const rawPositiveScore = findings.reduce((sum, finding) => sum + finding.weight, 0);
  const rawMitigatorScore = mitigators.reduce((sum, mitigator) => sum + mitigator.weight, 0);
  const ruleScore = Math.max(0, Math.min(100, rawPositiveScore + rawMitigatorScore));

  return { findings, mitigators, rawPositiveScore, rawMitigatorScore, ruleScore };
}
