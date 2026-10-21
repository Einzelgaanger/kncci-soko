"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ReadinessBlock } from "@/components/records";
import { Button, PageIntro, Panel, Pill, fieldClass } from "@/components/ui";
import { docLabel, formatAmount, kindLabel, verificationLabel } from "@/lib/format";
import { capacityOf } from "@/lib/match";
import { useSoko } from "@/lib/store";

export default function MemberDossierPage() {
  const params = useParams<{ id: string }>();
  const { businesses, actor, shortlist, toggleShortlist, inquiries, requestIntroduction, requestAppointment, appointments } = useSoko();
  const business = businesses.find((item) => item.id === params.id);
  const [message, setMessage] = useState(
    actor.kind === "investor"
      ? `We look at ${actor.ticket ?? "growth capital"} and would like KNCCI to introduce us if the use of funds is current.`
      : actor.kind === "partner"
        ? "We can offer a structured conversation if KNCCI confirms this member wants a partner."
        : `We would like KNCCI to introduce us. Our requirement is in the range this member publishes.`,
  );
  const [purpose, setPurpose] = useState("A meeting at Mombasa Trade Week to test whether the requirement and the capacity match.");
  const [note, setNote] = useState("");

  if (!business) {
    return (
      <div>
        <PageIntro title="This member is not on the sample register." />
        <Link href="/market" className="text-sm text-canopy">
          Back to discover
        </Link>
      </div>
    );
  }

  const existing = inquiries.find((item) => item.businessId === business.id && item.actorId === actor.id && item.status !== "closed");
  const meeting = appointments.find((item) => item.businessId === business.id && item.actorId === actor.id);
  const saved = shortlist.includes(business.id);
  const kg = capacityOf(business, "kg");

  return (
    <div>
      <PageIntro
        kicker={`${business.sector} · Hall ${business.hall}`}
        title={business.name}
        lede={`${business.town}, ${business.county} · Member since ${business.memberSince} · ${business.people}`}
        action={
          <Pill tone={business.verified === "verified" ? "good" : "brass"}>{verificationLabel(business.verified)}</Pill>
        }
      />
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <Panel>
            <p className="text-sm leading-relaxed">{business.summary}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{business.story}</p>
            <p className="mt-3 text-sm">
              Contact after introduction: {business.contact.name}, {business.contact.role}
            </p>
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Catalogue</h2>
            <ul className="mt-3 divide-y divide-line">
              {business.products.map((product) => (
                <li key={product.id} className="py-3 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium">{product.name}</span>
                    <span>{formatAmount(product.monthlyCapacity, product.unit)} / month</span>
                  </div>
                  <p className="text-muted">{product.summary}</p>
                  <p className="text-muted">Minimum {formatAmount(product.minOrder, product.unit)} · {product.season}</p>
                </li>
              ))}
            </ul>
            {kg > 0 ? <p className="mt-2 text-sm text-muted">Goods measured in kilograms total {formatAmount(kg, "kg")} a month.</p> : null}
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Markets and capital</h2>
            <p className="mt-2 text-sm">Sells toward {business.targetMarkets.join(", ")}.</p>
            <p className="mt-2 text-sm">{business.collaboration}</p>
            <p className="mt-2 text-sm">
              {business.investment.seeking
                ? `Raising ${business.investment.ticket}. ${business.investment.useOfFunds}`
                : business.investment.useOfFunds}
            </p>
            {business.seekingMentor ? <p className="mt-2 text-sm">This member has asked for a mentor.</p> : null}
          </Panel>
        </div>
        <div className="space-y-4 lg:col-span-2">
          <Panel>
            <ReadinessBlock business={business} />
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Standards</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {business.certifications.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-3">
                  <span>{item.name}</span>
                  <Pill tone={item.status === "active" ? "good" : item.status === "in-progress" ? "brass" : "neutral"}>
                    {item.status.replace("-", " ")}
                  </Pill>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Documents</h2>
            <p className="mt-1 text-sm text-muted">Released by the member after KNCCI makes the introduction.</p>
            <ul className="mt-3 space-y-2 text-sm">
              {business.documents.map((item) => (
                <li key={item.name} className="flex justify-between gap-3">
                  <span>{item.name}</span>
                  <span className="text-muted">{docLabel(item.status)}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <h2 className="font-display text-2xl">Ask the chamber</h2>
            <p className="mt-1 text-sm text-muted">You are on the {kindLabel(actor.kind).toLowerCase()} desk.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button tone={saved ? "brass" : "ghost"} onClick={() => toggleShortlist(business.id)}>
                {saved ? "On your shortlist" : "Add to shortlist"}
              </Button>
            </div>
            {existing ? (
              <p className="mt-4 text-sm">
                A request is already open. <Link className="text-canopy" href="/market/introductions">See the introduction</Link>.
              </p>
            ) : (
              <form
                className="mt-4 space-y-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const id = requestIntroduction(business.id, message);
                  setNote(id ? "Request sent to KNCCI." : "That request is already open.");
                }}
              >
                <textarea className={fieldClass} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} />
                <Button type="submit" disabled={!message.trim()}>
                  Request a KNCCI introduction
                </Button>
              </form>
            )}
            {meeting ? (
              <p className="mt-4 text-sm text-muted">Mombasa meeting: {meeting.slot} · {meeting.status}.</p>
            ) : (
              <form
                className="mt-4 space-y-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const id = requestAppointment(business.id, purpose);
                  setNote(id ? "Meeting requested for Mombasa Trade Week." : "A meeting is already on the book.");
                }}
              >
                <textarea className={fieldClass} rows={3} value={purpose} onChange={(event) => setPurpose(event.target.value)} />
                <Button type="submit" tone="ghost" disabled={!purpose.trim()}>
                  Request a Mombasa meeting
                </Button>
              </form>
            )}
            {note ? <p className="mt-3 text-sm text-canopy">{note}</p> : null}
          </Panel>
        </div>
      </div>
    </div>
  );
}
