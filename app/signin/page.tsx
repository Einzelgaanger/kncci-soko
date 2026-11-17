"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { homeFor, useSoko } from "@/lib/store";
import { SokoMark } from "@/components/mark";

const ACCOUNTS: Record<string, string> = {
  "amina@soko.ke": "u-amina",
  "mutua@soko.ke": "u-mutua",
  "jane@soko.ke": "u-jane",
  "isiolo@soko.ke": "u-isiolo",
  "elena@soko.ke": "u-elena",
  "yusuf@soko.ke": "u-yusuf",
  "wanjiku@soko.ke": "u-wanjiku",
  "peter@soko.ke": "u-peter",
  "desk@kncci.or.ke": "u-kncci",
  "machakos@kncci.or.ke": "u-machakos",
};

type Mode = "signin" | "forgot" | "code" | "reset";

export default function SignInPage() {
  const { state, signIn } = useSoko();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [code, setCode] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  function enter(id: string) {
    const user = state.users.find((item) => item.id === id);
    if (!user) return;
    signIn(user.id);
    router.push(homeFor(user.role));
  }

  function submitSignIn(event: React.FormEvent) {
    event.preventDefault();
    setInfo("");
    const id = ACCOUNTS[email.trim().toLowerCase()];
    if (!id) {
      setError("No desk uses that email.");
      return;
    }
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setError("");
    enter(id);
  }

  return (
    <main className="auth-screen">
      <img className="auth-photo" src="/images/auth-floor.jpg" alt="" />
      <div className="auth-shade" aria-hidden />
      <div className="auth-layout">
        <div className="auth-essay">
          <div>
            <Link href="/" className="mk-brand-link" aria-label="Soko">
              <SokoMark />
              <span>Soko</span>
            </Link>
          </div>
          <div>
            <p className="mk-brand">Secure access</p>
            <h1>Meet a Kenyan business through the Chamber.</h1>
            <p className="mk-sub">Members publish. Buyers and investors search. The Kenya National Chamber of Commerce and Industry introduces the two sides, and the commercial conversation continues off this site.</p>
            <p className="auth-shield">The Kenya National Chamber of Commerce and Industry issues every account on this floor.</p>
          </div>
          <p className="auth-copyline">© 2026 Kenya National Chamber of Commerce and Industry.</p>
        </div>
        <section className="auth-card">
          <Link href="/" className="auth-mobile-mark" aria-label="Soko"><SokoMark /></Link>
          <div className="auth-card-top">
            <div>
              <h2>
                {mode === "signin" ? "Sign in" : mode === "forgot" ? "Reset access" : mode === "code" ? "Enter code" : "New password"}
              </h2>
              <p>{mode === "signin" ? "Work email and password. At least 8 characters." : "Choose a new password for this email."}</p>
            </div>
            <Link href="/">Home</Link>
          </div>

          {mode === "signin" ? (
            <form onSubmit={submitSignIn}>
              <label>
                Work email
                <input type="email" autoComplete="username" required value={email} placeholder="name@chamber.or.ke" onChange={(event) => setEmail(event.target.value)} />
              </label>
              <div className="auth-label-row">
                <span>Password</span>
                <button type="button" onClick={() => { setMode("forgot"); setError(""); setInfo(""); }}>Forgot password?</button>
              </div>
              <div className="auth-password">
                <input type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
                <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((value) => !value)}>{show ? "Hide" : "Show"}</button>
              </div>
              {error ? <p className="auth-error" role="alert">{error}</p> : null}
              {info ? <p className="auth-info">{info}</p> : null}
              <button className="auth-submit" type="submit">
                Sign in <span aria-hidden>→</span>
              </button>
            </form>
          ) : null}

          {mode === "forgot" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!ACCOUNTS[email.trim().toLowerCase()]) {
                  setError("No desk uses that email.");
                  return;
                }
                setError("");
                setInfo("A code was sent to that email.");
                setMode("code");
              }}
            >
              <label>
                Work email
                <input type="email" required value={email} placeholder="name@chamber.or.ke" onChange={(event) => setEmail(event.target.value)} />
              </label>
              {error ? <p className="auth-error" role="alert">{error}</p> : null}
              <button className="auth-submit" type="submit">Send reset code <span aria-hidden>→</span></button>
              <button type="button" className="auth-back" onClick={() => { setMode("signin"); setError(""); }}>Back</button>
            </form>
          ) : null}

          {mode === "code" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!/^\d{6}$/.test(code.trim())) {
                  setError("Enter the 6-digit code.");
                  return;
                }
                setError("");
                setMode("reset");
              }}
            >
              {info ? <p className="auth-info">{info}</p> : null}
              <label>
                Code
                <input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="000000" />
              </label>
              {error ? <p className="auth-error" role="alert">{error}</p> : null}
              <button className="auth-submit" type="submit">Continue <span aria-hidden>→</span></button>
              <button type="button" className="auth-back" onClick={() => { setMode("forgot"); setError(""); }}>Back</button>
            </form>
          ) : null}

          {mode === "reset" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (nextPassword.length < 12) {
                  setError("Use at least 12 characters.");
                  return;
                }
                if (nextPassword !== confirm) {
                  setError("The two passwords do not match.");
                  return;
                }
                setError("");
                setPassword("");
                setInfo("Password updated. Sign in.");
                setMode("signin");
              }}
            >
              <label>
                Code
                <input value={code} onChange={(event) => setCode(event.target.value)} />
              </label>
              <label>
                New password
                <input type="password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} />
              </label>
              <label>
                Confirm password
                <input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
              </label>
              {error ? <p className="auth-error" role="alert">{error}</p> : null}
              <button className="auth-submit" type="submit">Save password <span aria-hidden>→</span></button>
            </form>
          ) : null}

        </section>
      </div>
    </main>
  );
}
