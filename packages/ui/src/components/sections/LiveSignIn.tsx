"use client";
import { useState, useEffect } from "react";
import { Glyph } from "../../icons";
import { api, ApiError } from "../../client";

export function LiveSignIn({ onConnected }: { onConnected: () => Promise<void> }) {
  const [configured, setConfigured] = useState<boolean | null>(null),
    [challenge, setChallenge] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api<{ configured: boolean; authenticated: boolean }>("/session")
      .then((s) => setConfigured(s.configured !== false))
      .catch((e) => setConfigured(e instanceof ApiError && e.status === 401));
  }, []);
  return (
    <form
      className="in-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        const fields = new FormData(e.currentTarget);
        try {
          const result = await api<{
            two_factor_required?: boolean;
            challenge_id?: string;
          }>(challenge ? "/session/challenge" : "/session", {
            method: "POST",
            body: challenge
              ? { challenge_id: challenge, code: fields.get("code") }
              : {
                  email: fields.get("email"),
                  password: fields.get("password"),
                  accept_terms: fields.get("terms") === "on",
                },
          });
          if (result.two_factor_required)
            setChallenge(result.challenge_id || "");
          else await onConnected();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <p>Connect to the dflow API configured by the dashboard owner.</p>
      {configured === false && (
        <div className="in-callout">
          This preview runs in demo mode. Enable connected mode using the server
          setup in INTEGRATION.md.
        </div>
      )}
      {challenge ? (
        <label>
          Authenticator or recovery code
          <input autoFocus required name="code" autoComplete="one-time-code" />
        </label>
      ) : (
        <>
          <label>
            Email address
            <input required type="email" name="email" autoComplete="username" />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              name="password"
              autoComplete="current-password"
            />
          </label>
          <label className="in-checkbox">
            <input type="checkbox" name="terms" />I have reviewed and accept the
            service’s current terms, if required.
          </label>
        </>
      )}
      {error && (
        <p className="in-form-error" role="alert">
          {error}
        </p>
      )}
      <button className="in-primary" disabled={busy || configured === false}>
        {busy
          ? "Connecting…"
          : challenge
            ? "Verify and connect"
            : "Connect workspace"}
        <Glyph name="arrow" size={16} />
      </button>
      <small>
        Your session uses a server-managed HttpOnly cookie. This form never
        saves your password.
      </small>
    </form>
  );
}
