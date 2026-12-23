import { PLAYBOOK_MAP } from "@/lib/knowledge/playbooks";
import type { EvidenceBundle, Language, RedFlag, TacticFinding } from "@/lib/types";
import type { AnalystDraft } from "./local-analyst";
import type { VerifierReview } from "./local-verifier";
import {
  PLAYBOOK_ASK_HI,
  TACTIC_EXPLANATIONS_HI,
  TACTIC_LABELS_HI,
  TACTIC_SHORT_EN,
  TACTIC_SHORT_HI,
} from "./localization";

export interface ExplainerOutput {
  summary: string;
  whatTheyWant: string;
  actions: string[];
  verificationSteps: string[];
  ifAlreadyEngaged: string[];
  limitations: string[];
  tactics: TacticFinding[];
  redFlags: RedFlag[];
  scamType: string;
}

interface Bilingual {
  en: string;
  hi: string;
}

const PLAYBOOK_ACTIONS: Record<string, Bilingual> = {
  kyc_bank: {
    en: "Never share your OTP, UPI PIN, password, CVV, or card details. Open your bank's official app yourself to check your KYC or account status.",
    hi: "अपना OTP, UPI PIN, पासवर्ड, CVV या कार्ड की जानकारी कभी शेयर न करें। KYC या खाते की स्थिति देखने के लिए बैंक का आधिकारिक ऐप खुद खोलें।",
  },
  parcel_customs: {
    en: "Track the parcel only inside the official courier app or website. A genuine courier will not demand payment through a link for a parcel you did not expect.",
    hi: "पार्सल को केवल आधिकारिक कूरियर ऐप या वेबसाइट पर ट्रैक करें। असली कूरियर अनजान पार्सल के लिए लिंक से भुगतान नहीं माँगता।",
  },
  digital_arrest: {
    en: "No real police, CBI, or government officer arrests you over a video call or asks you to transfer money to prove your innocence. Hang up and tell a family member.",
    hi: "कोई भी असली पुलिस, CBI या सरकारी अधिकारी वीडियो कॉल पर गिरफ्तार नहीं करता और न ही निर्दोष साबित करने के लिए पैसे ट्रांसफर करने को कहता है। कॉल काटें और परिवार को बताएँ।",
  },
  job_task: {
    en: "Do not pay any registration, training, security, or task deposit. A real employer never asks you to pay money to get a job.",
    hi: "रजिस्ट्रेशन, ट्रेनिंग, सिक्योरिटी या टास्क के नाम पर कोई पैसे न दें। असली नियोक्ता नौकरी देने के लिए आपसे पैसे नहीं माँगता।",
  },
  lottery_prize: {
    en: "You cannot win a lottery or lucky draw you never entered. Never pay a fee or tax to claim a prize.",
    hi: "जिस लॉटरी या लकी ड्रॉ में आपने हिस्सा नहीं लिया, उसे आप नहीं जीत सकते। इनाम पाने के लिए कोई फीस या टैक्स न भरें।",
  },
  investment_crypto: {
    en: "Guaranteed high returns are a red flag. Check any adviser or platform on SEBI / RBI or your local financial regulator's website before investing.",
    hi: "गारंटीड ज़्यादा मुनाफा एक बड़ा खतरा है। निवेश से पहले किसी भी सलाहकार या प्लेटफॉर्म को SEBI/RBI या अपने देश के वित्तीय नियामक की वेबसाइट पर जाँचें।",
  },
  loan_app: {
    en: "Never pay an upfront fee to get a loan. Check the lender on your central bank's list of regulated entities.",
    hi: "लोन पाने के लिए पहले कोई फीस न भरें। ऋणदाता को अपने केंद्रीय बैंक की विनियमित संस्थाओं की सूची में जाँचें।",
  },
  tech_support: {
    en: "Do not call the number in the message or install AnyDesk / TeamViewer. Open the company's official app or website yourself.",
    hi: "संदेश में दिए नंबर पर कॉल न करें और AnyDesk/TeamViewer जैसा रिमोट-एक्सेस ऐप न डालें। कंपनी का आधिकारिक ऐप या वेबसाइट खुद खोलें।",
  },
  refund_cashback: {
    en: "Refunds return to your original payment method automatically. Never approve a collect request or enter your UPI PIN to 'receive' money — a PIN sends money, it does not receive it.",
    hi: "रिफंड अपने आप उसी भुगतान माध्यम में आता है। पैसे 'रिसीव' करने के लिए कलेक्ट रिक्वेस्ट अप्रूव न करें और न ही UPI PIN डालें — PIN डालने से पैसे जाते हैं, आते नहीं।",
  },
  utility_disconnection: {
    en: "Pay bills only inside the official electricity, gas, or broadband app. Disconnection threats sent on WhatsApp with a personal number are a common scam.",
    hi: "बिल केवल आधिकारिक बिजली, गैस या ब्रॉडबैंड ऐप में भरें। WhatsApp पर किसी निजी नंबर से भेजी गई कनेक्शन काटने की धमकी आम स्कैम है।",
  },
  romance_emergency: {
    en: "Do not send money to someone you have not met in person, especially after a sudden emergency. Talk to a trusted family member or friend first.",
    hi: "जिस व्यक्ति से आप मिले नहीं हैं, उसे पैसे न भेजें — खासकर अचानक किसी आपातकाल के नाम पर। पहले परिवार या किसी भरोसेमंद दोस्त से बात करें।",
  },
};

const GENERIC_ACTIONS: Record<"scam" | "legit" | "unclear", { en: string[]; hi: string[] }> = {
  scam: {
    en: [
      "Do not reply, tap any link, call the number in the message, or pay anything.",
      "Verify the sender independently: open the official app, type the official website address yourself, or call the number on your card or bill.",
      "Warn someone you trust — a family member or friend — before you act. Scams rely on speed and secrecy.",
    ],
    hi: [
      "कोई जवाब न दें, किसी लिंक पर क्लिक न करें, संदेश में दिए नंबर पर कॉल न करें और कोई भुगतान न करें।",
      "भेजने वाले की पुष्टि खुद करें: आधिकारिक ऐप खोलें, आधिकारिक वेबसाइट का पता खुद टाइप करें, या कार्ड/बिल पर दिया नंबर मिलाएँ।",
      "कोई कदम उठाने से पहले परिवार या किसी भरोसेमंद व्यक्ति को बताएँ। स्कैमर आपको जल्दी और अकेले फैसला लेने पर मजबूर करते हैं।",
    ],
  },
  legit: {
    en: [
      "If you were expecting this message, no action seems necessary. If anything later asks for money, codes, or personal details, verify it in the official app first.",
      "When in doubt, open the company's official app or website yourself instead of using links in the message.",
    ],
    hi: [
      "अगर आपको इस संदेश की उम्मीद थी, तो शायद किसी कार्रवाई की ज़रूरत नहीं है। लेकिन अगर आगे पैसे, OTP/PIN या निजी जानकारी माँगी जाए, तो पहले आधिकारिक ऐप में जाँचें।",
      "संदेह हो तो संदेश के लिंक के बजाय कंपनी का आधिकारिक ऐप या वेबसाइट खुद खोलें।",
    ],
  },
  unclear: {
    en: [
      "Paste the full message, including any link and the sender's name or number, for a complete check.",
      "If someone is pressuring you right now, contact them through an official channel you find yourself.",
    ],
    hi: [
      "पूरी जाँच के लिए पूरा संदेश डालें — लिंक और भेजने वाले का नाम/नंबर सहित।",
      "अगर कोई आप पर दबाव बना रहा है, तो उससे किसी आधिकारिक माध्यम से संपर्क करें जिसे आपने खुद खोजा हो।",
    ],
  },
};

const VERIFICATION_STEPS: Record<Language, string[]> = {
  en: [
    "Open the official app or type the official website address yourself — never use the link in the message.",
    "Call the number printed on your bank card, bill, or the company's official website, not the number in the message.",
    "Check the sender ID, email address, and domain. Names and numbers can be spoofed.",
    "Ask someone you trust for a second opinion before paying or sharing anything.",
  ],
  hi: [
    "आधिकारिक ऐप खोलें या आधिकारिक वेबसाइट का पता खुद टाइप करें — संदेश में दिए लिंक का इस्तेमाल न करें।",
    "कार्ड, बिल या कंपनी की आधिकारिक वेबसाइट पर दिया नंबर ही कॉल करें, संदेश वाला नंबर नहीं।",
    "प्रेषक ID, ईमेल पता और डोमेन जाँचें। नाम और नंबर नकली बनाए जा सकते हैं।",
    "कुछ भी भेजने या शेयर करने से पहले किसी भरोसेमंद व्यक्ति से दूसरी राय लें।",
  ],
};

const IF_ALREADY_ENGAGED: Record<Language, string[]> = {
  en: [
    "Stop all contact with the sender. Do not pay any more 'fees', 'taxes', or 'deposits' to recover money.",
    "If you shared an OTP, PIN, password, CVV, or card details, call your bank's official helpline immediately to freeze or block the account/card, then change your passwords.",
    "In India, report right away at cybercrime.gov.in or call 1930 (national cybercrime helpline). Elsewhere, contact your bank and your local cybercrime authority.",
    "Save screenshots, phone numbers, UPI IDs, and transaction IDs. Report the message to the platform as well.",
  ],
  hi: [
    "भेजने वाले से सारा संपर्क बंद कर दें। पैसे वापस पाने के लिए और कोई 'फीस', 'टैक्स' या 'डिपॉज़िट' न दें।",
    "अगर आपने OTP, PIN, पासवर्ड, CVV या कार्ड की जानकारी शेयर की है, तो तुरंत बैंक की आधिकारिक हेल्पलाइन पर कॉल करके खाता/कार्ड ब्लॉक कराएँ और पासवर्ड बदलें।",
    "भारत में तुरंत cybercrime.gov.in पर रिपोर्ट करें या 1930 (राष्ट्रीय साइबर अपराध हेल्पलाइन) पर कॉल करें। बाहर के देशों में अपने बैंक और स्थानीय साइबर क्राइम अथॉरिटी से संपर्क करें।",
    "स्क्रीनशॉट, फोन नंबर, UPI ID और ट्रांज़ैक्शन ID संभाल कर रखें। संदेश को संबंधित प्लेटफॉर्म पर भी रिपोर्ट करें।",
  ],
};

export function standardLimitations(language: Language, hasLinks: boolean, skipNetwork: boolean): string[] {
  if (language === "hi") {
    const items = [
      "ScamDecoder एक सहायक टूल है, गारंटी नहीं। 'स्कैम के मजबूत संकेत नहीं' का मतलब यह नहीं कि संदेश पूरी तरह सुरक्षित है।",
      "स्कैमर अपने शब्द बदलते रहते हैं; नए या असामान्य स्कैम जाने-पहचाने पैटर्न से मेल नहीं खा सकते।",
    ];
    if (hasLinks) {
      items.push(
        skipNetwork
          ? "इस मूल्यांकन में लिंक के रजिस्ट्रेशन रिकॉर्ड की ऑनलाइन जाँच नहीं की गई; केवल डोमेन की बनावट देखी गई है।"
          : "हमने संदेश के लिंक नहीं खोले हैं। डोमेन की जाँच सार्वजनिक रजिस्ट्रेशन रिकॉर्ड और बनावट के आधार पर की गई है, किसी लाइव विज़िट से नहीं।",
      );
    }
    items.push("अगर आपने पैसे भेज दिए हैं, तो तुरंत बैंक से संपर्क करें। यह रिपोर्ट पैसे वापस नहीं दिला सकती।");
    return items;
  }

  const items = [
    "ScamDecoder is a decision aid, not a guarantee. 'No strong scam signals' does not prove that a message is safe.",
    "Scammers change wording often; new or unusual scams may not match known patterns.",
  ];
  if (hasLinks) {
    items.push(
      skipNetwork
        ? "Domain registration records were not looked up in this offline evaluation run; only the link's structure was checked."
        : "We never opened the links in this message. Domain checks use public registration records and structural signals, not a live visit.",
    );
  }
  items.push("If you already sent money, contact your bank immediately. This report cannot recover funds.");
  return items;
}

export function localizeTactics(
  tactics: TacticFinding[],
  redFlags: RedFlag[],
  language: Language,
  explanationOverrides?: { redFlags?: string[]; tactics?: string[] },
): { tactics: TacticFinding[]; redFlags: RedFlag[] } {
  if (language === "en") return { tactics, redFlags };
  return {
    tactics: tactics.map((tactic, index) => ({
      ...tactic,
      label: TACTIC_LABELS_HI[tactic.id] ?? tactic.label,
      explanation: explanationOverrides?.tactics?.[index] ?? TACTIC_EXPLANATIONS_HI[tactic.id] ?? tactic.explanation,
    })),
    redFlags: redFlags.map((flag, index) => ({
      ...flag,
      label: TACTIC_LABELS_HI[flag.tacticId] ?? flag.label,
      explanation: explanationOverrides?.redFlags?.[index] ?? TACTIC_EXPLANATIONS_HI[flag.tacticId] ?? flag.explanation,
    })),
  };
}

function lowerFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function stripFinalPeriod(text: string): string {
  return text.trim().replace(/[.।]+$/u, "");
}

function joinList(items: string[], language: Language): string {
  const clean = items.filter(Boolean).slice(0, 3);
  if (clean.length === 0) return language === "hi" ? "संदिग्ध शब्द" : "suspicious wording";
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return language === "hi" ? `${clean[0]} और ${clean[1]}` : `${clean[0]} and ${clean[1]}`;
  return language === "hi" ? `${clean[0]}, ${clean[1]} और ${clean[2]}` : `${clean[0]}, ${clean[1]}, and ${clean[2]}`;
}

export function buildLocalSummary(analyst: AnalystDraft, language: Language): string {
  const playbook = PLAYBOOK_MAP[analyst.scamTypeId];
  const titleEn = playbook?.title ?? (analyst.scamTypeId === "other" ? "an unclassified scam pattern" : analyst.scamType);
  const titleHi = playbook?.titleHi ?? "असामान्य स्कैम पैटर्न";

  const tacticIds = analyst.tactics
    .map((tactic) => tactic.id)
    .filter((id) => id !== "generic_greeting" && id !== "link_present");
  const shortEn = joinList(tacticIds.map((id) => TACTIC_SHORT_EN[id] ?? id), "en");
  const shortHi = joinList(tacticIds.map((id) => TACTIC_SHORT_HI[id] ?? id), "hi");

  if (analyst.verdict === "unclear") {
    return language === "hi"
      ? "सुरक्षित निर्णय के लिए इतना टेक्स्ट पर्याप्त नहीं है। पूरा संदेश (लिंक और प्रेषक की जानकारी सहित) यहाँ डालें, या आधिकारिक माध्यम से भेजने वाले की पुष्टि करें।"
      : "There isn't enough text here to assess safely. Paste the full message, including any link and sender details, or verify the sender through an official channel.";
  }

  if (analyst.verdict === "likely_legit") {
    return language === "hi"
      ? "इस संदेश में स्कैम के मजबूत संकेत नहीं मिले। यह कोई सामान्य जानकारी, लेन-देन या बुकिंग संदेश जैसा लगता है। फिर भी OTP, PIN या पासवर्ड कभी शेयर न करें और किसी भी अनुरोध की पुष्टि आधिकारिक ऐप में करें।"
      : "No strong scam signals were found in this message. It reads like a routine notification, transaction, or booking. Still, never share an OTP, PIN, or password, and verify any unexpected request in the official app.";
  }

  if (language === "hi") {
    if (analyst.verdict === "likely_scam") {
      const ask = PLAYBOOK_ASK_HI[analyst.scamTypeId] ?? "पैसे, कोड या निजी जानकारी शेयर करें";
      return `यह संदेश "${titleHi}" स्कैम के स्पष्ट संकेत दिखाता है। इसमें ${shortHi} जैसे तरीके दिखाई देते हैं ताकि आप ${ask}। कोई जवाब न दें, पैसे न भेजें और किसी लिंक पर क्लिक न करें।`;
    }
    return `यह संदेश संदिग्ध है। इसमें ${shortHi} जैसे स्कैम के कुछ संकेत हैं${playbook ? ` और यह "${titleHi}" स्कैम जैसा लगता है` : ""}, लेकिन इसे पक्का स्कैम कहने के लिए पर्याप्त सबूत नहीं हैं। जवाब देने, पैसे भेजने या कोई लिंक खोलने से पहले भेजने वाले की पुष्टि खुद करें।`;
  }

  if (analyst.verdict === "likely_scam") {
    const ask = stripFinalPeriod(playbook?.typicalAsk ?? "share money, codes, or personal details");
    return `This message shows strong signs of a scam — ${titleEn}. It relies on ${shortEn} to push you to ${lowerFirst(ask)}. Do not reply, pay, or open any links.`;
  }
  return `This message is suspicious. It shows some scam-like signals — ${shortEn}${playbook ? ` — and resembles ${titleEn.toLowerCase()}` : ""}, but there isn't enough evidence to call it a definite scam. Verify the sender independently before you reply, pay, or open any link.`;
}

export function runLocalExplainer(params: {
  evidence: EvidenceBundle;
  analyst: AnalystDraft;
  review: VerifierReview;
  language: Language;
  skipNetwork?: boolean;
}): ExplainerOutput {
  const { evidence, analyst, review, language } = params;
  const verdict = review.verdict;
  const summaryAnalyst: AnalystDraft = { ...analyst, verdict, riskScore: review.adjustedRiskScore, confidence: review.confidence };
  const playbook = PLAYBOOK_MAP[summaryAnalyst.scamTypeId];
  const tier: "scam" | "legit" | "unclear" =
    verdict === "likely_scam" || verdict === "suspicious" ? "scam" : verdict === "unclear" ? "unclear" : "legit";

  const actions: string[] = [];
  if (tier === "scam") {
    const specific = playbook ? PLAYBOOK_ACTIONS[playbook.id] : undefined;
    if (specific) actions.push(specific[language]);
    actions.push(...GENERIC_ACTIONS.scam[language]);
  } else {
    actions.push(...GENERIC_ACTIONS[tier][language]);
  }

  let whatTheyWant: string;
  if (tier === "scam") {
    whatTheyWant =
      language === "hi"
        ? `भेजने वाला चाहता है कि आप ${PLAYBOOK_ASK_HI[analyst.scamTypeId] ?? "पैसे, कोड या निजी जानकारी शेयर करें"}।`
        : `The sender wants you to ${lowerFirst(playbook?.typicalAsk ?? "share money, codes, or personal details")}`;
  } else if (tier === "legit") {
    whatTheyWant =
      language === "hi"
        ? "कुछ स्पष्ट नहीं — यह संदेश पैसे, OTP/PIN या निजी जानकारी माँगता हुआ नहीं दिखता।"
        : "Nothing obvious — the message does not appear to ask for money, codes, or personal details.";
  } else {
    whatTheyWant =
      language === "hi"
        ? "स्पष्ट नहीं — संदेश बहुत छोटा है या कोई माँग साफ नहीं है।"
        : "Unclear — the message is too short or does not show a clear request.";
  }

  const localized = localizeTactics(summaryAnalyst.tactics, summaryAnalyst.redFlags, language);
  const scamType =
    language === "hi"
      ? (playbook?.titleHi ?? (summaryAnalyst.scamTypeId === "other" ? "असामान्य स्कैम पैटर्न" : "स्कैम का कोई साफ पैटर्न नहीं"))
      : summaryAnalyst.scamType;

  const verificationCount = tier === "legit" ? 2 : tier === "unclear" ? 2 : 4;

  return {
    summary: buildLocalSummary(summaryAnalyst, language),
    whatTheyWant,
    actions: actions.slice(0, tier === "scam" ? 4 : 2),
    verificationSteps: VERIFICATION_STEPS[language].slice(0, verificationCount),
    ifAlreadyEngaged: IF_ALREADY_ENGAGED[language],
    limitations: standardLimitations(language, evidence.urls.length > 0, params.skipNetwork ?? false),
    tactics: localized.tactics,
    redFlags: localized.redFlags,
    scamType,
  };
}
