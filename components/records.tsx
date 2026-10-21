"use client";

import Link from "next/link";
import { useState } from "react";
import { actors } from "@/lib/data";
import { inquiryLabel, kindLabel, verificationLabel } from "@/lib/format";
import { readiness } from "@/lib/match";
import { useSoko } from "@/lib/store";
import type { Business, Inquiry } from "@/lib/types";
import { Button, fieldClass, Meter, Pill, ScoreRing } from "./ui";

export function BusinessCard({
  business,
  href,
  score,
  reasons,
}: {
  business: Business;
  href: string;
  score?: number;
  reasons?: string[];
}) {
  const ready = readiness(business);
  return (
    <article className="rounded-3xl border border-line bg-paper p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-brassink">{business.sector}</p>
          <h3 className="mt-1 font-display text-3xl tracking-tight">
            <Link href={href}>{business.name}</Link>
          </h3>
          <p className="mt-1 text-sm text-muted">
            {business.town}, {business.county} · Hall {business.hall}
          </p>
        </div>
        {typeof score === "number" ? <ScoreRing value={score} caption="Fit" /> : <ScoreRing value={ready.score} caption="Readiness" />}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink">{business.summary}</p>
      {reasons && reasons.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm text-pine">
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill tone={business.verified === "verified" ? "good" : business.verified === "pending" ? "brass" : "clay"}>
          {verificationLabel(business.verified)}
        </Pill>
        {business.certifications
          .filter((item) => item.status !== "not-started")
          .slice(0, 4)
          .map((item) => (
            <Pill key={item.name} tone={item.status === "active" ? "good" : "brass"}>
              {item.name}
              {item.status === "in-progress" ? " · in progress" : ""}
            </Pill>
          ))}
      </div>
    </article>
  );
}

export function InquiryCard({ inquiry, audience }: { inquiry: Inquiry; audience: "business" | "market" | "admin" }) {
  const { businesses, replyToInquiry, advanceInquiry } = useSoko();
  const business = businesses.find((item) => item.id === inquiry.businessId);
  const actor = actors.find((item) => item.id === inquiry.actorId);
  const [text, setText] = useState("");
  const sealed = audience === "business" && inquiry.status === "new";
  const nextLabel =
    inquiry.status === "new"
      ? "Make the introduction"
      : inquiry.status === "introduced"
        ? "Mark in conversation"
        : inquiry.status === "in-conversation"
          ? "Mark as progressing"
          : inquiry.status === "progressing"
            ? "Close the record"
            : "";

  return (
    <article className="rounded-3xl border border-line bg-paper p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-brassink">{inquiry.createdAt}</p>
          <h3 className="mt-1 font-display text-2xl">{inquiry.subject}</h3>
          <p className="mt-1 text-sm text-muted">
            {actor ? `${actor.person}, ${actor.org}` : "Outside party"} · {actor ? kindLabel(actor.kind) : ""} ·{" "}
            {business?.shortName}
          </p>
        </div>
        <Pill tone={inquiry.status === "new" ? "brass" : inquiry.status === "closed" ? "neutral" : "good"}>
          {inquiryLabel(inquiry.status)}
        </Pill>
      </div>
      {sealed ? (
        <p className="mt-4 rounded-2xl bg-brasssoft px-4 py-3 text-sm text-brassink">
          KNCCI has this request. You will see who asked once the secretariat connects you, and you continue with them directly.
        </p>
      ) : (
        <>
          <ol className="mt-4 space-y-3">
            {inquiry.thread.map((message) => (
              <li
                key={message.id}
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.from === "kncci" ? "bg-pine text-cream" : message.from === "business" ? "bg-moss text-ink" : "bg-white text-ink"
                }`}
              >
                <span className="mb-1 block text-[11px] uppercase tracking-[0.14em] opacity-70">
                  {message.name} · {message.at}
                </span>
                {message.text}
              </li>
            ))}
          </ol>
          {inquiry.status !== "new" && inquiry.status !== "closed" && audience !== "admin" ? (
            <p className="mt-4 rounded-2xl bg-moss px-4 py-3 text-sm text-pine">
              KNCCI has made the introduction. Continue directly with {audience === "business" ? actor?.person : business?.shortName}. From here the commercial conversation is between the two of you.
            </p>
          ) : null}
          {inquiry.status === "new" && audience === "market" ? (
            <p className="mt-4 text-sm text-muted">Waiting for KNCCI to introduce you. Until then, the business cannot see this request.</p>
          ) : null}
        </>
      )}
      {audience === "admin" && nextLabel ? (
        <div className="mt-4">
          <Button onClick={() => advanceInquiry(inquiry.id)}>{nextLabel}</Button>
        </div>
      ) : null}
      {audience === "admin" ? (
        <form
          className="mt-3 space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            replyToInquiry(inquiry.id, text);
            setText("");
          }}
        >
          <textarea
            className={fieldClass}
            rows={2}
            value={text}
            placeholder="Add a secretariat note"
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" tone="ghost" disabled={!text.trim()}>
            Add note
          </Button>
        </form>
      ) : null}
    </article>
  );
}

export function ReadinessBlock({ business }: { business: Business }) {
  const ready = readiness(business);
  return (
    <div>
      <ScoreRing value={ready.score} caption="Export readiness" />
      <ul className="mt-4 space-y-3">
        {ready.parts.map((part) => (
          <li key={part.label}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{part.label}</span>
              <span className="text-muted">
                {part.score}/{part.max}
              </span>
            </div>
            <Meter value={part.score} max={part.max} />
            <p className="mt-1 text-xs text-muted">{part.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
