# UI/UX Flow Document
# VaidyaVerse — Complete User Journey Specification

**Version:** 1.0  
**Date:** 2026-06-29  

---

## Design System

### Color Palette
```
Background (Dark):   #050D1A  (deep navy black)
Surface:             #0A1628  (card background)
Surface Elevated:    #0F2040  (elevated cards)
Primary Accent:      #0FFCBE  (neon teal)
Secondary Accent:    #00E676  (emerald green)
Premium Gradient:    #7C4DFF → #448AFF  (blue-purple)
Boost Orange:        #FF6D00
Text Primary:        #FFFFFF
Text Secondary:      #94A3B8
Text Tertiary:       #475569
Error:               #FF5252
Warning:             #FFB300
Success:             #00E676
Divider:             rgba(255,255,255,0.08)
Glass:               rgba(255,255,255,0.05) + blur(20)
```

### Typography
```
Heading Display:  Sora Bold, 28–36sp
Heading 1:        Sora SemiBold, 22sp
Heading 2:        Sora SemiBold, 18sp
Body Large:       Inter Regular, 16sp
Body Medium:      Inter Regular, 14sp
Body Small:       Inter Regular, 12sp
Caption:          Inter Regular, 11sp
Button:           Inter SemiBold, 14sp
```

### Component Tokens
```
Border Radius:    Card 16dp, Button 12dp, Chip 20dp, Avatar 50%
Glassmorphism:    background rgba(255,255,255,0.05), blur 20px, border rgba(255,255,255,0.1)
Shadow:           0 4px 24px rgba(15,252,190,0.08)
Animation Speed:  Fast 150ms, Normal 250ms, Slow 400ms
Animation Curve:  cubic-bezier(0.25, 0.46, 0.45, 0.94)
```

---

## 1. App Launch Flow

```
App Launch
    │
    ├── First Time User
    │       └── Splash Screen (2s logo animation)
    │               └── Onboarding (3 slides: Learn, Connect, Grow)
    │                       └── Get Started → Auth Screen
    │
    └── Returning User
            └── Splash Screen
                    └── Check Auth State
                            ├── Not logged in → Auth Screen
                            ├── Logged in + Unverified → Verification Pending Screen
                            └── Logged in + Verified → Home Feed
```

---

## 2. Authentication Flows

### 2.1 Phone OTP Signup
```
Enter Phone Number
    └── "Send OTP" Button
            └── OTP Screen (6-digit input, 60s countdown, resend)
                    └── Role Selection (Student / Doctor)
                            └── Health Disclaimer Screen (must scroll + tap "I Understand")
                                    └── Display Name Entry
                                            └── Language Preference (English / Hindi)
                                                    └── Account Created → Verification Flow
```

### 2.2 Email/Password Signup
```
Email + Password + Confirm Password Entry
    └── Password strength indicator
            └── Role Selection
                    └── Health Disclaimer
                            └── Display Name + Language
                                    └── Account Created → Verification Flow
```

### 2.3 Google Sign-In
```
Google OAuth Sheet
    └── (If new account) Role Selection
            └── Health Disclaimer
                    └── Display Name + Language
                            └── Account Created → Verification Flow
```

---

## 3. Student Verification Flow

```
Verification Required Screen
    └── "Start Verification" Button
            └── Step 1: Personal Info
            │       Full Name, Phone, Email
            │
            └── Step 2: Academic Info
            │       Course (BAMS / MD Ay / Intern / Diploma / General)
            │       College Name, Year, Semester
            │
            └── Step 3: Document Upload
            │       Student ID (image or PDF, max 10MB)
            │       Upload progress indicator
            │
            └── Step 4: Preferences
            │       Preferred Language (EN/HI)
            │       Interest Areas (multi-select chips)
            │       Quiz Year Level (asked again before first quiz)
            │
            └── Step 5: Submit
                    Confirmation screen → "Under Review"
                    └── Status Screen (check verification status)
                            ├── Approved → Full Access
                            └── Rejected → Rejection reason + "Resubmit" option
```

---

## 4. Doctor Verification Flow

```
Verification Required Screen
    └── "Start Verification" Button
            └── Step 1: Personal Info
            │       Full Name, Phone, Email
            │
            └── Step 2: Professional Info
            │       Qualification, Registration Number
            │       Specialization, Years of Experience
            │       Clinic/Hospital (optional)
            │
            └── Step 3: Document Upload
            │       Medical Council Proof (PDF/Image)
            │       Government ID (optional PDF/Image)
            │       Professional Profile Photo (required)
            │
            └── Step 4: Bio (optional)
            │       Short professional bio
            │
            └── Step 5: Submit
                    Confirmation → "Under Manual Review"
                    Note: "Manual review takes 24–48 hours"
                            ├── Approved → Verified Doctor Badge + Full Access
                            └── Rejected → Reason + Resubmit
```

---

## 5. Student Navigation (Bottom Nav)

```
┌──────────────────────────────────────────────────┐
│  🏠 Home  │  🔍 Explore  │  🔎 Search  │  📝 Quiz  │  👤 Profile  │
└──────────────────────────────────────────────────┘
```

### 5.1 Home Tab
```
App Bar: VaidyaVerse logo | Notification Bell (with badge)
│
├── Streak Banner Card (current streak, today's goal)
├── Daily Quiz Reminder Card (if not completed today)
├── Post Cards (from followed doctors)
│       Each Card:
│       ├── Doctor avatar + name + Verified badge
│       ├── Post time
│       ├── Case title
│       ├── Category chip
│       ├── Media (photo/video, tap to expand)
│       ├── Symptom preview (2 lines)
│       ├── [Like] [Comment] [Save] [Report]
│       └── "Recommended" chip (if boosted)
│
└── Suggested Doctors Section
        Doctor horizontal scroll cards
```

### 5.2 Explore Tab
```
App Bar: "Explore" | Filter icon
│
├── Search Bar (decorative, taps to Search screen)
├── Category Chips (horizontal scroll)
│       Kayachikitsa | Panchakarma | Dravyaguna | ...
│
├── Trending Now Section
│       Post cards
│
├── Popular Doctors Section
│       Doctor profile cards (horizontal scroll)
│
└── All Posts Grid/List Toggle
        All verified doctor posts (latest first)
```

### 5.3 Search Tab
```
Full-screen Search
│
├── Search Bar (auto-focus)
├── Empty State: "Trending Doctors" + "Popular Topics"
│
└── Results:
        Doctors Tab | Posts Tab
        Filter chips: Category, Verified Only, Year, Specialization
```

### 5.4 Quiz Tab
```
Quiz Home
│
├── Today's Streak Card
├── "Year Level: BAMS Year 2" [Change] button
│       (If not set, opens year selection bottom sheet FIRST)
│
├── Daily Quiz Card
│       "5 Questions · No Negative Marking"
│       Subject of the day
│       [Start Quiz] button (disabled if completed today)
│
└── Quiz History (last 7 days scores)

Year Selection Bottom Sheet (shown if year not set or on Change):
├── BAMS Year 1–5
├── MD Ayurveda Year 1–3
├── Intern
├── Diploma/Certificate
└── General Learner
```

### 5.5 Profile Tab
```
Student Profile
│
├── Avatar + Name + @username
├── Streak Badge + Current Streak count
├── Stats Row: Saved | Following | Badges
├── Badges Section (streak milestones)
├── Settings gear icon (top right)
│
├── Saved Posts Tab | Activity Tab
│
└── Safety Center (button at bottom)
        ├── Report History
        ├── Blocked Users
        ├── Privacy Settings
        ├── Data Deletion Request
        ├── Community Guidelines
        ├── Health Disclaimer
        ├── Help & Support
        └── Delete Account
```

---

## 6. Doctor Navigation (Bottom Nav)

```
┌────────────────────────────────────────────────────────┐
│  🏠 Home  │  ➕ Upload  │  🔎 Search  │  💬 Messages  │  📊 Profile  │
└────────────────────────────────────────────────────────┘
```

### 6.1 Doctor Home Tab
```
App Bar: VaidyaVerse logo | Notifications
│
├── Quick Stats Banner
│       Followers | Post Views | Weekly Posts (x/5 or Unlimited)
│
├── My Recent Posts (horizontal scroll)
│
├── Discover: Other Verified Doctors
│
└── Notifications inline (report warnings, new followers, comments)
```

### 6.2 Upload Tab (Doctor Only)
```
Upload Post — Full Case Template Form
│
├── Step 1: Case Basics
│       Case Title* | Category* | Language (EN/HI)*
│
├── Step 2: Clinical Details
│       Symptoms* | Possible Cause* | Ayurvedic Explanation*
│       Dosha Involvement* | Treatment Principle*
│
├── Step 3: Treatment Details
│       Medicine/Herb Category* | Diet/Lifestyle Advice*
│
├── Step 4: Tags and Media
│       Tags* (multi-select + add custom)
│       Photo/Video upload* (min 1, max 5 photos or 1 video)
│       Video: compress + duration validation
│
├── Step 5: Privacy Consent
│       Checkbox 1: "I confirm this case is for educational purposes only."
│       Checkbox 2: "I confirm patient identity is hidden or valid consent taken."
│       Checkbox 3: "I confirm no personal patient information is visible."
│       Checkbox 4: "I accept full responsibility for the uploaded content."
│       Checkbox 5: "I understand the post can be hidden, removed, or reviewed."
│       [All 5 must be checked to enable Publish]
│
└── [Publish Post] button → Loading → Success animation
        (Educational disclaimer auto-appended to post)
```

### 6.3 Doctor Profile / Analytics Tab
```
Doctor Profile
│
├── Avatar + Name + Verified Badge + Follower Count
├── Specialization + Qualification + Years Experience
├── Bio
│
├── Free Analytics Panel:
│       Post Views | Likes | Comments | Saves | Followers gained
│
├── Premium Analytics Panel (if premium):
│       Advanced engagement charts | Boost performance | Profile visits
│
├── My Posts Grid
│
└── Safety Center + Settings
```

---

## 7. Post Detail Screen

```
Post Detail
│
├── Doctor header (avatar + name + verified + follow button)
├── Post time + category chip + language
│
├── Media Viewer (photo/video with swipe)
│
├── Case Content:
│       Case Title (H1)
│       Symptoms
│       Possible Cause
│       Ayurvedic Explanation
│       Dosha Involvement
│       Treatment Principle
│       Medicine/Herb Category
│       Diet/Lifestyle Advice
│
├── Tags (tappable chips)
│
├── Educational Disclaimer (collapsed, expandable)
│
├── Actions Row: [Like] [Save] [Report]
│
└── Comments Section
        Comment input (verified students only)
        Comment cards:
        ├── Student name + text + report button
        └── Doctor reply (indented, doctor badge)
```

---

## 8. Direct Messaging Flow

```
Premium Student: Messages accessed via Doctor Profile → "Message" button
    │
    ├── Not premium → Premium Paywall
    ├── Not following → "Follow first to message"
    └── Premium + Following → Chat Screen
                │
                ├── First open: Full-screen chat warning disclaimer
                │       [Understood, Continue] button
                │
                └── Chat UI:
                        Message bubbles (student blue, doctor teal)
                        Input bar: Text | Attach image | Attach PDF
                        Doctor header with block/report options
```

---

## 9. Premium Paywall Screen

```
Premium Upgrade Screen
│
├── Premium benefits list (animated)
│       ✓ Unlimited messaging with followed doctors
│       ✓ Full quiz explanations
│       ✓ Advanced learning benefits
│
├── Trial Banner
│       "7 days free, then ₹49/month"
│       "Trial once per verified identity"
│
├── Plan Toggle: Monthly (₹49) | Yearly (₹499)
│       Yearly shows "Save 15%" badge
│
├── [Start Free Trial] / [Subscribe Now] button
│       → Google Play Billing sheet
│
└── Terms: "Trial auto-renews. Cancel anytime in Google Play."
```

---

## 10. Onboarding Slides (First Launch)

### Slide 1: Learn
```
Visual: Doctor posting case (animated illustration)
Title: "Learn from Verified Ayurveda Doctors"
Body: "Access structured clinical cases, disease discussions, and expert insights."
```

### Slide 2: Grow
```
Visual: Quiz + streak animation
Title: "Daily Quizzes. Build Your Streak."
Body: "Year-wise BAMS quizzes, streaks, and milestone rewards to accelerate your learning."
```

### Slide 3: Connect
```
Visual: Student messaging doctor (premium)
Title: "Connect with Experts"
Body: "Premium students can directly message verified doctors they follow."
```

---

## 11. Admin Dashboard UI Flow

```
Login Screen
    └── Email + Password
            └── TOTP 2FA Entry (6-digit code, 30s refresh)
                    └── Dashboard Home
                            ├── Quick Stats (pending verifications, active reports, boosts)
                            ├── Alert Banners (priority reports, suspicious logins)
                            └── Navigation Sidebar (all 14 sections)
```

### Admin Sidebar Sections:
1. Dashboard
2. Student Verification (queue count badge)
3. Doctor Verification (queue count badge)
4. Posts
5. Reports (urgent badge if priority reports)
6. Message Review
7. Quiz Management
8. Payments
9. Boost Approval
10. Users
11. Doctor Quality Scores
12. Security Logs
13. Data Deletion Requests
14. Emergency Lock Mode (red toggle at bottom of sidebar)

---

## 12. Notification Center

```
Notification Bell → Full notification list
│
├── Unread notifications (highlighted)
│       New post from Dr. X
│       "Dr. X replied to your comment"
│       "Daily quiz available - maintain your 15-day streak!"
│       "Your streak will break tonight! Complete your quiz."
│       "Premium trial ends in 1 day"
│
└── Mark all as read button
```

---

## 13. Settings Screen

```
Settings
│
├── Account
│       Edit Profile
│       Change Password
│       Linked Accounts (Google)
│
├── Preferences
│       Language: English / Hindi [toggle]
│       Theme: Dark / Light [toggle]
│       Notification preferences
│       Quiz year level
│
├── Privacy & Safety
│       → Safety Center
│
├── Subscription
│       Current plan + expiry
│       → Google Play subscription management
│
└── About
        Version | Privacy Policy | Terms | Community Guidelines
```
