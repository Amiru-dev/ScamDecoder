export interface Playbook {
  id: string;
  title: string;
  titleHi: string;
  description: string;
  typicalAsk: string;
  keywords: string[];
  examplePhrases: string[];
}

/**
 * A compact, auditable knowledge base of common scam playbooks.
 * The local analyst retrieves the closest playbooks with TF-IDF cosine
 * similarity; LLM agents receive the same retrieved playbooks as context.
 */
export const PLAYBOOKS: Playbook[] = [
  {
    id: "kyc_bank",
    title: "Bank / KYC impersonation",
    titleHi: "बैंक / KYC की नकल",
    description:
      "Pretends to be a bank, wallet, or regulator to steal net-banking credentials, OTP, or card details under the guise of a KYC update or account block.",
    typicalAsk: "Complete a KYC update, unblock the account, or share an OTP / net-banking login.",
    keywords: [
      "bank", "kyc", "account", "blocked", "block", "suspended", "deactivated", "update", "pan", "aadhaar",
      "net banking", "netbanking", "debit card", "credit card", "sbi", "hdfc", "icici", "axis", "kotak",
      "paytm", "phonepe", "google pay", "reward points", "expiring", "otp", "verify", "reactivate", "ifsc",
      "customer care", "bank account", "atm card", "upi pin", "login",
    ],
    examplePhrases: [
      "Dear customer, your bank account will be blocked today. Complete your KYC immediately by clicking the link below.",
      "Your SBI YONO account is suspended. Update your PAN card and verify your identity to reactivate net banking.",
      "Your debit card is expiring today. Share the OTP you receive to renew your card.",
    ],
  },
  {
    id: "parcel_customs",
    title: "Parcel / customs fee scam",
    titleHi: "पार्सल / कस्टम्स शुल्क धोखाधड़ी",
    description:
      "Claims a parcel is held, undeliverable, or contains illegal items, then pushes the victim to pay a small fee or call a fake officer.",
    typicalAsk: "Pay a delivery, customs, or clearance fee, or call a number to 'resolve' the parcel.",
    keywords: [
      "parcel", "courier", "delivery", "customs", "package", "fedex", "dhl", "india post", "warehouse",
      "detained", "seized", "illegal", "clearance fee", "address incomplete", "reschedule", "shipment",
      "tracking", "consignment", "blue dart", "speed post", "undelivered", "redelivery", "parcel fee",
    ],
    examplePhrases: [
      "Your parcel has been detained at customs because it contains illegal items. Pay a clearance fee of Rs 2,499 to release it.",
      "Your package could not be delivered due to an incomplete address. Update your details and pay Rs 25 redelivery fee.",
      "FedEx: Your shipment is on hold. Pay customs duty today or it will be destroyed.",
    ],
  },
  {
    id: "digital_arrest",
    title: "Digital arrest / police impersonation",
    titleHi: "डिजिटल अरेस्ट / पुलिस की नकल",
    description:
      "Impersonates police, CBI, customs, or a court, claims the victim is linked to a crime, and keeps them on a call while pressuring a 'verification' transfer.",
    typicalAsk: "Transfer money to a 'government verification account' and stay on a video call in secrecy.",
    keywords: [
      "cbi", "police", "narcotics", "drugs", "digital arrest", "fir", "case", "warrant", "supreme court",
      "high court", "evidence", "video call", "stay on the call", "do not tell", "do not inform", "secret",
      "money laundering", "aadhaar linked", "illegal parcel", "cyber cell", "crime branch", "enforcement",
      "income tax", "verification account", "keep this confidential", "digital custody",
    ],
    examplePhrases: [
      "This is CBI. Your Aadhaar is linked to a money laundering case. Stay on this video call and do not tell anyone.",
      "A parcel with drugs was sent in your name. To avoid digital arrest, transfer Rs 50,000 to the verification account.",
      "You are under digital arrest. Keep this confidential and do not disconnect the call until verification is complete.",
    ],
  },
  {
    id: "job_task",
    title: "Fake job / task scam",
    titleHi: "नकली नौकरी / टास्क स्कैम",
    description:
      "Offers easy part-time work or a high-paying job, then asks for a registration, training, or deposit fee, or pays small commissions to lure bigger payments.",
    typicalAsk: "Pay a joining or training fee, or deposit money to unlock higher-paying tasks.",
    keywords: [
      "part-time", "part time", "work from home", "daily payout", "earn", "earning", "telegram", "like videos",
      "review", "hotel", "rating", "task", "commission", "registration fee", "joining fee", "training fee",
      "data entry", "hiring", "hr", "salary", "whatsapp", "task scam", "prepaid task", "free laptop",
      "typing job", "selected for", "daily income", "no experience",
    ],
    examplePhrases: [
      "Congratulations! You are selected for a part-time job. Earn Rs 3,000 daily by liking videos. Pay Rs 500 registration fee to start.",
      "Join our Telegram group for simple tasks. Complete 5 reviews and get instant commission. Deposit Rs 2,000 to unlock VIP tasks.",
      "Work from home data entry job, salary Rs 40,000 per month. Pay the training fee today to confirm your seat.",
    ],
  },
  {
    id: "lottery_prize",
    title: "Lottery / prize bait",
    titleHi: "लॉटरी / इनाम का लालच",
    description:
      "Claims the recipient has won a lottery, lucky draw, or prize and asks for a processing fee, tax, or personal details to release winnings.",
    typicalAsk: "Pay a processing fee or tax, or share bank and personal details to claim a prize.",
    keywords: [
      "lottery", "won", "winner", "prize", "lucky draw", "jackpot", "kbc", "jio", "claim", "reward",
      "cash prize", "congratulations", "processing fee", "gift", "crore", "lakh", "iphone", "free",
      "selected", "lucky customer", "scratch card", "spin", "bonanza",
    ],
    examplePhrases: [
      "Congratulations! Your number has won Rs 25 lakh in the KBC lucky draw. Pay Rs 5,500 processing fee to claim your prize.",
      "You are our lucky customer! Claim a free iPhone 16 by completing a short survey and paying the delivery charge.",
      "Final notice: your unclaimed lottery prize of $50,000 expires today. Send your bank details and tax fee immediately.",
    ],
  },
  {
    id: "investment_crypto",
    title: "Investment / trading scam",
    titleHi: "निवेश / ट्रेडिंग स्कैम",
    description:
      "Promises unusually high or guaranteed returns, often through a private group, trading app, or crypto wallet, then blocks withdrawals after deposits.",
    typicalAsk: "Deposit money into a trading app, crypto wallet, or 'VIP' investment group.",
    keywords: [
      "investment", "trading", "stock", "tips", "guaranteed returns", "guaranteed profit", "profit", "crypto",
      "bitcoin", "usdt", "forex", "double your money", "portfolio", "vip group", "demat", "ipo", "mutual fund",
      "returns", "trader", "trading app", "trading platform", "withdrawal", "account manager", "sure shot",
      "high returns", "asset management", "blockchain", "tokens",
    ],
    examplePhrases: [
      "Join our VIP trading group for guaranteed 30% weekly returns. Start with just Rs 5,000 and double your money in 15 days.",
      "Your IPO allotment is confirmed. Pay the allotment amount to our UPI ID before 5 PM to receive shares at listing price.",
      "Our crypto account manager can grow your USDT by 12% every week. Deposit now to activate your portfolio.",
    ],
  },
  {
    id: "loan_app",
    title: "Instant loan / approval scam",
    titleHi: "तुरंत लोन / अप्रूवल स्कैम",
    description:
      "Claims a pre-approved loan or credit line and asks for an upfront processing fee, GST, or verification deposit before disbursal.",
    typicalAsk: "Pay a processing fee, GST, or deposit to release an approved loan.",
    keywords: [
      "loan", "pre-approved", "pre approved", "approved", "credit limit", "personal loan", "instant loan",
      "processing fee", "gst", "cibil", "no documents", "disburse", "emi", "loan amount", "sanctioned",
      "disbursement", "low interest", "credit score", "eligibility", "advance fee",
    ],
    examplePhrases: [
      "Congratulations! Your personal loan of Rs 5 lakh is pre-approved. Pay Rs 4,999 processing fee and GST to get instant disbursal.",
      "Your loan is sanctioned. Transfer the first EMI as a refundable security deposit to activate the disbursement.",
      "Bad credit score? Get an instant loan with no documents. Pay a small verification fee to unlock your credit limit.",
    ],
  },
  {
    id: "tech_support",
    title: "Tech support / subscription scam",
    titleHi: "टेक सपोर्ट / सब्सक्रिप्शन स्कैम",
    description:
      "Uses fake security alerts, virus warnings, or auto-renewal notices to make the victim call a number or install remote-access software.",
    typicalAsk: "Call a fake support number, install a remote-access app, or pay to cancel a subscription.",
    keywords: [
      "microsoft", "apple", "windows", "virus", "infected", "hacked", "account suspended", "netflix",
      "amazon prime", "subscription", "renewal", "auto-debit", "remote access", "anydesk", "teamviewer",
      "customer care", "toll free", "firewall", "security alert", "computer", "laptop", "antivirus",
      "expired today", "unauthorized login", "your device",
    ],
    examplePhrases: [
      "Microsoft Security Alert: Your computer is infected with 5 viruses. Call our toll-free number immediately for support.",
      "Your Netflix subscription will auto-renew today for Rs 1,499. To cancel, call this customer care number now.",
      "Unauthorized login detected on your Amazon account. Install AnyDesk and call our executive to secure your account.",
    ],
  },
  {
    id: "refund_cashback",
    title: "Refund / cashback scam",
    titleHi: "रिफंड / कैशबैक स्कैम",
    description:
      "Claims a refund, cashback, or failed transaction is pending and asks the victim to click a link, approve a collect request, or share card/UPI details.",
    typicalAsk: "Approve a UPI collect request, share card details, or click a link to receive a refund.",
    keywords: [
      "refund", "cashback", "failed transaction", "double debit", "reversal", "claim refund", "overpaid",
      "excess amount", "return", "electricity bill", "recharge failed", "refund request", "google pay",
      "phonepe", "paytm", "collect request", "scan qr", "receive money", "refund link", "bill payment failed",
    ],
    examplePhrases: [
      "Your electricity bill payment failed but Rs 1,250 was debited. Click here to claim your refund and update your bank details.",
      "You have a cashback of Rs 2,000 pending. Approve the UPI collect request and enter your UPI PIN to receive it.",
      "You overpaid for your order. Scan this QR code and enter your PIN to get the excess amount refunded.",
    ],
  },
  {
    id: "utility_disconnection",
    title: "Utility disconnection scam",
    titleHi: "बिजली / यूटिलिटी कनेक्शन काटने का डर",
    description:
      "Threatens to cut electricity, gas, or broadband tonight unless a small unpaid bill is paid immediately through a link or phone number.",
    typicalAsk: "Pay an 'unpaid' electricity or broadband bill immediately to avoid disconnection.",
    keywords: [
      "electricity", "bijli", "power", "disconnection", "disconnected", "power cut", "electricity bill",
      "gas connection", "water bill", "broadband", "wifi bill", "recharge", "connection", "tonight",
      "10 pm", "9:30 pm", "unpaid bill", "pending bill", "electricity office", "meter",
    ],
    examplePhrases: [
      "URGENT: Your electricity supply will be disconnected tonight at 9:30 PM because your last bill was not updated. Call this number immediately.",
      "Your broadband connection will be suspended today due to unpaid dues. Pay Rs 499 via this link to continue service.",
      "Final warning: electricity connection will be cut in 2 hours. Contact our officer on WhatsApp to update your bill.",
    ],
  },
  {
    id: "romance_emergency",
    title: "Romance / emergency money scam",
    titleHi: "प्रेम / आपातकालीन पैसे का स्कैम",
    description:
      "Builds a personal bond online, then invents a sudden emergency, travel problem, or customs hold to request money.",
    typicalAsk: "Send money urgently for a medical emergency, travel, or customs clearance for a gift.",
    keywords: [
      "emergency", "hospital", "accident", "stuck", "stranded", "travel", "visa", "customs", "gift",
      "money", "transfer", "dear", "love", "surgery", "fees", "hospital bill", "loan", "western union",
      "gift card", "courier", "meet you", "trust me", "urgent help", "medical bill",
    ],
    examplePhrases: [
      "Dear, I am stuck at the airport and my card is not working. Please send Rs 15,000 urgently for my visa fee. I will pay you back.",
      "I met with an accident and need money for surgery. Please transfer to this account, I have no one else to ask.",
      "Customs is holding the gift I sent you. Pay the clearance fee to the agent so I can finally meet you.",
    ],
  },
];

export const PLAYBOOK_MAP: Record<string, Playbook> = Object.fromEntries(
  PLAYBOOKS.map((playbook) => [playbook.id, playbook]),
);
