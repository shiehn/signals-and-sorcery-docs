---
sidebar: auto
head:
  - - meta
    - name: description
      content: Privacy Policy for Signals & Sorcery. What information we collect, which cloud providers process it, and your rights.
  - - meta
    - name: robots
      content: index, follow
---

# Privacy Policy

**Last updated:** December 26, 2026

Signals & Sorcery ("we", "us", "the app") is built and operated by Steve Hiehn as an independent software developer. We take your privacy seriously and aim to collect only what is needed to run the software and its optional cloud services. This policy covers `signalsandsorcery.com`, Signals & Sorcery Lab (Desktop and Web), and the Signals & Sorcery music portal (`signalsandsorceryapi.com`).

## Summary (the short version)

- We **do not sell, rent, or share** your personal information with advertisers.
- The `signalsandsorcery.com` documentation site does **not** load cookie-based Google Analytics or set tracking cookies.
- Local Desktop projects and audio files stay on your computer **unless** you choose to use a cloud feature (cloud generation, Web Lab cloud storage, stem/audio upload features, or publishing a `.sasplay` song).
- You can **cancel your subscription and delete your account at any time**.

## Information We Collect

### 1. Account & Authentication Information
When you create an account or sign in (in Desktop Lab, Web Lab, or the music portal), authentication is handled by **Clerk**:
- Your **email address** and basic profile details (display name / avatar if provided)
- An OAuth account identifier if you sign in with a third-party provider (such as Google)
- Session tokens and standard security metadata required to authenticate API requests

### 2. Payment Information
When you subscribe, payment is processed by **Stripe, Inc.** We never receive or store your full credit card number, CVC, or bank credentials. From Stripe we receive only subscription status, card brand/last four digits (for receipts), and billing country (for tax purposes). Stripe's privacy policy applies to payment data: [https://stripe.com/privacy](https://stripe.com/privacy).

### 3. Generative AI & Cloud Audio Processing
When you explicitly invoke cloud generative features:
- Your musical contract (key, chords, tempo, bars, and text prompts) — and, for transition/audio-conditioned features, any audio excerpt you submit — is transmitted through our API gateway (**Fly.io**) to **Google Cloud** (**Gemini** for MIDI and **Lyria** for audio) and/or **Stability AI** (for Stable Audio generation).
- Provider handling is governed by the [Google Cloud Privacy Notice](https://cloud.google.com/terms/cloud-privacy-notice) and [Stability AI Privacy Policy](https://stability.ai/privacy-policy).

### 4. Cloud Storage, Stem Uploads & Published Songs
- **Web Lab & cloud sync:** Projects and audio assets you save to Web Lab or upload for cloud processing (such as cloud stem/transition workflows or published `.sasplay` releases) are transmitted through our gateway (**Fly.io**) and stored in **Tigris** object storage and our PostgreSQL database.
- **Public releases:** When you publish a `.sasplay` song as public on the music portal, the archive, title, tags, cover art, and artist display name are accessible to listeners. Unlisted or private songs require authentication and access checks.
- **Local Desktop Lab:** Projects saved to your local disk remain local unless you explicitly publish, sync, or invoke a cloud feature.

### 5. Website Analytics & Embedded Media
- **No cookie-based GA4 on `signalsandsorcery.com`:** We do not load Google Analytics (`gtag.js`) or set third-party advertising/tracking cookies on the docs/marketing site.
- **YouTube embeds:** Some documentation pages link to or embed videos hosted on **YouTube** (Google). Playing an embedded video connects to YouTube under Google's privacy policy.

### 6. Operational & Crash Diagnostics
Our servers and apps may record operational logs (request status, timestamps, error codes, IP address for rate limiting/abuse prevention) and optional anonymous crash diagnostics to maintain reliability and security.

## Service Providers (Sub-Processors)

| Provider | Purpose | Data Processed |
|----------|---------|----------------|
| **Clerk** | Authentication & session management | Email, profile/OAuth identifier, session tokens |
| **Fly.io** | API gateway, database & hosting | Request metadata, authenticated API traffic, IP for rate limiting |
| **Tigris** | S3-compatible object storage | Uploaded stems/audio, Web Lab cloud assets, published `.sasplay` songs |
| **Google Cloud (Gemini / Lyria)** | MIDI & audio generation | Musical contracts, text prompts, submitted audio excerpts for cloud transitions |
| **Stability AI** | Stable Audio generation | Prompts and generation parameters (and submitted audio when applicable) |
| **Stripe** | Subscription billing | Email, subscription status, billing country |
| **YouTube** | Embedded video demos (when loaded) | Standard browser/media request data |

We do not sell your data to anyone, ever. We disclose information to law enforcement only when required by valid legal process.

## How We Protect Your Information

- All traffic between clients, our gateway, and third-party providers is encrypted with **HTTPS/TLS**.
- Payment data is processed exclusively by **Stripe** (PCI-DSS Level 1).
- Access to private/unlisted songs and user cloud projects is enforced by authenticated authorization checks and short-lived signed streaming tickets.

No system is 100% secure, but we make a good-faith effort to protect your information and will notify you promptly if we become aware of a breach affecting your data.

## Your Rights

You can at any time:
- **Cancel your subscription** from the app or by emailing us.
- **Request a copy**, **correction**, or **deletion** of your account and cloud-stored data (including published songs).

Email **stevehiehn@gmail.com** to exercise these rights. Users in the EEA, UK, and California have additional rights under GDPR, UK GDPR, and CCPA/CPRA respectively.

## Children's Privacy

Signals & Sorcery is not directed at children under 13, and we do not knowingly collect personal information from children under 13.

## International Users

Our services and providers operate primarily in the United States and globally via cloud infrastructure. By using the cloud features, you understand your data may be processed in those jurisdictions.

## Changes to This Policy

If we make material changes, we will update the "Last updated" date above and, where appropriate, notify users via the app or email.

## Contact

**Steve Hiehn**  
Email: **stevehiehn@gmail.com**  
Website: [https://signalsandsorcery.com](https://signalsandsorcery.com)
