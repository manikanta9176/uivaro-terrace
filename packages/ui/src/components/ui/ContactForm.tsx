"use client";
import { useState } from "react";
import { Icon } from "./Icon";

export function ContactForm({ label = "Send message" }: { label?: string }) {
  const [sent, setSent] = useState(false);
  return sent ? (
    <div className="uv-success" role="status">
      <Icon name="check" size={32} />
      <h3>Your demo message is ready.</h3>
      <p>
        This is a frontend preview. Nothing was sent. Connect your form service
        before publishing.
      </p>
      <button className="uv-btn" onClick={() => setSent(false)}>
        Write another message
      </button>
    </div>
  ) : (
    <form
      className="uv-form"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="uv-form-row">
        <label>
          Your name
          <input
            required
            name="name"
            autoComplete="name"
            placeholder="Alex Morgan"
          />
        </label>
        <label>
          Email address
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.com"
          />
        </label>
      </div>
      <label>
        What are you working on?
        <textarea
          required
          name="message"
          minLength={10}
          rows={5}
          placeholder="Tell us a little about your project…"
        />
      </label>
      <button className="uv-btn" type="submit">
        {label}
      </button>
      <small>Demo form. No message is transmitted.</small>
    </form>
  );
}
