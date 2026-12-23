import type { LabeledMessage } from "./types";

/**
 * Training split for the local TF-IDF + logistic-regression classifier.
 * Messages are synthetic and use fake numbers, links, and UPI IDs.
 * The held-out evaluation split lives in evaluation.ts and is never used for training.
 */
export const TRAINING_DATA: LabeledMessage[] = [
  // ------------------------------- SCAM: bank / KYC -------------------------------
  { id: "tr-s01", label: "scam", category: "kyc_bank", text: "Dear Customer, your SBI account will be blocked today as your KYC is incomplete. Click http://sbi-kyc-update.xyz and update your details immediately." },
  { id: "tr-s02", label: "scam", category: "kyc_bank", text: "ALERT: Your HDFC net banking has been suspended. Verify your PAN and Aadhaar at http://hdfc-secure-login.top within 24 hours." },
  { id: "tr-s03", label: "scam", category: "kyc_bank", text: "Your debit card is expiring today. Share the OTP sent to your mobile with our executive to renew it." },
  { id: "tr-s04", label: "scam", category: "kyc_bank", text: "Dear customer, Rs 9,850 reward points are expiring tonight. Redeem them now at http://paytm-rewards.click and enter your card details." },
  { id: "tr-s05", label: "scam", category: "kyc_bank", text: "ICICI Bank: Unusual login detected. Complete verification at http://icici-verify.online or your account will be frozen." },
  { id: "tr-s06", label: "scam", category: "kyc_bank", text: "This is the bank customer care. To unblock your account, send your net banking password and OTP on WhatsApp." },
  { id: "tr-s07", label: "scam", category: "kyc_bank", text: "Your account has been debited twice. Click http://refund-sbi.xyz to reverse Rs 4,500 and confirm your UPI PIN." },
  { id: "tr-s08", label: "scam", category: "kyc_bank", text: "KYC alert: your wallet will be closed in 2 hours. Update Aadhaar by calling 90000 00001 now." },

  // ------------------------------- SCAM: parcel / customs -------------------------
  { id: "tr-s09", label: "scam", category: "parcel_customs", text: "India Post: Your parcel is detained at customs with illegal items. Pay clearance fee Rs 2,499 at http://indiapost-clearance.xyz to avoid legal action." },
  { id: "tr-s10", label: "scam", category: "parcel_customs", text: "FedEx: Your package could not be delivered due to incomplete address. Pay Rs 25 and update address at http://fedex-redelivery.top" },
  { id: "tr-s11", label: "scam", category: "parcel_customs", text: "Your courier contains banned medicines and a case has been registered. Call Customs Officer at 90000 00002 immediately." },
  { id: "tr-s12", label: "scam", category: "parcel_customs", text: "Your parcel is on hold at the warehouse. Complete customs payment at http://customs-pay.online within 12 hours or it will be destroyed." },
  { id: "tr-s13", label: "scam", category: "parcel_customs", text: "Speed Post: parcel seized. Pay customs duty via UPI to parcelclear@upi and share screenshot." },

  // ------------------------------- SCAM: digital arrest ---------------------------
  { id: "tr-s14", label: "scam", category: "digital_arrest", text: "This is CBI. Your Aadhaar is linked to a money laundering case. Stay on this video call and do not tell anyone." },
  { id: "tr-s15", label: "scam", category: "digital_arrest", text: "You are under digital arrest for a drugs parcel. Transfer Rs 75,000 to the government verification account for clearance." },
  { id: "tr-s16", label: "scam", category: "digital_arrest", text: "Mumbai Police Cyber Cell: An FIR has been filed against you. Join the video call now and keep this confidential from your family." },
  { id: "tr-s17", label: "scam", category: "digital_arrest", text: "Supreme Court notice: Your bank account is used in illegal transactions. Pay a refundable security deposit to avoid a warrant." },
  { id: "tr-s18", label: "scam", category: "digital_arrest", text: "Customs officer here. A parcel with narcotics was sent in your name. Do not hang up or inform your bank until verification is complete." },

  // ------------------------------- SCAM: job / task -------------------------------
  { id: "tr-s19", label: "scam", category: "job_task", text: "Congratulations! You are selected for a part-time job. Earn Rs 3,000 daily by liking videos. Pay Rs 500 registration fee to start." },
  { id: "tr-s20", label: "scam", category: "job_task", text: "Join our Telegram group for simple tasks. Complete hotel reviews and earn commission daily. Deposit Rs 2,000 to unlock VIP tasks." },
  { id: "tr-s21", label: "scam", category: "job_task", text: "Work from home data entry job, salary Rs 40,000 per month. Pay training fee Rs 1,200 today to confirm your seat." },
  { id: "tr-s22", label: "scam", category: "job_task", text: "Hello dear, we have a part time offer for you. Like 10 YouTube videos and get Rs 30 per like. Send registration fee via UPI." },
  { id: "tr-s23", label: "scam", category: "job_task", text: "Your resume is shortlisted for an online job. Pay a security deposit of Rs 3,500 for the laptop and joining kit." },
  { id: "tr-s24", label: "scam", category: "job_task", text: "Earn Rs 5,000 daily from your phone. No experience needed. Just complete prepaid tasks on our app after paying a small deposit." },

  // ------------------------------- SCAM: lottery / prize --------------------------
  { id: "tr-s25", label: "scam", category: "lottery_prize", text: "Congratulations! Your number has won Rs 25 lakh in the KBC lucky draw. Pay Rs 5,500 processing fee to claim your prize." },
  { id: "tr-s26", label: "scam", category: "lottery_prize", text: "You are our lucky customer! Claim a free iPhone by completing a survey and paying the delivery charge at http://gift-claim.xyz" },
  { id: "tr-s27", label: "scam", category: "lottery_prize", text: "Final notice: your unclaimed lottery prize of $50,000 expires today. Send your bank details and tax fee immediately." },
  { id: "tr-s28", label: "scam", category: "lottery_prize", text: "Your WhatsApp number won a cash prize of Rs 9,00,000 in the Jio anniversary draw. Contact our claim agent now." },
  { id: "tr-s29", label: "scam", category: "lottery_prize", text: "Dear winner, you have been selected for a free foreign trip. Pay the refundable registration charge to reserve your gift." },

  // ------------------------------- SCAM: investment -------------------------------
  { id: "tr-s30", label: "scam", category: "investment_crypto", text: "Join our VIP trading group for guaranteed 30% weekly returns. Start with just Rs 5,000 and double your money in 15 days." },
  { id: "tr-s31", label: "scam", category: "investment_crypto", text: "Your IPO allotment is confirmed. Pay the allotment amount to our UPI ID before 5 PM to receive shares at listing price." },
  { id: "tr-s32", label: "scam", category: "investment_crypto", text: "Our crypto account manager can grow your USDT by 12% every week. Deposit now to activate your portfolio." },
  { id: "tr-s33", label: "scam", category: "investment_crypto", text: "SEBI registered expert offers sure shot intraday tips. Pay Rs 9,999 for the premium trading group and earn guaranteed profit daily." },
  { id: "tr-s34", label: "scam", category: "investment_crypto", text: "Limited seats: invest Rs 10,000 today and get back Rs 13,000 in 7 days. 100% risk free, guaranteed returns." },

  // ------------------------------- SCAM: loan -------------------------------------
  { id: "tr-s35", label: "scam", category: "loan_app", text: "Congratulations! Your personal loan of Rs 5 lakh is pre-approved. Pay Rs 4,999 processing fee and GST to get instant disbursal." },
  { id: "tr-s36", label: "scam", category: "loan_app", text: "Your loan is sanctioned. Transfer the first EMI as a refundable security deposit to activate the disbursement." },
  { id: "tr-s37", label: "scam", category: "loan_app", text: "Bad credit score? Get an instant loan with no documents. Pay a small verification fee to unlock your credit limit." },
  { id: "tr-s38", label: "scam", category: "loan_app", text: "Loan approved! Pay Rs 2,000 GST via this link before 6 PM or your sanction letter will be cancelled." },

  // ------------------------------- SCAM: tech support -----------------------------
  { id: "tr-s39", label: "scam", category: "tech_support", text: "Microsoft Security Alert: Your computer is infected with 5 viruses. Call our toll-free number immediately for support." },
  { id: "tr-s40", label: "scam", category: "tech_support", text: "Your Netflix subscription will auto-renew today for Rs 1,499. To cancel, call this customer care number now." },
  { id: "tr-s41", label: "scam", category: "tech_support", text: "Unauthorized login detected on your Amazon account. Install AnyDesk and call our executive to secure your account." },
  { id: "tr-s42", label: "scam", category: "tech_support", text: "Your Windows license has expired. Your PC will lock in 30 minutes. Call Microsoft support at 90000 00003 to reactivate." },

  // ------------------------------- SCAM: refund / cashback ------------------------
  { id: "tr-s43", label: "scam", category: "refund_cashback", text: "Your electricity bill payment failed but Rs 1,250 was debited. Click http://refund-bill.xyz to claim your refund and verify your bank details." },
  { id: "tr-s44", label: "scam", category: "refund_cashback", text: "You have a cashback of Rs 2,000 pending. Approve the UPI collect request and enter your UPI PIN to receive it." },
  { id: "tr-s45", label: "scam", category: "refund_cashback", text: "You overpaid for your order. Scan this QR code and enter your PIN to get the excess amount refunded." },
  { id: "tr-s46", label: "scam", category: "refund_cashback", text: "Recharge failed? Claim instant cashback by clicking http://cashback-offer.top and completing your card verification." },

  // ------------------------------- SCAM: utility ----------------------------------
  { id: "tr-s47", label: "scam", category: "utility_disconnection", text: "URGENT: Your electricity supply will be disconnected tonight at 9:30 PM because your last bill was not updated. Call this number immediately." },
  { id: "tr-s48", label: "scam", category: "utility_disconnection", text: "Your broadband connection will be suspended today due to unpaid dues. Pay Rs 499 via http://broadband-pay.click to continue service." },
  { id: "tr-s49", label: "scam", category: "utility_disconnection", text: "Final warning: electricity connection will be cut in 2 hours. Contact our officer on WhatsApp to update your bill." },
  { id: "tr-s50", label: "scam", category: "utility_disconnection", text: "Gas connection will be disconnected today. Pay pending bill Rs 350 at http://gas-bill.online immediately to avoid disconnection." },

  // ------------------------------- SCAM: romance / emergency ----------------------
  { id: "tr-s51", label: "scam", category: "romance_emergency", text: "Dear, I am stuck at the airport and my card is not working. Please send Rs 15,000 urgently for my visa fee. I will pay you back." },
  { id: "tr-s52", label: "scam", category: "romance_emergency", text: "I met with an accident and need money for surgery. Please transfer to this account, I have no one else to ask." },
  { id: "tr-s53", label: "scam", category: "romance_emergency", text: "Customs is holding the gift I sent you. Pay the clearance fee to the agent so I can finally meet you." },

  // ------------------------------- SCAM: Hinglish --------------------------------
  { id: "tr-s54", label: "scam", category: "kyc_bank", text: "Aapka bank account aaj block ho jayega. KYC turant update karo aur OTP share karo." },
  { id: "tr-s55", label: "scam", category: "parcel_customs", text: "Aapka parcel customs mein ruka hai. Illegal saman mila hai. Turant Rs 2500 pay karo warna police case hoga." },
  { id: "tr-s56", label: "scam", category: "lottery_prize", text: "Aapne lottery jeeti hai! Rs 25 lakh ka prize paane ke liye processing fee bhejo." },
  { id: "tr-s57", label: "scam", category: "utility_disconnection", text: "Bijli aaj raat 9 baje kat jayegi. Turant is link par bill pay karo." },

  // ------------------------------- LEGIT: OTP / bank alerts ------------------------
  { id: "tr-l01", label: "legit", category: "otp", text: "123456 is your OTP for SBI net banking. It is valid for 10 minutes. Do not share it with anyone." },
  { id: "tr-l02", label: "legit", category: "otp", text: "Your OTP for HDFC Bank login is 482913. Never share this code with anyone, including bank staff." },
  { id: "tr-l03", label: "legit", category: "bank_alert", text: "Dear Customer, Rs 1,200.00 has been debited from your account on 23-12-2026 at Amazon. Available balance Rs 18,450.00." },
  { id: "tr-l04", label: "legit", category: "bank_alert", text: "Your account was credited with Rs 12,000 on 22-12-2026 towards salary. Available balance Rs 45,300." },
  { id: "tr-l05", label: "legit", category: "bank_alert", text: "Your credit card statement for December is ready. Total due Rs 8,450. Minimum due Rs 420. Pay via the official bank app." },
  { id: "tr-l06", label: "legit", category: "bank_alert", text: "We noticed a login to your Google account from a new device. If this was you, no action is needed. Review activity in your account." },
  { id: "tr-l07", label: "legit", category: "bank_alert", text: "Your UPI payment of Rs 350 to Chai Point was successful. Transaction ID 6182938475." },
  { id: "tr-l08", label: "legit", category: "bank_alert", text: "Your monthly account statement is available in the app. You can download it from the statements section." },
  { id: "tr-l09", label: "legit", category: "bank_alert", text: "Your UPI PIN has been changed successfully. If this was not you, call the number printed on your card." },
  { id: "tr-l10", label: "legit", category: "bank_alert", text: "Your dividend of Rs 450 has been credited to your bank account. Details are available in the investor portal." },
  { id: "tr-l11", label: "legit", category: "bank_alert", text: "Your income tax refund of Rs 8,240 has been credited to your bank account. Check the tax portal for details." },

  // ------------------------------- LEGIT: orders / delivery -----------------------
  { id: "tr-l12", label: "legit", category: "delivery", text: "Your order #402-1189 has been shipped and will be delivered by Friday. Track it in the Amazon app." },
  { id: "tr-l13", label: "legit", category: "delivery", text: "Your Flipkart package is out for delivery today between 10 AM and 1 PM. Please keep an OTP ready for delivery." },
  { id: "tr-l14", label: "legit", category: "delivery", text: "Your India Post parcel has reached the local delivery office and will be delivered tomorrow. No payment is required." },
  { id: "tr-l15", label: "legit", category: "delivery", text: "Your Swiggy order is on the way and will arrive in 18 minutes. Share the delivery OTP 4821 with the rider only at the door." },
  { id: "tr-l16", label: "legit", category: "delivery", text: "Your food delivery OTP is 5521. Do not share it before the order arrives." },
  { id: "tr-l17", label: "legit", category: "delivery", text: "Your parcel was delivered today at 2:14 PM and was received by the security desk. Thank you for choosing us." },
  { id: "tr-l18", label: "legit", category: "delivery", text: "Thank you for your order! Your invoice for Rs 1,899 is attached. We hope you enjoy your purchase." },
  { id: "tr-l19", label: "legit", category: "delivery", text: "Your e-commerce return pickup is scheduled for tomorrow between 11 AM and 2 PM. No fee is required." },

  // ------------------------------- LEGIT: jobs / education ------------------------
  { id: "tr-l20", label: "legit", category: "job", text: "Interview invitation: We would like to schedule a 30-minute video interview for the Software Engineer role on Thursday at 3 PM. Please confirm your availability." },
  { id: "tr-l21", label: "legit", category: "job", text: "Thank you for applying. After reviewing your resume, we would like to move forward with a short call. Our recruiter will contact you from our official company email." },
  { id: "tr-l22", label: "legit", category: "job", text: "Your application for the Data Analyst position has been received. We will update you within two weeks." },
  { id: "tr-l23", label: "legit", category: "job", text: "Hi, this is Priya from ABC College placements. Please share your updated resume by Friday for the campus drive." },
  { id: "tr-l24", label: "legit", category: "job", text: "You have been shortlisted for the final round of the hackathon. The schedule will be shared on the event page." },
  { id: "tr-l25", label: "legit", category: "education", text: "Dear student, your semester fee payment of Rs 25,000 has been received. Your receipt is available on the college portal." },
  { id: "tr-l26", label: "legit", category: "education", text: "Your library book is due on 28 December. Renew it online to avoid a late fee." },
  { id: "tr-l27", label: "legit", category: "education", text: "Your certificate for the workshop is ready. You can download it from the course dashboard." },
  { id: "tr-l28", label: "legit", category: "education", text: "Your college fest pass has been confirmed. Show the QR code at the entry gate." },
  { id: "tr-l29", label: "legit", category: "education", text: "Please find attached the meeting notes from today. Let me know if I missed anything." },

  // ------------------------------- LEGIT: bills / refunds -------------------------
  { id: "tr-l30", label: "legit", category: "bill", text: "Thank you for your payment of Rs 499. Your broadband bill for December is paid. No further action is needed." },
  { id: "tr-l31", label: "legit", category: "bill", text: "Your electricity bill of Rs 1,240 for December has been generated. Pay by 31 December through the official BESCOM app." },
  { id: "tr-l32", label: "legit", category: "bill", text: "Your subscription renewal of Rs 299 for Spotify Premium is scheduled on 1 January. You can cancel anytime in settings." },
  { id: "tr-l33", label: "legit", category: "bill", text: "Your monthly mobile recharge of Rs 239 was successful. You now have unlimited calls and 1.5 GB data per day." },
  { id: "tr-l34", label: "legit", category: "bill", text: "Your LIC premium of Rs 3,200 is due on 5 January. Pay through the official LIC app or website." },
  { id: "tr-l35", label: "legit", category: "bill", text: "Your electricity payment of Rs 1,240 was successful. Your new balance is Rs 0.00." },
  { id: "tr-l36", label: "legit", category: "refund", text: "Your refund of Rs 1,299 for order #8821 has been processed to your original payment method. It should reflect in 5-7 business days." },
  { id: "tr-l37", label: "legit", category: "bill", text: "Your gas cylinder booking is confirmed. Delivery is expected within 48 hours at your registered address." },
  { id: "tr-l38", label: "legit", category: "refund", text: "Your KYC has been successfully updated at our branch. No further action is required." },

  // ------------------------------- LEGIT: everyday ---------------------------------
  { id: "tr-l39", label: "legit", category: "everyday", text: "Your appointment with Dr. Mehta is confirmed for 24 December at 11:30 AM. Reply YES to confirm or reschedule through the patient portal." },
  { id: "tr-l40", label: "legit", category: "everyday", text: "Your train ticket PNR 8451209 is confirmed. Coach B4, Seat 32. Happy journey!" },
  { id: "tr-l41", label: "legit", category: "everyday", text: "Your IRCTC OTP for login is 739201. Do not share this OTP with anyone. IRCTC never asks for your OTP." },
  { id: "tr-l42", label: "legit", category: "everyday", text: "Your Zoom meeting with the project team starts at 4:00 PM. Join using the link in your calendar invite." },
  { id: "tr-l43", label: "legit", category: "everyday", text: "Your Aadhaar update request has been accepted. Your reference number is 1234/56789. Check status on the UIDAI website." },
  { id: "tr-l44", label: "legit", category: "everyday", text: "Your Google verification code is 902133. Don't share this code with anyone." },
  { id: "tr-l45", label: "legit", category: "everyday", text: "Your boarding pass for flight AI 805 is ready. Check-in opens 48 hours before departure on the airline website." },
  { id: "tr-l46", label: "legit", category: "everyday", text: "Your prescription is ready for pickup at the pharmacy. Please bring your ID." },
  { id: "tr-l47", label: "legit", category: "everyday", text: "Hi, your table for two at 8 PM tonight is confirmed. We look forward to seeing you." },
  { id: "tr-l48", label: "legit", category: "everyday", text: "Hi, just checking if you are free for a project call tomorrow morning at 10?" },
  { id: "tr-l49", label: "legit", category: "everyday", text: "Your Netflix plan has been renewed for Rs 199. You can manage your plan in the account settings." },
  { id: "tr-l50", label: "legit", category: "everyday", text: "Your train ticket has been booked. Payment of Rs 1,450 was successful. Check your email for the e-ticket." },
  { id: "tr-l51", label: "legit", category: "refund", text: "Aapka Rs 500 ka refund original payment method mein 3 din mein aa jayega. Koi PIN ya OTP share karne ki zaroorat nahi hai." },
  { id: "tr-l52", label: "legit", category: "delivery", text: "Aapka order aaj deliver ho gaya hai. Koi payment ya OTP share karne ki zaroorat nahi hai." },
  { id: "tr-l53", label: "legit", category: "everyday", text: "Aapka appointment kal subah 11 baje confirm hai. Koi fee nahi hai, bas apna ID le kar aayein." },
];
