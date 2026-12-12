"use client";
import { Choice } from "./components/ui/Choice";
import { useState, useEffect, type FormEvent } from "react";
import { useSaved } from "./shared";
import { pages, pageInfo } from "./routes";
import type {
  AccountAdapter,
  Profile,
  Session,
  AuthResult,
} from "./account-adapter";
import { site } from "./site.config";
import "./production.css";
const demoProfile: Profile = {
  name: "Alex Morgan",
  email: "alex@demo.example",
  two_factor_enabled: false,
  email_verified: true,
  preferences: { theme: "system" },
};
const demoSessions: Session[] = [
  {
    id: "current",
    client: "This browser",
    current: true,
    last_seen_at: "2026-12-11T05:00:00Z",
    user_agent: "Current demo session",
  },
  {
    id: "other",
    client: "Laptop",
    current: false,
    last_seen_at: "2026-12-10T16:20:00Z",
    user_agent: "Illustrative second session",
  },
];
const accountLabels = [
  "Profile",
  "Security",
  "Sessions",
  "Notifications",
  "Billing",
  "Your data",
];
const policyContent: Record<string, Array<[string, string]>> = {
  "/legal/privacy": [
    [
      "Who this notice covers",
      `This is the public ${site.name} template demonstration, published by Uivaro. Its account records, operational history and customer examples are fictional. The contact link below reaches the template maintainers.`,
    ],
    [
      "Information you enter",
      "Public demo forms run in your browser. Profile preferences and demonstration settings may be saved in local browser storage. Passwords, authenticator codes and recovery tokens are never saved by demo mode. Use fictional information when exploring.",
    ],
    [
      "Hosting and service logs",
      "The hosting and DNS providers process network information needed to deliver this website, such as IP address, requested URL, browser information and request timestamps. Their retention and processing are governed by their own policies. This template does not include advertising or analytics trackers.",
    ],
    [
      "Connected installations",
      "A separately configured installation can send credentials and account actions to its operator’s account API. Infrastructure templates use a server-side bridge with encrypted HttpOnly session cookies. An operator must publish a notice describing its own backend, processors, purposes, retention and applicable rights before collecting customer information.",
    ],
    [
      "Storage and deletion",
      "Demo preferences remain in this browser until you clear them or use Your data → Reset demo data. Clearing browser storage also removes them. This action cannot delete hosting-provider access logs or information held by a separate connected backend.",
    ],
    [
      "Your choices and contact",
      "You can explore without creating a real account, decline optional demo preferences, export the profile visible to you and reset this template’s local data. Contact the maintainer using the support link for questions about this public demonstration.",
    ],
  ],
  "/legal/terms": [
    [
      "Using the demonstration",
      "You may explore this public demonstration for evaluation and learning. Demo sign-up, orders, invoices and deployments do not create a paid service agreement, charge a card, send an email or provision infrastructure.",
    ],
    [
      "Using the source",
      "Public template source is provided under its included MIT license. Keep the required copyright and license notices when redistributing it. Image assets may have separate terms described in ASSETS.md. The license does not grant rights to third-party trademarks.",
    ],
    [
      "Your responsibilities",
      "Use fictional data in the shared demonstration. Do not attempt unauthorized access, overload the service, distribute malicious content or represent fictional demo records as real transactions. Follow the acceptable-use notice.",
    ],
    [
      "Availability and changes",
      "The demonstration may change, pause or be removed without a service-level commitment. Save your downloaded source separately. No paid subscription or production hosting entitlement is created by using this demo.",
    ],
    [
      "Warranty and liability",
      "The source is supplied on the terms of its included license, including its warranty disclaimer and limitation of liability. These demo terms do not replace the license or override rights that cannot be excluded under applicable law.",
    ],
    [
      "Your own deployment",
      "A production operator must publish its own service terms and policies, configure account and payment providers, and communicate any pricing, cancellation and refund terms before accepting customers. This document describes the public template demonstration only.",
    ],
  ],
  "/legal/cookies": [
    [
      "Essential storage",
      "The public demo uses browser storage to remember demonstration preferences, profile edits and certain template interactions such as a shopping bag. These values stay in this browser and are not authentication credentials.",
    ],
    [
      "Session cookies",
      "A connected infrastructure installation can use an encrypted, HttpOnly, SameSite=Lax, host-only session cookie. It is marked Secure over HTTPS. The public demo server refuses connected account requests and does not issue that session cookie.",
    ],
    [
      "Optional preferences",
      "No advertising or analytics cookies are included. The preference control below stores only your choice about optional demo preferences; it does not enable a tracker.",
    ],
    [
      "Managing storage",
      "You can reset this template’s local preferences on the Your data page or clear this website’s storage in your browser. Browser privacy settings may prevent persistence; the interface remains usable during the current visit.",
    ],
    [
      "Other infrastructure",
      "Hosting and DNS providers may use their own operational mechanisms for request delivery and abuse prevention. Consult the provider’s policy for infrastructure-level processing.",
    ],
  ],
  "/legal/acceptable-use": [
    [
      "Explore respectfully",
      "Use the demo to evaluate layouts, interactions and code. Keep entered data fictional and avoid sending personal information, confidential records or real credentials.",
    ],
    [
      "Respect access boundaries",
      "Do not probe other users’ accounts, bypass authentication, extract secrets, or connect the public demo to a backend you do not own or have authorization to use.",
    ],
    [
      "Protect availability",
      "Do not flood forms or endpoints, run disruptive load tests, scrape at abusive rates, or use the service to distribute malware, spam or unlawful material.",
    ],
    [
      "Report problems",
      "Report suspected vulnerabilities privately using the repository’s Security reporting instructions. Include a minimal reproduction with fictional data. Avoid publishing exploitable details before the maintainer can investigate.",
    ],
    [
      "Source use",
      "You may adapt the source under its license. Your own deployment must have an acceptable-use policy appropriate to its actual services and customers.",
    ],
  ],
};
function FormField({
  label,
  name,
  type = "text",
  autoComplete,
  required = true,
  minLength,
  maxLength,
  defaultValue,
  readOnly = false,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  defaultValue?: string;
  readOnly?: boolean;
}) {
  return (
    <label className="pd-field">
      {label}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        defaultValue={defaultValue}
        readOnly={readOnly}
      />
    </label>
  );
}
function values(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return Object.fromEntries(
    new FormData(event.currentTarget).entries(),
  ) as Record<string, string>;
}
export function UtilityLinks({ base = "" }: { base?: string }) {
  return (
    <nav className="pd-utility" aria-label="Account and information">
      <span>{site.name} by Uivaro</span>
      {[
        ["/auth/sign-in", "Sign in"],
        ["/account/profile", "Account"],
        ["/account/security", "Security"],
        ["/components","Components"],
        ["/help", "Help"],
        ["/legal/privacy", "Privacy"],
        ["/legal/terms", "Terms"],
      ].map(([path, label]) => (
        <a key={path} href={base + path}>
          {label}
        </a>
      ))}
    </nav>
  );
}
export default function ProductionPages({
  path,
  base = "",
  adapter,
}: {
  path: string;
  base?: string;
  adapter: AccountAdapter;
}) {
  const info = pageInfo(path) || pageInfo("/404")!;
  const demo = adapter.mode === "demo";
  const [profile, setProfile] = useSaved<Profile>(
    `uv-${site.id}-account-v1`,
    demoProfile,
  );
  const [preferences, setPreferences] = useSaved(
    `uv-${site.id}-notifications-v1`,
    { product: false, security: true, digest: false },
  );
  const [consent, setConsent] = useSaved(`uv-${site.id}-consent-v1`, false);
  const [remoteProfile, setRemoteProfile] = useState<Profile | null>(null);
  const person = demo ? profile : remoteProfile;
  const [sessions, setSessions] = useState<Session[]>(demo ? demoSessions : []);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!demo && info.group === "account");
  const [challenge, setChallenge] = useState("");
  const [setup, setSetup] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [confirm, setConfirm] = useState("");
  const [query, setQuery] = useState("");
  const [offline, setOffline] = useState(false);
  const url = (to: string) => base + to;
  const move = (to: string) => {
    location.href = url(to);
  };
  useEffect(() => {
    const check = () => setOffline(!navigator.onLine);
    check();
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, []);
  useEffect(() => {
    if (demo || info.group !== "account") return;
    let active = true;
    setLoading(true);
    Promise.all([
      adapter.call<Profile>("profile"),
      path === "/account/sessions"
        ? adapter.call<{ items: Session[] }>("sessions")
        : Promise.resolve({ items: [] }),
    ])
      .then(([p, s]) => {
        if (active) {
          setRemoteProfile(p);
          setSessions(s.items);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adapter, demo, path, info.group]);
  useEffect(() => {
    if (path === "/auth/two-factor")
      setChallenge(sessionStorage.getItem(`uv-${site.id}-challenge`) || "");
    return () => {};
  }, [path]);
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "The action could not be completed. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function auth(event: FormEvent<HTMLFormElement>) {
    const data = values(event);
    await run(async () => {
      if (
        data.password &&
        data.confirm_password &&
        data.password !== data.confirm_password
      )
        throw new Error("The passwords do not match.");
      if (path === "/auth/sign-in" || path === "/auth/sign-up") {
        if (path.endsWith("sign-up") && data.accept_terms !== "on")
          throw new Error("Accept the terms to continue.");
        if (demo) {
          if (path.endsWith("sign-up"))
            setProfile({ ...profile, name: data.name, email: data.email });
          setNotice("Demo sign-in complete. No real account was created.");
          move("/account/profile");
          return;
        }
        const result = await adapter.call<AuthResult>(
          path.endsWith("sign-in") ? "signIn" : "signUp",
          {
            email: data.email,
            password: data.password,
            accept_terms: data.accept_terms === "on",
            ...(data.invite_code ? { invite_code: data.invite_code } : {}),
          },
        );
        if (result.two_factor_required && result.challenge_id) {
          sessionStorage.setItem(
            `uv-${site.id}-challenge`,
            result.challenge_id,
          );
          move("/auth/two-factor");
        } else if (result.authenticated) move("/account/profile");
        else {
          setNotice(
            "Check your email for a verification message, then sign in. No verification token is stored here.",
          );
        }
      } else if (path === "/auth/forgot-password") {
        if (!demo) await adapter.call("forgot", { email: data.email });
        setNotice(
          demo
            ? "Demo request completed. No email was sent."
            : "If this address can receive a reset, the service will send instructions.",
        );
      } else if (path === "/auth/reset-password") {
        if (!demo)
          await adapter.call("reset", {
            token: data.token,
            password: data.password,
          });
        setNotice(
          demo
            ? "Demo password reset completed. No password was saved."
            : "Your password has been reset. You can now sign in.",
        );
      } else if (path === "/auth/verify-email") {
        if (!demo) await adapter.call("verify", { token: data.token });
        setNotice(
          demo
            ? "Demo email verified. No real address was changed."
            : "Email verified. You can now sign in.",
        );
      } else if (path === "/auth/two-factor") {
        if (!demo) {
          if (!challenge)
            throw new Error(
              "This sign-in has expired. Start again from Sign in.",
            );
          await adapter.call("challenge", {
            challenge_id: challenge,
            code: data.code,
          });
          sessionStorage.removeItem(`uv-${site.id}-challenge`);
        }
        move("/account/profile");
      }
    });
  }
  const feedback = (
    <>
      {loading && <p role="status">Loading your account…</p>}
      {error && (
        <div className="pd-message error" role="alert">
          {error}
          {!demo && info.group === "account" && (
            <>
              {" "}
              <a href={url("/auth/sign-in")}>Sign in again</a>
            </>
          )}
        </div>
      )}
      {notice && (
        <div className="pd-message" role="status">
          {notice}
        </div>
      )}
    </>
  );
  const publicBody = () => {
    if (policyContent[path])
      return (
        <div className="pd-policies">
          <nav className="pd-policy-nav" aria-label="Policies">
            {pages
              .filter((p) => p.group === "legal")
              .map((p) => (
                <a
                  href={url(p.path)}
                  key={p.path}
                  aria-current={path === p.path ? "page" : undefined}
                >
                  {p.title}
                </a>
              ))}
          </nav>
          <article className="pd-article">
            <p className="pd-small">
              Public demo notice · Updated 11 December 2026
            </p>
            {policyContent[path].map(([title, text]) => (
              <section key={title}>
                <h2>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
            {path === "/legal/cookies" && (
              <section>
                <h2>Your preference</h2>
                <label className="pd-check">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  Remember optional demo preferences
                </label>
                <p className="pd-small" role="status">
                  {consent
                    ? "Optional demo preferences enabled."
                    : "Only essential demo state is enabled."}{" "}
                  No tracking scripts are loaded.
                </p>
              </section>
            )}
            <a href={site.supportUrl}>Contact the maintainer</a>
          </article>
        </div>
      );
    if (path === "/security")
      return (
        <div className="pd-grid">
          {[
            [
              "Account protection",
              "Connected infrastructure deployments keep access and refresh tokens in encrypted HttpOnly cookies. Origin checks protect mutations. Public demos reject backend access.",
            ],
            [
              "Data boundaries",
              "Demo credentials are not stored. Connected role checks and server authorization remain authoritative. Variable secrets are masked and never revealed by this interface.",
            ],
            [
              "Responsible disclosure",
              "Report a security issue privately through the repository’s security reporting channel. Share a minimal reproduction using fictional information.",
            ],
            [
              "Operational ownership",
              "The deployed operator owns backend patching, identity configuration, audit retention, backups and incident response. The template makes no certification or compliance claims.",
            ],
          ].map(([title, text]) => (
            <section className="pd-panel" key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
              {title === "Responsible disclosure" && (
                <a href={site.repository + "/security"}>Security reporting</a>
              )}
            </section>
          ))}
        </div>
      );
    if (path === "/help") {
      const faqs = [
        [
          "Is this a real account or workspace?",
          "Public previews are demos. Sign-up, billing and deployment interactions use fictional data. Nothing is charged, emailed or provisioned.",
        ],
        [
          "How do I use a template?",
          "Download the Next.js or React + Vite starter from Uivaro or the repository release. Install dependencies, configure your site identity and run the application.",
        ],
        [
          "Where are my settings saved?",
          "Demo preferences stay in this browser. Use Account → Your data to export the visible profile or reset local demo settings.",
        ],
        [
          "Can I use a keyboard?",
          "Every form uses labels and visible focus. Tab moves through controls. Dashboard command search uses Command or Control + K. Escape closes dialogs.",
        ],
        [
          "How do I connect a backend?",
          "The infrastructure edition includes the dflow API bridge. Configure server variables and explicitly enable connected mode in your own installation. Other editions accept an AccountAdapter.",
        ],
        [
          "How do I report an issue?",
          "Open a repository issue with the template, browser, steps and fictional example data. Use private security reporting for vulnerabilities.",
        ],
      ];
      return (
        <>
          <input
            className="pd-search"
            aria-label="Search help"
            placeholder="Search questions…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="pd-faq">
            {faqs
              .filter((f) =>
                f.join(" ").toLowerCase().includes(query.toLowerCase()),
              )
              .map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
          </div>
          {!faqs.some((f) =>
            f.join(" ").toLowerCase().includes(query.toLowerCase()),
          ) && (
            <p>
              No matching questions. Try another word or contact the maintainer.
            </p>
          )}
          <div className="pd-actions">
            <a className="pd-btn" href={site.supportUrl}>
              Get help
            </a>
            <a href={url("/docs")}>Read the setup guide</a>
          </div>
        </>
      );
    }
    if (path === "/docs")
      return (
        <article className="pd-article">
          <section>
            <h2>A complete starting point</h2>
            <p>
              Run the included demo, change your site identity, then connect the
              services your product needs.
            </p>
            <pre className="pd-code">
              npm install{"\n"}npm run dev{"\n"}npm run build
            </pre>
          </section>
          <section>
            <h2>Configure your identity</h2>
            <p>
              Use site.config.json for the name, canonical URL, support link,
              legal operator and demo mode. Static metadata, social previews and
              discovery files are generated from this configuration during the
              build.
            </p>
          </section>
          <section>
            <h2>Connect accounts deliberately</h2>
            <p>
              Public previews stay in demo mode. Downloaded applications can
              supply an AccountAdapter for real accounts. Infrastructure
              editions include a dflow adapter and server bridge. Unsupported
              provider capabilities remain disabled rather than reporting a
              false success.
            </p>
          </section>
          <section>
            <h2>For coding agents</h2>
            <p>
              Start with AGENTS.md and template.manifest.json. Public discovery
              documents include llms.txt, sitemap.xml and the route catalog.
              Never put secrets in browser variables, disable authorization, or
              treat demo data as real user records.
            </p>
          </section>
          <a className="pd-btn" href={site.repository}>
            Open the source repository
          </a>
        </article>
      );
    if (path === "/status")
      return (
        <>
          <section className="pd-panel">
            <h2>This demonstration is available</h2>
            <p>
              This page loaded successfully. It is not a live monitor of a
              deployment backend, payment service or mail provider.
            </p>
            <div className="pd-row">
              <div>
                <h3>Template interface</h3>
                <p>Served by the hosting platform.</p>
              </div>
              <span className="pd-tag">Page reachable</span>
            </div>
            <div className="pd-row">
              <div>
                <h3>Account and infrastructure services</h3>
                <p>
                  {demo
                    ? "Public demo mode; no backend connection."
                    : "Check your configured provider for operational status."}
                </p>
              </div>
              <span className="pd-tag">
                {demo ? "Demo" : "Provider managed"}
              </span>
            </div>
          </section>
          <a
            href="https://www.vercel-status.com/"
            rel="noreferrer"
            target="_blank"
          >
            Vercel service status
          </a>
        </>
      );
    return (
      <div className="pd-panel">
        <h2>We couldn’t find that page.</h2>
        <p>
          The link may be old, or the page may have moved. Your saved demo
          preferences are still here.
        </p>
        <div className="pd-actions">
          <a className="pd-btn" href={url("/")}>
            Back to the template
          </a>
          <a href={url("/help")}>Get help</a>
        </div>
      </div>
    );
  };
  return (
    <div className="pd-root" data-template={site.id}>
      <a className="pd-skip" href="#pd-main">
        Skip to content
      </a>
      {offline && (
        <div className="pd-offline" role="status">
          You’re offline. Connected actions will be available when your
          connection returns.
        </div>
      )}
      <header className="pd-header">
        <a className="pd-brand" href={url("/")}>
          <span>{site.name[0]}</span>
          {site.name}
        </a>
        <nav aria-label="Site navigation">
          <a href={url("/help")}>Help</a>
          <a href={url("/security")}>Security</a>
          <a href={url("/account/profile")}>Account</a>
        </nav>
      </header>
      {demo && (
        <div className="pd-demo">
          Demo mode. Explore with fictional details; no real account, email,
          payment or deployment is created.
        </div>
      )}
      <main id="pd-main" className="pd-main">
        {info.group === "auth" ? (
          <div className="pd-auth">
            <div className="pd-auth-story">
              <h1>{info.title}</h1>
              <p>{info.description} Your next step starts here.</p>
              <div className="pd-emblem" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <p className="pd-small">{site.tagline}</p>
            </div>
            <section className="pd-panel">
              <h2>
                {path.endsWith("sign-up") ? "Create an account" : info.title}
              </h2>
              <form onSubmit={auth} aria-busy={busy}>
                {path.endsWith("sign-up") && (
                  <FormField
                    label="Full name"
                    name="name"
                    autoComplete="name"
                    maxLength={100}
                  />
                )}
                {[
                  "/auth/sign-in",
                  "/auth/sign-up",
                  "/auth/forgot-password",
                ].includes(path) && (
                  <FormField
                    label="Email address"
                    name="email"
                    type="email"
                    autoComplete="email"
                  />
                )}
                {[
                  "/auth/sign-in",
                  "/auth/sign-up",
                  "/auth/reset-password",
                ].includes(path) && (
                  <>
                    <FormField
                      label={
                        path.endsWith("reset-password")
                          ? "New password"
                          : "Password"
                      }
                      name="password"
                      type="password"
                      autoComplete={
                        path.endsWith("sign-in")
                          ? "current-password"
                          : "new-password"
                      }
                      minLength={path.endsWith("sign-in") ? 1 : 12}
                      maxLength={128}
                    />
                    {!path.endsWith("sign-in") && (
                      <p className="pd-small">
                        Use 12–128 characters. Demo mode never stores this
                        value.
                      </p>
                    )}
                  </>
                )}
                {path.endsWith("reset-password") && (
                  <>
                    <FormField
                      label="Confirm new password"
                      name="confirm_password"
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={128}
                    />
                    <FormField
                      label="Reset token from your email"
                      name="token"
                      autoComplete="off"
                    />
                  </>
                )}
                {path.endsWith("verify-email") && (
                  <FormField
                    label="Verification token from your email"
                    name="token"
                    autoComplete="off"
                  />
                )}
                {path.endsWith("two-factor") && (
                  <FormField
                    label="Authenticator or recovery code"
                    name="code"
                    autoComplete="one-time-code"
                  />
                )}
                {path.endsWith("sign-up") && (
                  <>
                    <FormField
                      label="Invitation code (if required)"
                      name="invite_code"
                      required={false}
                      autoComplete="off"
                    />
                    <label className="pd-check">
                      <input name="accept_terms" type="checkbox" required />
                      <span>
                        I accept the <a href={url("/legal/terms")}>terms</a> and
                        have read the{" "}
                        <a href={url("/legal/privacy")}>privacy notice</a>.
                      </span>
                    </label>
                  </>
                )}
                {feedback}
                <button className="pd-btn pd-wide" disabled={busy}>
                  {busy
                    ? "Working…"
                    : path.endsWith("sign-in")
                      ? "Sign in"
                      : path.endsWith("sign-up")
                        ? "Create account"
                        : path.endsWith("forgot-password")
                          ? "Request reset link"
                          : path.endsWith("reset-password")
                            ? "Reset password"
                            : path.endsWith("verify-email")
                              ? "Verify email"
                              : "Verify and continue"}
                </button>
              </form>
              <div className="pd-actions">
                {path === "/auth/sign-in" ? (
                  <>
                    <a href={url("/auth/forgot-password")}>Forgot password?</a>
                    <a href={url("/auth/sign-up")}>Create account</a>
                  </>
                ) : (
                  <a href={url("/auth/sign-in")}>Back to sign in</a>
                )}
                <a href={url("/")}>Explore the demo</a>
              </div>
              {path === "/auth/verify-email" && (
                <form
                  onSubmit={(e) => {
                    const v = values(e);
                    run(async () => {
                      if (!demo)
                        await adapter.call("resend", { email: v.email });
                      setNotice(
                        demo
                          ? "Demo resend completed. No email was sent."
                          : "If eligible, a new verification message will be sent.",
                      );
                    });
                  }}
                >
                  <hr />
                  <FormField
                    label="Email for a new verification link"
                    name="email"
                    type="email"
                    autoComplete="email"
                  />
                  <button className="pd-btn secondary" disabled={busy}>
                    Resend verification
                  </button>
                </form>
              )}
            </section>
          </div>
        ) : info.group === "account" ? (
          <div className="pd-account">
            <nav className="pd-account-nav" aria-label="Account sections">
              {pages
                .filter((p) => p.group === "account")
                .map((p, i) => (
                  <a
                    href={url(p.path)}
                    key={p.path}
                    aria-current={path === p.path ? "page" : undefined}
                  >
                    {accountLabels[i]}
                  </a>
                ))}
              <a href={url("/")}>Back to template</a>
            </nav>
            <div>
              <h1>{info.title}</h1>
              <p className="pd-lead">{info.description}</p>
              {feedback}
              {(demo || person) && (
                <>
                  {path === "/account/profile" && (
                    <section className="pd-panel">
                      <form
                        key={person?.email}
                        onSubmit={(e) => {
                          const v = values(e);
                          run(async () => {
                            if (demo)
                              setProfile({
                                ...profile,
                                name: v.name,
                                email: v.email,
                                preferences: { theme: v.theme },
                              });
                            else
                              setRemoteProfile(
                                await adapter.call<Profile>("saveProfile", {
                                  name: v.name,
                                  preferences: { theme: v.theme },
                                }),
                              );
                            setNotice(
                              demo
                                ? "Demo profile saved in this browser."
                                : "Profile saved.",
                            );
                          });
                        }}
                      >
                        <FormField
                          label="Full name"
                          name="name"
                          defaultValue={person?.name}
                          autoComplete="name"
                          maxLength={100}
                        />
                        <FormField
                          label="Email address"
                          name="email"
                          type="email"
                          defaultValue={person?.email}
                          autoComplete="email"
                          readOnly={!demo}
                        />
                        {!demo && (
                          <p className="pd-small">
                            Email changes are managed by your account provider.
                          </p>
                        )}
                        <label className="pd-field">
                          Preferred appearance
                          <Choice
                            name="theme"
                            defaultValue={
                              person?.preferences?.theme || "system"
                            }
                          >
                            <option value="system">System</option>
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                          </Choice>
                          <small>
                            Saved as an account preference; each template
                            retains its designed palette.
                          </small>
                        </label>
                        <button
                          className="pd-btn"
                          disabled={busy || !adapter.capabilities.profile}
                        >
                          Save profile
                        </button>
                      </form>
                    </section>
                  )}
                  {path === "/account/security" && (
                    <>
                      <section className="pd-panel">
                        <div className="pd-row">
                          <div>
                            <h2>Password</h2>
                            <p>Use a unique password and a password manager.</p>
                          </div>
                          <a
                            className="pd-btn secondary"
                            href={url("/auth/forgot-password")}
                          >
                            Reset password
                          </a>
                        </div>
                        <div className="pd-row">
                          <div>
                            <h2>Two-factor authentication</h2>
                            <p>
                              {person?.two_factor_enabled
                                ? "An additional code protects sign-in."
                                : "Add an authenticator as a second sign-in step."}
                            </p>
                          </div>
                          <span className="pd-tag">
                            {person?.two_factor_enabled
                              ? "Enabled"
                              : "Not enabled"}
                          </span>
                        </div>
                        {!person?.two_factor_enabled && !setup && (
                          <button
                            className="pd-btn"
                            disabled={busy || !adapter.capabilities.mfa}
                            onClick={() =>
                              run(async () => {
                                if (demo)
                                  setSetup(
                                    "Demo setup — use any six-digit code. No real authenticator secret is generated.",
                                  );
                                else {
                                  const r = await adapter.call<{
                                    secret_uri: string;
                                  }>("mfaSetup");
                                  setSetup(r.secret_uri);
                                }
                              })
                            }
                          >
                            Set up authenticator
                          </button>
                        )}
                        {setup && (
                          <>
                            <p className="pd-small">
                              {demo
                                ? "Try the confirmation step."
                                : "Add this secret URI to your authenticator. Keep it private."}
                            </p>
                            <pre className="pd-code">{setup}</pre>
                            <form
                              onSubmit={(e) => {
                                const v = values(e);
                                run(async () => {
                                  if (!/^\d{6}$/.test(v.code))
                                    throw new Error(
                                      "Enter a six-digit authenticator code.",
                                    );
                                  if (demo) {
                                    setProfile({
                                      ...profile,
                                      two_factor_enabled: true,
                                    });
                                    setCodes([
                                      "DEMO-RECOVERY-001",
                                      "DEMO-RECOVERY-002",
                                    ]);
                                  } else {
                                    const r = await adapter.call<{
                                      recovery_codes: string[];
                                    }>("mfaVerify", { code: v.code });
                                    setCodes(r.recovery_codes);
                                    setRemoteProfile(
                                      await adapter.call<Profile>("profile"),
                                    );
                                  }
                                  setSetup("");
                                  setNotice(
                                    demo
                                      ? "Demo two-factor authentication enabled."
                                      : "Two-factor authentication enabled. Save your recovery codes before leaving.",
                                  );
                                });
                              }}
                            >
                              <FormField
                                label="Six-digit authenticator code"
                                name="code"
                                autoComplete="one-time-code"
                                minLength={6}
                                maxLength={6}
                              />
                              <button className="pd-btn" disabled={busy}>
                                Confirm authenticator
                              </button>
                            </form>
                          </>
                        )}
                        {codes.length > 0 && (
                          <div className="pd-message">
                            <h3>Recovery codes</h3>
                            <p>
                              Shown only during this visit. Store real recovery
                              codes somewhere private.
                            </p>
                            <pre className="pd-code">{codes.join("\n")}</pre>
                            <button
                              className="pd-btn secondary"
                              onClick={() => setCodes([])}
                            >
                              I saved these codes
                            </button>
                          </div>
                        )}
                        {person?.two_factor_enabled && (
                          <form
                            onSubmit={(e) => {
                              const v = values(e);
                              run(async () => {
                                if (demo)
                                  setProfile({
                                    ...profile,
                                    two_factor_enabled: false,
                                  });
                                else {
                                  await adapter.call("mfaDisable", {
                                    code: v.code,
                                  });
                                  setRemoteProfile(
                                    await adapter.call<Profile>("profile"),
                                  );
                                }
                                setCodes([]);
                                setNotice(
                                  demo
                                    ? "Demo two-factor authentication disabled."
                                    : "Two-factor authentication disabled.",
                                );
                              });
                            }}
                          >
                            <FormField
                              label="Current authenticator or recovery code"
                              name="code"
                              autoComplete="one-time-code"
                            />
                            <button
                              className="pd-btn secondary"
                              disabled={busy}
                            >
                              Disable two-factor
                            </button>
                          </form>
                        )}
                      </section>
                      <section className="pd-panel">
                        <h2>Signed-in devices</h2>
                        <p>
                          Review active sign-ins and revoke sessions you no
                          longer recognize.
                        </p>
                        <a href={url("/account/sessions")}>Manage sessions</a>
                      </section>
                    </>
                  )}
                  {path === "/account/sessions" && (
                    <section className="pd-panel">
                      <h2>Active sessions</h2>
                      {sessions.map((s) => (
                        <div className="pd-row" key={s.id}>
                          <div>
                            <h3>
                              {s.client}{" "}
                              {s.current && (
                                <span className="pd-tag">Current</span>
                              )}
                            </h3>
                            <p>
                              {s.user_agent || "Device details unavailable"}
                            </p>
                            <p>
                              Last seen:{" "}
                              {s.last_seen_at?.slice(0, 16).replace("T", " ")}{" "}
                              UTC
                            </p>
                          </div>
                          {!s.current && (
                            <button
                              className="pd-btn secondary"
                              disabled={busy}
                              onClick={() => {
                                setConfirm(s.id);
                              }}
                            >
                              Revoke session
                            </button>
                          )}
                        </div>
                      ))}
                      {!sessions.length && (
                        <p>No sessions were returned by the account service.</p>
                      )}
                      {confirm && (
                        <div className="pd-message">
                          <p>
                            Sign this device out? It will need to authenticate
                            again.
                          </p>
                          <div className="pd-actions">
                            <button
                              className="pd-btn danger"
                              disabled={busy}
                              onClick={() =>
                                run(async () => {
                                  if (!demo)
                                    await adapter.call("revokeSession", {
                                      id: confirm,
                                    });
                                  setSessions((s) =>
                                    s.filter((x) => x.id !== confirm),
                                  );
                                  setConfirm("");
                                  setNotice(
                                    demo
                                      ? "Demo session revoked."
                                      : "Session revoked.",
                                  );
                                })
                              }
                            >
                              Confirm revocation
                            </button>
                            <button
                              className="pd-btn secondary"
                              onClick={() => setConfirm("")}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                      <div className="pd-actions">
                        <button
                          className="pd-btn secondary"
                          disabled={busy}
                          onClick={() =>
                            run(async () => {
                              if (!demo) await adapter.call("signOut");
                              move("/auth/sign-in");
                            })
                          }
                        >
                          Sign out this browser
                        </button>
                      </div>
                    </section>
                  )}
                  {path === "/account/notifications" && (
                    <section className="pd-panel">
                      <h2>Choose your updates</h2>
                      <p>
                        {demo
                          ? "These preferences demonstrate the settings experience. No messages are sent."
                          : "Notifications require a provider capability. Your security emails remain managed by the provider."}
                      </p>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          run(async () => {
                            if (!demo)
                              await adapter.call(
                                "saveNotifications",
                                preferences,
                              );
                            setNotice(
                              demo
                                ? "Demo notification preferences saved."
                                : "Notification preferences saved.",
                            );
                          });
                        }}
                      >
                        {(["security", "product", "digest"] as const).map(
                          (k) => (
                            <label className="pd-check" key={k}>
                              <input
                                type="checkbox"
                                checked={preferences[k]}
                                disabled={
                                  k === "security" ||
                                  !adapter.capabilities.notifications
                                }
                                onChange={(e) =>
                                  setPreferences({
                                    ...preferences,
                                    [k]: e.target.checked,
                                  })
                                }
                              />
                              <span>
                                {k === "security"
                                  ? "Essential security notices"
                                  : k === "product"
                                    ? "Product announcements"
                                    : "Weekly activity digest"}
                              </span>
                            </label>
                          ),
                        )}
                        <button
                          className="pd-btn"
                          disabled={busy || !adapter.capabilities.notifications}
                        >
                          Save preferences
                        </button>
                      </form>
                    </section>
                  )}
                  {path === "/account/billing" && (
                    <>
                      <section className="pd-panel">
                        <div className="pd-row">
                          <div>
                            <h2>{demo ? "Demo plan" : "Billing provider"}</h2>
                            <p>
                              {demo
                                ? "Explore every template feature. No card is required."
                                : "Connect your billing provider to view real plans and invoices."}
                            </p>
                          </div>
                          <strong>
                            {demo ? "$0 / demo" : "Not connected"}
                          </strong>
                        </div>
                        <p>No payment details are collected on this page.</p>
                        <button
                          className="pd-btn secondary"
                          disabled={!adapter.capabilities.billing || busy}
                          onClick={() =>
                            run(async () => {
                              if (demo)
                                setNotice(
                                  "This is a free demo. No subscription or charge was created.",
                                );
                              else {
                                const r = await adapter.call<{ url: string }>(
                                  "billingPortal",
                                );
                                const dest = new URL(r.url);
                                if (dest.protocol !== "https:")
                                  throw new Error(
                                    "The billing provider returned an invalid portal address.",
                                  );
                                location.href = dest.href;
                              }
                            })
                          }
                        >
                          Manage plan
                        </button>
                      </section>
                      <section className="pd-panel">
                        <h2>Invoices</h2>
                        <p>
                          {demo
                            ? "There are no real invoices in the demonstration."
                            : "Invoices appear after a billing provider is connected."}
                        </p>
                      </section>
                    </>
                  )}
                  {path === "/account/data" && (
                    <>
                      <section className="pd-panel">
                        <h2>Export your profile</h2>
                        <p>
                          Download the profile and local preferences visible in
                          this interface. This is not an export of an entire
                          connected workspace.
                        </p>
                        <button
                          className="pd-btn secondary"
                          onClick={() => {
                            const blob = new Blob(
                              [
                                JSON.stringify(
                                  {
                                    profile: person,
                                    ...(demo ? { preferences } : {}),
                                  },
                                  null,
                                  2,
                                ),
                              ],
                              { type: "application/json" },
                            );
                            const href = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = href;
                            a.download = `${site.id}-profile.json`;
                            a.click();
                            setTimeout(() => URL.revokeObjectURL(href), 1000);
                            setNotice("Profile export prepared.");
                          }}
                        >
                          Download profile JSON
                        </button>
                      </section>
                      <section className="pd-panel">
                        <h2>
                          {demo ? "Reset demo data" : "Delete your account"}
                        </h2>
                        <p>
                          {demo
                            ? "Remove this template’s saved profile, preferences and demo interactions from this browser. Other websites and templates are unaffected."
                            : "Account deletion must be implemented by your account provider, including reauthentication and its retention policy."}
                        </p>
                        <form
                          onSubmit={(e) => {
                            const v = values(e);
                            run(async () => {
                              if (v.confirmation !== site.name)
                                throw new Error(
                                  `Type ${site.name} exactly to confirm.`,
                                );
                              if (!demo) {
                                await adapter.call("deleteAccount", {
                                  confirmation: v.confirmation,
                                });
                                move("/auth/sign-in");
                                return;
                              }
                              for (const key of Object.keys(localStorage))
                                if (
                                  key.startsWith(`uv-${site.id}-`) ||
                                  key.startsWith(`uivaro-${site.id}-`)
                                )
                                  localStorage.removeItem(key);
                              setProfile(demoProfile);
                              setPreferences({
                                product: false,
                                security: true,
                                digest: false,
                              });
                              setConsent(false);
                              setNotice(
                                "This template’s demo preferences were reset.",
                              );
                            });
                          }}
                        >
                          <FormField
                            label={`Type ${site.name} to confirm`}
                            name="confirmation"
                            autoComplete="off"
                          />
                          <button
                            className="pd-btn danger"
                            disabled={
                              busy || !adapter.capabilities.deleteAccount
                            }
                          >
                            {demo ? "Reset demo data" : "Delete account"}
                          </button>
                        </form>
                        {!adapter.capabilities.deleteAccount && (
                          <p className="pd-small">
                            This provider does not expose account deletion
                            through the template. Contact your account operator.
                          </p>
                        )}
                      </section>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            <h1>{info.title}</h1>
            <p className="pd-lead">{info.description}</p>
            {feedback}
            {publicBody()}
          </>
        )}
      </main>
      <footer className="pd-footer">
        <strong>{site.name} by Uivaro</strong>
        {[
          ["/legal/privacy", "Privacy"],
          ["/legal/terms", "Terms"],
          ["/legal/cookies", "Cookies"],
          ["/legal/acceptable-use", "Acceptable use"],
          ["/security", "Security"],
          ["/status", "Status"],
          ["/docs", "Documentation"],
        ].map(([p, t]) => (
          <a key={p} href={url(p)}>
            {t}
          </a>
        ))}
      </footer>
    </div>
  );
}
