"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import "./login.css";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  function changeMode(nextMode) {
    setMode(nextMode);
    setMessage("");
    setMessageType("error");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const payload = {
      email: formData.get("email"),
      password: formData.get("password"),
    };
    if (mode === "signup") payload.name = formData.get("name");

    try {
      const response = await fetch(`/api/auth/${mode === "signup" ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Something went wrong. Please try again.");
        setMessageType("error");
        return;
      }

      if (mode === "login") {
        window.location.assign(result.redirectTo);
        return;
      }

      setMessage(result.message);
      setMessageType("success");
    } catch {
      setMessage("Unable to reach the server. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-header">
        <Link className="auth-brand" href="/" aria-label="StyleFit homepage">
          <span className="stylefit-logo-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <path d="M15.5 4.5c1.2 7 2 7.8 9 9-7 1.2-7.8 2-9 9-1.2-7-2-7.8-9-9 7-1.2 7.8-2 9-9Z" />
              <path d="m25 4.5 1.1 2.9L29 8.5l-2.9 1.1L25 12.5l-1.1-2.9L21 8.5l2.9-1.1L25 4.5Z" />
            </svg>
          </span>
          <span className="stylefit-logo-copy">
            <strong>stylefit</strong>
            <span>AI WARDROBE STUDIO</span>
          </span>
        </Link>
        <Link className="auth-back" href="/">
          <ArrowLeft size={15} /> Back to website
        </Link>
      </header>

      <div className="auth-layout">
        <section className="auth-story">
          <span className="auth-eyebrow">YOUR PERSONAL STYLE STUDIO</span>
          <h1>Feel good in<br /><em>your own style.</em></h1>
          <p>Bring your wardrobe, fit preferences, and new ideas together in one personal space.</p>
          <div className="auth-story-note">
            <span />
            A more personal way to get dressed
          </div>
        </section>

        <section className="auth-card" aria-labelledby="auth-title">
          <span className="auth-card-kicker">WELCOME TO STYLEFIT</span>
          <h2 id="auth-title">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          <p className="auth-card-description">
            {mode === "login"
              ? "Log in to continue to your personal style studio."
              : "Sign up to start building your personal style space."}
          </p>

          <div className="auth-tabs" role="tablist" aria-label="Choose login or signup">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "active" : ""}
              onClick={() => changeMode("login")}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={mode === "signup" ? "active" : ""}
              onClick={() => changeMode("signup")}
            >
              Sign up
            </button>
          </div>

          <form id="auth-form" className="auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <label>
                Full name
                <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
              </label>
            )}
            <label>
              Email address
              <span className="auth-input-wrap">
                <Mail size={17} aria-hidden="true" />
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </span>
            </label>
            <label>
              Password
              <span className="auth-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder="At least 8 characters"
                  minLength={8}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
              <ArrowRight size={17} />
            </button>
            {message && (
              <p
                className="auth-message"
                data-state={messageType}
                role={messageType === "error" ? "alert" : "status"}
              >
                {message}
              </p>
            )}
          </form>

          <p className="auth-demo-note">
            Your account details are protected with secure password storage.
          </p>
        </section>
      </div>

      <footer className="auth-footer">
        <span>© 2026 StyleFit. All rights reserved.</span>
      </footer>
    </main>
  );
}
