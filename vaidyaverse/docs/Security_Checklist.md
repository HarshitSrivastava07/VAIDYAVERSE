# Security Checklist
# VaidyaVerse

**Version:** 1.0  
**Date:** 2026-06-29  
**Security Philosophy:** Defense-in-depth — multiple overlapping security layers  

> ⚠️ No application is impossible to hack. VaidyaVerse uses defense-in-depth to reduce risk as much as technically possible. Security must be audited regularly and updated as threats evolve.

---

## Layer 1 — Authentication Security

| Item | Implementation | Status |
|------|---------------|--------|
| Phone OTP with expiry | Firebase Auth: 5-min OTP, 3-attempt limit | Required |
| Email/password (hashed) | Firebase Auth (bcrypt internally) | Required |
| Google OAuth | Firebase Google Sign-In | Required |
| Strong password policy | Min 8 chars, uppercase, number, special char | Required |
| OTP rate limiting | Max 3 OTP requests per 10 minutes per phone | Required |
| Admin 2FA mandatory | TOTP (Google Authenticator) required on every admin login | Required |
| Admin 2FA bypass prevention | No "skip 2FA" option; no backup codes unless emergency | Required |
| Admin session timeout | Auto-logout after 15 minutes of inactivity | Required |
| Admin failed login lock | 5 failed attempts = 30-minute account lock | Required |
| Admin login alerts | Email + phone notification on every admin login | Required |
| Admin backup recovery | Secure backup email/phone for Super Admin recovery only | Required |
| JWT security | Short-lived JWTs (15 min), refresh token rotation | Required |
| Session invalidation | All sessions invalidated on password change or emergency lock | Required |

---

## Layer 2 — Authorization and Access Control

| Item | Implementation | Status |
|------|---------------|--------|
| Role-based access | Firebase Custom Claims: student, doctor, admin | Required |
| Firestore security rules | Field-level rules enforced server-side | Required |
| Admin collection isolation | `adminSessions`, `auditLogs` not accessible by non-admin | Required |
| Verification doc isolation | Storage: verification docs accessible by admin only via signed URLs | Required |
| Chat isolation | Messages readable only by participants + admin | Required |
| Chat media isolation | Storage reads for chat attachments require chat participation or admin role | Required |
| No direct DB access | No client can query Firestore directly without going through security rules | Required |
| Backend-only premium unlock | Premium never activated from client-side response | Required |
| Server-side payment verify | Google Play token verified via backend API only | Required |
| Cloud Functions auth check | Every function verifies caller auth before processing | Required |
| Admin panel: server-side auth | Next.js API routes verify session before any data operation | Required |
| Admin callable session auth | Sensitive Cloud Functions require admin claim plus active 2FA admin session | Required |
| Emergency lock server-side check | `appConfig/global.emergencyLockMode` checked on every write operation | Required |

---

## Layer 3 — Data Security

| Item | Implementation | Status |
|------|---------------|--------|
| Encryption at rest | Firebase/Google Cloud: AES-256 (automatic) | Required |
| Encryption in transit | TLS 1.3+ enforced for all connections | Required |
| No plain-text passwords | Firebase Auth handles hashing; never stored in DB | Required |
| Signed media URLs | All media served via time-limited signed URLs (1-hour expiry) | Required |
| No public storage URLs | All Firebase Storage paths private; no public download URLs | Required |
| Message encryption | Firestore TLS in transit; encryption at rest via Google Cloud | Required |
| Sensitive field masking | Payment tokens not stored in full; only order IDs and status | Required |
| Audit log immutability | Audit logs: append-only; no update/delete rules in Firestore | Required |
| Environment variables | API keys, Firebase config in `.env` (never hardcoded) | Required |
| Secrets management | Firebase/GCP Secret Manager for sensitive backend secrets | Required |
| Database backup | Automated daily Firestore export to GCS | Required |
| Separate data tiers | Production DB, Audit/Retention DB, Masked Training Data — isolated | Required |

---

## Layer 4 — API and Backend Security

| Item | Implementation | Status |
|------|---------------|--------|
| Input validation (server-side) | All Cloud Function inputs validated with zod/joi | Required |
| Output sanitization | All API responses sanitized; no sensitive field leakage | Required |
| Rate limiting | Per-user rate limits in Cloud Functions (e.g., max 10 posts/min) | Required |
| CSRF protection | Next.js admin uses custom CSRF tokens on all state-changing requests | Required |
| XSS protection | Content Security Policy headers on admin dashboard | Required |
| SQL injection | Not applicable (Firestore is NoSQL; parameterized queries used) | Required |
| File upload validation | MIME type check, file size limit, virus scan (ClamAV or Cloud DLP) | Required |
| Video processing server-side | Videos processed through Cloud Functions; not served raw | Required |
| No direct Firestore from admin frontend | All admin operations go through Next.js API routes | Required |
| Webhook verification | Google Play webhook payloads verified using Google's pub/sub signature | Required |

---

## Layer 5 — Admin Dashboard Security

| Item | Implementation | Status |
|------|---------------|--------|
| No public admin registration | Admin account seeded manually via Firebase Admin SDK script | Required |
| TOTP 2FA on every login | No login without valid TOTP code | Required |
| IP monitoring | Admin login IPs logged; anomalous IPs trigger alerts | Required |
| Device fingerprinting | Admin sessions tracked by device/browser fingerprint | Required |
| Suspicious activity alerts | Unusual login time, location, or failed attempts → email/phone alert | Required |
| Inactivity logout | 15-minute inactivity auto-logout | Required |
| HTTPS only | Firebase Hosting / Vercel enforce HTTPS; HTTP redirected | Required |
| Security headers | CSP, X-Frame-Options, X-Content-Type-Options, HSTS set | Required |
| Audit log for every action | Every admin action logged before execution | Required |
| Message review logging | Admin must provide reason before viewing any chat | Required |
| Verification doc view logging | Accessing verification doc logged with timestamp + IP | Required |

---

## Layer 6 — Mobile App Security (Android)

| Item | Implementation | Status |
|------|---------------|--------|
| FLAG_SECURE on all screens | Prevents system screenshot and screen recording | Required |
| Certificate pinning | SSL pinning on all API calls from Flutter app | Required |
| Root detection | Warn and optionally restrict on rooted devices | Recommended |
| Emulator detection | Detect and optionally restrict emulator usage | Recommended |
| Obfuscation | Flutter release builds with code obfuscation | Required |
| No sensitive data in logs | Release builds: no logs containing sensitive data | Required |
| Secure local storage | Flutter Secure Storage (Keystore on Android) for tokens | Required |
| In-app warning on resume | "Redistribution prohibited" reminder on app resume | Required |
| Screenshot warning | On-screen disclaimer about copying/recording prohibition | Required |
| Deep link validation | All deep links validated before processing | Required |

---

## Layer 7 — Fraud and Anti-Abuse

| Item | Implementation | Status |
|------|---------------|--------|
| Device fingerprinting | Same-device multi-account detection | Required |
| Trial identity key | Hash of verified identity blocks repeated trial across accounts | Required |
| Bot detection | Analyze quiz patterns, posting speed, comment velocity | Required |
| Fake follower detection | Monitor follower gain rate anomalies | Required |
| Report abuse detection | Track repeated reports from same user | Required |
| Boost abuse detection | Flag doctors repeatedly boosting low-quality posts | Required |
| Rate limits on all actions | Post, comment, like, follow, report — all rate-limited | Required |

---

## Layer 8 — Incident Response

| Item | Implementation | Status |
|------|---------------|--------|
| Emergency Lock Mode | One-click platform freeze from admin dashboard | Required |
| Security alerts | Automated alerts for suspicious activity | Required |
| Admin backup contact | Backup email/phone for Super Admin if primary compromised | Required |
| Incident log | All emergency actions logged with reason and timestamp | Required |
| Recovery procedure | Documented step-by-step recovery for common incidents | Required |
| Regular backups | Daily automated Firestore and Storage backups | Required |
| Penetration testing | Pre-launch security audit recommended | Strongly Recommended |

---

## Pre-Launch Security Verification Checklist

- [ ] All Firestore security rules tested with Firebase emulator
- [ ] All Cloud Function endpoints tested with auth bypass attempts
- [ ] Admin 2FA verified functional
- [ ] Admin session timeout verified (15 min)
- [ ] Failed admin login lockout verified (5 attempts)
- [ ] Signed URL expiry verified (media inaccessible after 1 hour)
- [ ] Premium activation requires backend verification confirmed
- [ ] Payment token server-side verification confirmed
- [ ] Auto-hide at 5 reports tested
- [ ] Emergency Lock Mode tested end-to-end
- [ ] FLAG_SECURE verified on all Flutter screens
- [ ] No sensitive data in production logs
- [ ] Environment variables in secrets manager (not hardcoded)
- [ ] HTTPS enforced on web app and admin dashboard
- [ ] CSP headers verified on admin dashboard
- [ ] Audit log immutability verified (no update/delete path)
- [ ] Verification document access restricted to admin only
- [ ] Message access restricted to participants + admin only
