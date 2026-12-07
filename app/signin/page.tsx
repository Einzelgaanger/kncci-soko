"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { homeFor, useSoko } from "@/lib/store";
import { SokoMark } from "@/components/mark";

const DESKS = [
  {
    role: "Member",
    people: [
      { id: "u-amina", name: "Amina Hassan", detail: "Savanna Gold" },
      { id: "u-mutua", name: "Mutua Ndeti", detail: "Kitui Blossom" },
      { id: "u-jane", name: "Jane Mwende", detail: "Mwala Hives" },
      { id: "u-isiolo", name: "Isiolo Drylands", detail: "Honey" },
    ],
  },
  {
    role: "Buyer",
    people: [
      { id: "u-elena", name: "Elena Vogt", detail: "Nordic Pantry" },
      { id: "u-yusuf", name: "Yusuf Al-Farsi", detail: "Gulf Fresh" },
    ],
  },
  {
    role: "Investor",
    people: [{ id: "u-wanjiku", name: "Wanjiku Mwangi", detail: "East Africa Growth Fund" }],
  },
  {
    role: "Partner",
    people: [{ id: "u-peter", name: "Peter Njoroge", detail: "Enterprise Guild" }],
  },
  {
    role: "Chamber",
    people: [
      { id: "u-kncci", name: "National secretariat", detail: "KNCCI" },
      { id: "u-machakos", name: "Machakos chapter", detail: "County officer" },
    ],
  },
];

export default function SignInPage() {
  const { state, signIn } = useSoko();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const group = DESKS.find((item) => item.role === role);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previousHtml = html.style.overflow;
    const previousBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = previousHtml;
      body.style.overflow = previousBody;
    };
  }, []);

  function enter(id: string) {
    const user = state.users.find((item) => item.id === id);
    if (!user) return;
    signIn(user.id);
    const next = new URLSearchParams(window.location.search).get("next");
    const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : homeFor(user.role);
    router.push(safe);
  }

  function choose(next: (typeof DESKS)[number]) {
    if (next.people.length === 1) {
      enter(next.people[0].id);
      return;
    }
    setRole(next.role);
  }

  return (
    <main className="fixed inset-0 overflow-hidden">
      <img className="absolute inset-0 size-full object-cover object-[center_30%]" src="/images/auth-floor.jpg" alt="" />
      <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(8,18,15,0.94)_0%,rgba(14,31,26,0.82)_42%,rgba(14,31,26,0.4)_68%,rgba(14,31,26,0.62)_100%)]" aria-hidden />
      <div className="photo-hero__grain" aria-hidden />
      <div className="relative z-10 mx-auto grid h-full w-[min(1480px,calc(100%-48px))] items-center lg:w-[min(1480px,calc(100%-128px))] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="on-dark hidden max-w-xl flex-col justify-between lg:flex lg:h-[min(640px,calc(100dvh-96px))]">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5 text-xl font-bold tracking-tight text-white" aria-label="Soko">
            <SokoMark />
            <span>Soko</span>
          </Link>
          <div>
            <p className="hero-kicker">Open a desk</p>
            <h1 className="gradient-light max-w-[14ch] text-4xl/[1.08] font-semibold tracking-tight xl:text-5xl/[1.05]">Choose who you are on this floor.</h1>
            <p className="mt-4 max-w-[42ch] text-white/80">A member publishes. A buyer, investor, or partner searches. The Chamber holds the introductions.</p>
          </div>
          <p className="text-[13px] text-white/50">© 2026 Kenya National Chamber of Commerce and Industry.</p>
        </div>

        <section className="w-full max-w-[380px] justify-self-center rounded-2xl bg-white px-6 py-6 text-forest shadow-[0_24px_64px_rgba(0,0,0,0.35)] lg:justify-self-end">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="inline-flex lg:hidden" aria-label="Soko"><SokoMark /></Link>
            <h2 className="text-2xl font-semibold tracking-tight">{group ? group.role : "Sign in"}</h2>
            <Link href="/" className="text-sm font-medium underline-offset-4 hover:underline">Home</Link>
          </div>
          <p className="mt-1 text-sm text-sage">{group ? "Choose a person." : "Choose a role."}</p>

          {group ? (
            <div className="mt-4">
              <button type="button" className="mb-1 inline-flex items-center gap-1.5 text-sm font-medium text-leaf hover:text-forest" onClick={() => setRole(null)}>
                <ArrowLeftIcon className="size-3.5" aria-hidden /> Roles
              </button>
              <ul className="divide-y divide-forest/10">
                {group.people.map((person) => (
                  <li key={person.id}>
                    <button type="button" onClick={() => enter(person.id)} className="flex w-full items-baseline justify-between gap-3 py-2.5 text-left text-sm hover:text-leaf">
                      <span className="font-semibold">{person.name}</span>
                      <span className="truncate text-sage">{person.detail}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-forest/10">
              {DESKS.map((item) => (
                <li key={item.role}>
                  <button type="button" onClick={() => choose(item)} className="flex h-11 w-full items-center justify-between text-left text-sm font-semibold hover:text-leaf">
                    <span>{item.role}</span>
                    <span className="inline-flex items-center gap-2 font-medium text-sage">
                      {item.people.length > 1 ? item.people.length : null}
                      <ArrowRightIcon className="size-3.5" aria-hidden />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
