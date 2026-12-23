import type { Language } from "@/lib/types";

type LocalizedText = { en: string; hi: string };

export const TACTIC_LABELS_HI: Record<string, string> = {
  credential_request: "OTP, PIN, पासवर्ड या कार्ड की जानकारी माँगता है",
  personal_data_request: "संवेदनशील पहचान जानकारी माँगता है",
  payment_request: "पैसे भेजने या भुगतान करने को कहता है",
  link_present: "आपको लिंक खोलने के लिए उकसाता है",
  threat: "ब्लॉक, कनेक्शन कटने या कानूनी कार्रवाई की धमकी देता है",
  urgency: "जल्दबाजी का दबाव बनाता है",
  authority_impersonation: "अधिकारी या संस्था का नाम लेकर भरोसा जताता है",
  secrecy_or_isolation: "गुप्त रहने या कॉल पर बने रहने को कहता है",
  too_good_to_be_true: "आसान पैसे, इनाम या गारंटीड रिटर्न का लालच देता है",
  job_lure: "आसान काम के नाम पर फीस या डिपॉज़िट माँगता है",
  tech_support_bait: "नकली सुरक्षा अलर्ट या सपोर्ट कॉल दिखाता है",
  callback_pressure: "अनौपचारिक नंबर या चैट पर संपर्क करने को कहता है",
  generic_greeting: "नाम के बिना सामान्य संबोधन",
  suspicious_link: "लिंक का पता संदिग्ध है",
  other: "अन्य संदिग्ध संकेत",
};

export const TACTIC_SHORT_HI: Record<string, string> = {
  credential_request: "OTP/PIN की जानकारी माँगना",
  personal_data_request: "निजी दस्तावेज़ माँगना",
  payment_request: "पैसे या फीस माँगना",
  link_present: "लिंक पर क्लिक कराना",
  threat: "ब्लॉक या कानूनी कार्रवाई की धमकी",
  urgency: "जल्दबाजी का दबाव",
  authority_impersonation: "अधिकारी/बैंक होने का दावा",
  secrecy_or_isolation: "गुप्त रहने या कॉल पर रुकने को कहना",
  too_good_to_be_true: "इनाम या गारंटीड मुनाफे का लालच",
  job_lure: "आसान काम और फीस",
  tech_support_bait: "नकली सुरक्षा अलर्ट",
  callback_pressure: "अनौपचारिक नंबर पर संपर्क",
  generic_greeting: "सामान्य संबोधन",
  suspicious_link: "संदिग्ध लिंक",
  other: "अन्य संकेत",
};

export const TACTIC_SHORT_EN: Record<string, string> = {
  credential_request: "asking for an OTP, PIN, or card details",
  personal_data_request: "requesting ID documents",
  payment_request: "demanding money or a fee",
  link_present: "a link",
  threat: "threatening a block, cutoff, or legal trouble",
  urgency: "creating time pressure",
  authority_impersonation: "impersonating an authority",
  secrecy_or_isolation: "demanding secrecy or keeping you on a call",
  too_good_to_be_true: "offering a prize or guaranteed returns",
  job_lure: "luring you with easy work",
  tech_support_bait: "faking a security alert",
  callback_pressure: "pushing an unofficial callback",
  generic_greeting: "a generic greeting",
  suspicious_link: "a suspicious link",
  other: "other suspicious signals",
};

export const TACTIC_EXPLANATIONS_HI: Record<string, string> = {
  credential_request:
    "असली बैंक, वॉलेट या कंपनी कभी OTP, UPI PIN, पासवर्ड, CVV या पूरा कार्ड नंबर शेयर करने को नहीं कहती। यह जानकारी देने से आपका खाता खाली हो सकता है। UPI PIN डालकर पैसे कभी प्राप्त नहीं होते — PIN डालने से पैसे कटते हैं।",
  personal_data_request:
    "संदेश आपको अनौपचारिक तरीके से आधार, PAN, जन्मतिथि या कार्ड की जानकारी भरने के लिए कह रहा है। ऐसी जानकारी केवल आधिकारिक ऐप या वेबसाइट पर ही डालें, जिसे आपने खुद खोला हो।",
  payment_request:
    "संदेश आपसे फीस, डिपॉज़िट, बिल या ट्रांसफर के नाम पर पैसे माँग रहा है — अक्सर उससे पहले कि भेजने वाले पर भरोसा करने का कोई कारण हो। कोई भी भुगतान करने से पहले आधिकारिक ऐप में जाकर पुष्टि करें।",
  link_present:
    "संदेश में एक लिंक है। स्कैम लिंक असली बैंक, पार्सल कंपनी या सरकारी पोर्टल जैसे दिखते हैं। हमने लिंक खोले बिना उसके डोमेन की बनावट और रजिस्ट्रेशन रिकॉर्ड की जाँच की है।",
  threat:
    "खाता बंद होने या कानूनी कार्रवाई का डर आपको जल्दी फैसला लेने पर मजबूर करने के लिए इस्तेमाल किया जाता है। असली संस्थाएँ आमतौर पर आधिकारिक ऐप या वेबसाइट के ज़रिए सूचना देती हैं, अचानक धमकी नहीं देतीं।",
  urgency:
    "थोड़े समय की समय-सीमा आपको बैंक, परिवार या आधिकारिक ऐप से जाँच करने से रोकने के लिए होती है। असली समय-सीमा स्वतंत्र रूप से पुष्टि करने के बाद भी रहती है।",
  authority_impersonation:
    "भेजने वाला बैंक, पुलिस, सरकारी विभाग या जानी-मानी कंपनी का नाम इस्तेमाल कर रहा है। स्कैमर नाम और नंबर नकली बना सकते हैं, इसलिए सिर्फ नाम ही भरोसे का सबूत नहीं है।",
  secrecy_or_isolation:
    "कोई असली बैंक, पुलिस अधिकारी या सरकारी एजेंसी आपसे कॉल को परिवार से गुप्त रखने या पैसे ट्रांसफर करते समय लाइन पर बने रहने को नहीं कहती। यह 'डिजिटल अरेस्ट' स्कैम की पहचान है।",
  too_good_to_be_true:
    "गारंटीड मुनाफा, बड़ा इनाम या कम मेहनत में ज़्यादा कमाई का लालच क्लासिक स्कैम है। असली निवेश और नौकरियाँ कभी जोखिम-मुक्त रिटर्न का वादा नहीं करतीं और न ही पैसे देने पर इनाम देती हैं।",
  job_lure:
    "यह 'पहले पैसे दो, फिर काम मिलेगा' वाला पैटर्न है: आसान काम का झांसा देकर रजिस्ट्रेशन, ट्रेनिंग या डिपॉज़िट माँगा जाता है। असली नियोक्ता आपको पैसे देते हैं, आपसे फीस नहीं लेते।",
  tech_support_bait:
    "अचानक वायरस अलर्ट, सब्सक्रिप्शन की चेतावनी या रिमोट-एक्सेस ऐप डाउनलोड कराना आम तौर पर नकली सपोर्ट स्कैम है। संदेश बंद करें और कंपनी से उसके आधिकारिक ऐप या वेबसाइट पर संपर्क करें।",
  callback_pressure:
    "आपको भेजने वाले द्वारा दिए गए नंबर, WhatsApp चैट या Telegram ग्रुप पर जाने को कहा जा रहा है। ऐसे मामलों में आधिकारिक नंबर आप खुद कंपनी की वेबसाइट या कार्ड के पीछे से लें।",
  generic_greeting:
    "संदेश में आपका नाम नहीं है। असली कंपनियाँ अक्सर व्यक्तिगत संदेश भेजती हैं, जबकि सामूहिक स्कैम 'Dear Customer' या 'Dear User' जैसे संबोधन से शुरू होते हैं।",
  suspicious_link:
    "लिंक का डोमेन संदिग्ध है। हमने इसे खोला नहीं है — केवल डोमेन की बनावट, आयु और रजिस्ट्रेशन रिकॉर्ड देखे हैं।",
  other:
    "इस संदेश में अन्य संदिग्ध संकेत मिले हैं। कोई भी कदम उठाने से पहले भेजने वाले की पुष्टि आधिकारिक माध्यम से करें।",
};

export const PLAYBOOK_ASK_HI: Record<string, string> = {
  kyc_bank: "KYC अपडेट करें, खाता अनब्लॉक करें या OTP/नेट-बैंकिंग लॉगिन शेयर करें",
  parcel_customs: "डिलीवरी, कस्टम्स या क्लियरेंस फीस भरें, या 'समस्या हल करने' के लिए दिए नंबर पर कॉल करें",
  digital_arrest: "'सरकारी वेरिफिकेशन खाते' में पैसे ट्रांसफर करें और वीडियो कॉल पर गुप्त रूप से बने रहें",
  job_task: "जॉइनिंग या ट्रेनिंग फीस भरें, या ज़्यादा कमाई वाले टास्क अनलॉक करने के लिए डिपॉज़िट करें",
  lottery_prize: "इनाम पाने के लिए प्रोसेसिंग फीस या टैक्स भरें, या अपनी बैंक व निजी जानकारी शेयर करें",
  investment_crypto: "ट्रेडिंग ऐप, क्रिप्टो वॉलेट या 'VIP' निवेश ग्रुप में पैसे जमा करें",
  loan_app: "मंजूर लोन जारी कराने के लिए प्रोसेसिंग फीस, GST या डिपॉज़िट भरें",
  tech_support: "नकली सपोर्ट नंबर पर कॉल करें, रिमोट-एक्सेस ऐप डालें या सब्सक्रिप्शन रद्द करने के नाम पर पैसे भेजें",
  refund_cashback: "रिफंड या कैशबैक के लिए UPI कलेक्ट रिक्वेस्ट अप्रूव करें, या कार्ड डिटेल/UPI PIN डालें",
  utility_disconnection: "बिजली, गैस या ब्रॉडबैंड कनेक्शन बचाने के लिए लिंक या नंबर पर तुरंत 'बकाया बिल' भरें",
  romance_emergency: "मेडिकल इमरजेंसी, यात्रा या गिफ्ट कस्टम्स के नाम पर तुरंत पैसे भेजें",
};

export const PLAYBOOK_ASK_EN_FALLBACK = "Your money, codes, or personal details.";

export function pick<T extends LocalizedText>(text: T, language: Language): string {
  return language === "hi" ? text.hi : text.en;
}
