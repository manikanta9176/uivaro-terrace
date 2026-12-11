"use client";
import { routeHref } from "../../shared";
import { site } from "../../site.config";
import { LiveSignIn } from "./LiveSignIn";

export function SignIn(props: { onConnected: () => Promise<void> }) {
  return site.demoOnly ? (
    <div className="in-form">
      <p>
        This public demo cannot connect to a live backend. Download the starter
        to configure your own installation.
      </p>
      <a href={routeHref("auth/sign-in")}>Explore the sign-in pages</a>
    </div>
  ) : (
    <LiveSignIn {...props} />
  );
}
