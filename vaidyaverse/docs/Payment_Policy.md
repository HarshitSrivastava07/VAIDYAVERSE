# Payment Policy
# VaidyaVerse

**Version:** 1.0  
**Date:** 2026-06-29  
**Payment Processor:** Google Play Billing (Android)  

---

## 1. Payment Overview

All payments on VaidyaVerse are processed exclusively through **Google Play Billing** on the Android app. The web app does not currently support payments. Web users must complete all premium subscriptions and boost purchases on the Android app.

VaidyaVerse never stores or processes credit/debit card details directly. All financial transactions are handled by Google Play.

---

## 2. Premium Subscription Plans

### Student Premium
| Plan | Price |
|------|-------|
| Monthly | ₹49/month |
| Yearly | ₹499/year |

### Doctor Premium
| Plan | Price |
|------|-------|
| Monthly | ₹49/month |
| Yearly | ₹499/year |

### Student Premium Unlocks:
- Unlimited direct messaging with followed doctors
- Full quiz explanations (beyond the 2–3 line free preview)
- Advanced learning benefits

### Doctor Premium Unlocks:
- Unlimited posts per week (vs. 5 posts/week free)
- Video uploads up to 2 minutes (vs. 30 seconds free)
- Doctor-to-doctor direct messaging
- Advanced analytics
- Premium badge on profile

---

## 3. Free Trial

- **Duration:** 7 days
- **Availability:** Once per verified identity (name + phone/email combination)
- **Activation:** Trial begins only when you activate subscription auto-renewal in Google Play
- **Cancellation:** You must cancel before the 7-day trial ends to avoid being charged
- **Auto-charge:** If not cancelled before 7 days, Google Play automatically charges the subscription amount

### Trial Rules:
1. Trial is tied to verified identity — not device or account
2. Deleting and recreating an account with the same verified identity does NOT restore trial eligibility
3. Using a monthly trial blocks the yearly trial, and vice versa
4. One trial per identity across all plan types, ever
5. Trial once used (even partially) is not available again

---

## 4. Premium Activation

1. User selects plan in app → Google Play Billing interface opens
2. User completes payment or starts trial in Google Play
3. Google Play sends purchase token to VaidyaVerse backend
4. VaidyaVerse backend verifies purchase token with Google Play API server-side
5. Only after successful verification does the backend activate premium
6. **Premium is NEVER activated based on app-side response alone**

---

## 5. Premium Lock — No Grace Period

Premium features lock **instantly** in any of the following situations:
- Trial ends without activating payment
- Payment fails or is declined
- Subscription is cancelled (locks at end of current paid period)
- Subscription expires
- Refund processed by Google Play

There is no grace period. Premium access ends the moment the paid period ends or payment fails.

---

## 6. Cancellation Policy

- You may cancel your subscription at any time via Google Play subscription settings
- After cancellation, premium access continues until the end of the current paid billing period
- After that period ends, premium locks immediately (no grace period)
- VaidyaVerse does not manually process cancellations — use Google Play settings

---

## 7. Post Boost Pricing

| Boost Duration | Price |
|---------------|-------|
| 1 day | ₹9 |
| 5 days | ₹39 |
| 7 days | ₹99 |
| 15 days | ₹199 |

### Boost Workflow:
1. Doctor submits boost request in app
2. Super Admin reviews and approves or rejects the request
3. Only after admin approval does the payment option unlock for the doctor
4. Doctor pays via Google Play Billing
5. Backend verifies payment token server-side
6. Only after backend verification does the boost become active

### Boost Rules:
- No free trial for boost
- No refund once boost is paid and started
- Boost does not start if payment is not verified
- Boost does not start if admin has not approved
- Boost expires at the exact duration end — no extension
- If boost payment fails, boost does not start
- Reported posts cannot be boosted until admin clears the report

---

## 8. Refund Policy

### Premium Subscriptions:
- Refunds follow Google Play's refund policy
- VaidyaVerse does not independently issue refunds for premium subscriptions
- For refund requests, use Google Play's "Request a Refund" feature
- Trial periods that convert to paid are subject to Google Play's standard refund terms

### Boost:
- **No refunds** once a boost has been paid and started
- If boost was never activated (payment failed or admin rejected), no charge occurs

---

## 9. Payment Security

- VaidyaVerse never stores card details, bank details, or raw payment information
- All payment data is handled by Google Play Billing
- Purchase tokens are verified server-side via the Google Play Developer API
- Payment records stored in VaidyaVerse backend include: order ID, purchase token, plan type, timestamp, and verification status
- Payment records are retained for 7 years for accounting and legal compliance

---

## 10. Web App — Payment Notice

The VaidyaVerse web app does not support payments at launch.

If you are using the web app and wish to subscribe to premium or boost a post:
1. Download the VaidyaVerse Android app
2. Complete your payment on the Android app
3. Your premium status will reflect across platforms once verified

---

## 11. Payment States

| Status | Meaning |
|--------|---------|
| Trial Active | 7-day free trial running |
| Premium Active | Paid premium subscription active |
| Trial Expired | Trial ended, no payment made |
| Payment Failed | Billing failed; premium locked |
| Subscription Expired | Subscription end date passed |
| Subscription Cancelled | User cancelled; active until period end |
| Premium Locked | No active premium |
| Boost Requested | Doctor submitted boost request |
| Boost Approved | Admin approved; awaiting payment |
| Boost Pending Payment | Payment not yet confirmed |
| Boost Active | Boost paid, verified, and running |
| Boost Expired | Boost duration ended |
| Boost Rejected | Admin rejected boost request |
| Payment Refunded | Google Play issued refund |

---

## 12. Disputes

For payment disputes:
1. First contact Google Play support (as payments are handled by Google Play)
2. For platform-specific issues (premium not activating after payment), contact VaidyaVerse support via Help & Support in the app

---

*Payment Policy is subject to change. Users will be notified of significant changes.*
