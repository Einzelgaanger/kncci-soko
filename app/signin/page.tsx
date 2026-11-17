"use client";

import { useRouter } from "next/navigation";
import { homeFor, useSoko } from "@/lib/store";
import { ResetLink } from "@/components/chrome";
import { FloorScene, SokoMark } from "@/components/mark";

const GROUPS = [
  { title: "Members", hint: "Publish a business and ask the chamber to introduce a buyer.", roles: ["member"] },
  { title: "Buyers, investors and partners", hint: "Search the floor. The conversation continues after KNCCI introduces you.", roles: ["buyer", "investor", "partner"] },
  { title: "KNCCI", hint: "Hold the introductions, the documents, and what members said.", roles: ["kncci_national", "kncci_county"] },
];

export default function SignInPage() {
  const { state, signIn } = useSoko();
  const router = useRouter();
  return (
    <main className="auth">
      <section className="auth-stage">
        <FloorScene />
        <div className="auth-shade" />
        <div className="auth-copy">
          <SokoMark />
          <p className="mkt-kicker">KNCCI · Soko</p>
          <h1>Choose who you are on this floor.</h1>
        </div>
      </section>
      <section className="auth-card">
        <h2>Sign in</h2>
        <p className="portal-section__desc">These people are fictional. There is no password.</p>
        {GROUPS.map((group) => (
          <fieldset key={group.title}>
            <legend>{group.title}</legend>
            <p className="portal-section__desc">{group.hint}</p>
            <div className="choice-list">
              {state.users
                .filter((user) => group.roles.includes(user.role))
                .map((user) => {
                  const [who, org] = user.label.split(" · ");
                  return (
                    <button
                      key={user.id}
                      className="choice"
                      onClick={() => {
                        signIn(user.id);
                        router.push(homeFor(user.role));
                      }}
                    >
                      <strong>{who}</strong>
                      <span>{org ?? user.role.replaceAll("_", " ")}</span>
                    </button>
                  );
                })}
            </div>
          </fieldset>
        ))}
        <p className="mt-6"><ResetLink /></p>
      </section>
    </main>
  );
}
