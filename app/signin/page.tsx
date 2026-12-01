"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { homeFor, useSoko } from "@/lib/store";
import { SokoMark } from "@/components/mark";
import { ButtonWithIcon } from "@/components/ui/button-with-icon";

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

  const back = "inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-leaf";

  return (
    <main className="photo-hero relative flex min-h-dvh items-center">
      <img className="absolute inset-0 size-full object-cover object-[center_30%]" src="/images/auth-floor.jpg" alt="" />
      <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(8,18,15,0.94)_0%,rgba(14,31,26,0.82)_42%,rgba(14,31,26,0.4)_68%,rgba(14,31,26,0.62)_100%)]" aria-hidden />
      <div className="photo-hero__grain" aria-hidden />
      <div className="relative z-10 mx-auto grid w-[min(1480px,calc(100%-48px))] lg:w-[min(1480px,calc(100%-128px))] items-center gap-12 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-12">
        <div className="on-dark hidden min-h-[calc(100dvh-96px)] flex-col justify-between lg:flex">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5 text-xl font-bold tracking-tight text-white" aria-label="Soko">
            <SokoMark />
            <span>Soko</span>
          </Link>
          <div>
            <p className="hero-kicker">Secure access</p>
            <h1 className="gradient-light max-w-[16ch] text-5xl/[1.08] font-semibold tracking-tight xl:text-6xl/[1.05]">Meet a Kenyan business through the Chamber.</h1>
            <p className="mt-5 max-w-[48ch] text-white/80 md:text-lg">Members publish. Buyers and investors search. The Kenya National Chamber of Commerce and Industry introduces the two sides, and the commercial conversation continues off this site.</p>
            <p className="mt-5 flex items-center gap-2 text-white/90">
              <span className="size-2 rounded-xs bg-lime" aria-hidden />
              The Kenya National Chamber of Commerce and Industry issues every account on this floor.
            </p>
          </div>
          <p className="text-[13px] text-white/50">© 2026 Kenya National Chamber of Commerce and Industry.</p>
        </div>

        <section className="w-full max-w-[420px] justify-self-center rounded-2xl bg-white p-7 text-forest shadow-[0_24px_64px_rgba(0,0,0,0.35)] md:p-8 lg:justify-self-end">
          <Link href="/" className="mb-5 inline-flex lg:hidden" aria-label="Soko"><SokoMark /></Link>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[28px] font-semibold tracking-tight">
                {mode === "signin" ? "Sign in" : mode === "forgot" ? "Reset access" : mode === "code" ? "Enter code" : "New password"}
              </h2>
              <p className="mt-1 text-sm text-sage">{mode === "signin" ? "Work email and password. At least 8 characters." : "Choose a new password for this email."}</p>
            </div>
            <Link href="/" className="text-sm font-medium underline-offset-4 hover:underline">Home</Link>
          </div>
          <span className="eyebrow-rule mt-4 w-16" aria-hidden />

          {mode === "signin" ? (
            <form onSubmit={submitSignIn} className="mt-2">
              <label className="field">
                Work email
                <input type="email" autoComplete="username" required value={email} placeholder="name@chamber.or.ke" onChange={(event) => setEmail(event.target.value)} />
              </label>
              <div className="mt-4 flex items-center justify-between text-sm font-medium">
                <label htmlFor="password">Password</label>
                <button type="button" className="text-leaf hover:text-forest" onClick={() => { setMode("forgot"); setError(""); setInfo(""); }}>Forgot password?</button>
              </div>
              <div className="relative mt-1.5">
                <input id="password" className="h-11 w-full pr-16 pl-3.5" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
                <button type="button" className="absolute top-1.5 right-1.5 h-8 rounded-md px-2.5 text-xs font-semibold text-sage hover:bg-mist hover:text-forest" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((value) => !value)}>{show ? "Hide" : "Show"}</button>
              </div>
              {error ? <p className="note-error mt-4" role="alert">{error}</p> : null}
              {info ? <p className="note-ok mt-4" role="status">{info}</p> : null}
              <ButtonWithIcon type="submit" tone="dark" className="mt-6 w-full">Sign in</ButtonWithIcon>
            </form>
          ) : null}

          {mode === "forgot" ? (
            <form
              className="mt-2"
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
              <label className="field">
                Work email
                <input type="email" required value={email} placeholder="name@chamber.or.ke" onChange={(event) => setEmail(event.target.value)} />
              </label>
              {error ? <p className="note-error mt-4" role="alert">{error}</p> : null}
              <button className="btn-pill btn-pill--block mt-6" type="submit">Send reset code <ArrowRightIcon aria-hidden /></button>
              <button type="button" className={`${back} mt-4`} onClick={() => { setMode("signin"); setError(""); }}><ArrowLeftIcon className="size-4" aria-hidden /> Back</button>
            </form>
          ) : null}

          {mode === "code" ? (
            <form
              className="mt-2"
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
              {info ? <p className="note-ok mt-4" role="status">{info}</p> : null}
              <label className="field">
                Code
                <input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="000000" />
              </label>
              {error ? <p className="note-error mt-4" role="alert">{error}</p> : null}
              <button className="btn-pill btn-pill--block mt-6" type="submit">Continue <ArrowRightIcon aria-hidden /></button>
              <button type="button" className={`${back} mt-4`} onClick={() => { setMode("forgot"); setError(""); }}><ArrowLeftIcon className="size-4" aria-hidden /> Back</button>
            </form>
          ) : null}

          {mode === "reset" ? (
            <form
              className="mt-2"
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
              <label className="field">
                Code
                <input value={code} onChange={(event) => setCode(event.target.value)} />
              </label>
              <label className="field">
                New password
                <input type="password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} />
              </label>
              <label className="field">
                Confirm password
                <input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
              </label>
              {error ? <p className="note-error mt-4" role="alert">{error}</p> : null}
              <button className="btn-pill btn-pill--block mt-6" type="submit">Save password <ArrowRightIcon aria-hidden /></button>
            </form>
          ) : null}
        </section>
      </div>
    </main>
  );
}
