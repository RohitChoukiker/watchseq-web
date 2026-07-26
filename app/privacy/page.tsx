import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How WatchSeq AI collects, uses, shares, and protects data.",
};

export default function PrivacyPage() {
  return <LegalPage eyebrow="Legal" title="Privacy Policy" updated="26 July 2026">
    <p>This Privacy Policy explains how SeqOrbit (“SeqOrbit”, “WatchSeq”, “we”, “us”) handles information when you use the WatchSeq AI website, web application, browser extension, APIs, monitoring, extraction, notification, and billing services (together, the “Service”).</p>

    <h2>1. Who is responsible for your data</h2>
    <p>SeqOrbit operates WatchSeq AI and is responsible for the personal data described here. Questions, requests, and complaints can be sent to <a href="mailto:connect@seqorbit.com">connect@seqorbit.com</a>.</p>

    <h2>2. Information we collect</h2>
    <h3>Account and authentication data</h3>
    <ul>
      <li>Your email address, password hash, email-verification state, plan, and account creation date.</li>
      <li>Hashed refresh-session and password-reset tokens, expiration times, and revocation or use state.</li>
      <li>Your browser stores a refresh token for the current MVP. Access tokens are held in memory by the web app.</li>
    </ul>
    <h3>Content you ask WatchSeq to process</h3>
    <ul>
      <li>URLs, page titles, natural-language instructions, target descriptions, selectors, conditions, and schedules for pages you explicitly choose to monitor.</li>
      <li>User-selected element text or simplified public-page text needed to resolve a target, compare changes, or perform an extraction.</li>
      <li>Monitor values, semantic embeddings, change history, AI summaries, significance decisions, alert state, and thumbs-up/down feedback.</li>
      <li>Extraction instructions and structured extraction results.</li>
    </ul>
    <p>WatchSeq is designed for public pages you explicitly submit. It does not use your authenticated browser sessions to log into private dashboards. Do not submit sensitive personal information or content you are not permitted to process.</p>
    <h3>Billing, support, and technical information</h3>
    <ul>
      <li>Plan and subscription state, Razorpay customer/subscription identifiers, and webhook event records. WatchSeq does not receive or store your full card or bank credentials.</li>
      <li>Security and operational information such as IP-derived rate-limit keys, request failures, and error diagnostics.</li>
      <li>Privacy-limited product events may be associated with a random installation identifier, rather than your email or database user ID.</li>
    </ul>

    <h2>3. How we use information</h2>
    <ul>
      <li>Authenticate accounts, restore sessions, reset passwords, and prevent abuse.</li>
      <li>Fetch the public pages you choose, resolve targets, run scheduled comparisons, generate meaningful-change summaries, and create structured extractions.</li>
      <li>Deliver browser and email notifications, apply usage limits, provide data export and deletion, and support the Service.</li>
      <li>Process subscriptions, verify billing webhooks, troubleshoot failures, secure the Service, and understand privacy-safe product usage.</li>
    </ul>

    <h2>4. Service providers and disclosures</h2>
    <p>We disclose only the information needed for providers to perform services for us:</p>
    <ul>
      <li><strong>Google Gemini:</strong> AI inference and embeddings used to resolve page targets, compare meaning, summarize changes, and structure extraction results.</li>
      <li><strong>Razorpay:</strong> subscription checkout, payment processing, and billing status.</li>
      <li><strong>Resend:</strong> password-reset, alert, and service emails.</li>
      <li><strong>Hosting, database, browser automation, monitoring, and analytics providers:</strong> infrastructure necessary to run, secure, and improve WatchSeq. Production deployments may use Sentry for error diagnostics and PostHog for privacy-limited analytics when configured.</li>
    </ul>
    <p>We may also disclose information when required by law, to protect users or the Service, or as part of a business transaction subject to appropriate safeguards. We do not sell your personal information.</p>

    <h2>5. Retention and deletion</h2>
    <p>We retain account and product data while your account is active and as needed to provide monitors, history, extraction, billing, security, and support. You can download an account export or permanently delete your account from the Account page. Account deletion first attempts to cancel an active subscription, then deletes user-owned application records and revokes sessions. Limited records may remain temporarily in backups, provider systems, fraud/security logs, or where law requires retention.</p>

    <h2>6. Security</h2>
    <p>We use measures including password hashing, short-lived access tokens, rotating refresh tokens, signed Razorpay webhooks, authenticated APIs, rate limits, and access controls. No online system is completely secure. Before WatchSeq handles significant payment volume, the web refresh token should move from browser local storage to a secure backend-set HTTP-only cookie.</p>

    <h2>7. Your choices and rights</h2>
    <p>Depending on where you live, you may have rights to access, correct, export, delete, restrict, or object to processing of personal data, or complain to a regulator. The Account page provides export and deletion controls. You can also contact us at <a href="mailto:connect@seqorbit.com">connect@seqorbit.com</a>. We may need to verify your identity.</p>

    <h2>8. International processing and children</h2>
    <p>Our providers may process information in countries other than yours, subject to their contractual and legal safeguards. WatchSeq is not directed to children under 13, or a higher minimum age where local law requires it, and we do not knowingly collect their personal information.</p>

    <h2>9. Changes</h2>
    <p>We may update this policy as WatchSeq changes. We will post the updated date here and provide additional notice when required.</p>
  </LegalPage>;
}
