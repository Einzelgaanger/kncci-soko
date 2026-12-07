"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import seedData from "../docs/soko-seed.json";
import { advanceGate, gateSentence, nextStatus } from "./access";
import { expireDocuments } from "./checks";
import type { DocStatus, Enquiry, IntroRequest, IntroStatus, SectionType, Seed, UserAccount } from "./types";

const KEY = "soko:v1";
const SESSION = "soko:session";
const seed = seedData as Seed;

function cloneSeed(): Seed {
  return structuredClone(seed);
}

function applyResolution(current: Seed, id: string, choice: "speech" | "profile", actorId?: string) {
  const row = current.disagreements.find((item) => item.id === id && item.status === "open");
  if (!row) return current;
  const member = current.members.find((item) => item.id === row.memberId);
  if (member && choice === "speech") {
    if (row.kind === "sector") member.sector = row.speechValue;
    if (row.kind === "volume") {
      const volume = Number(String(row.speechValue).replace(/[^\d.]/g, ""));
      if (member.products[0] && Number.isFinite(volume)) member.products[0].monthlyVolume = volume;
    }
    member.identityChoice = row.speechValue === "honey" ? "bees" : "profile";
  }
  if (member && choice === "profile") member.identityChoice = "profile";
  row.status = "confirmed";
  row.resolution = choice;
  row.resolvedBy = actorId;
  row.resolvedAt = new Date().toISOString();
  return current;
}

interface StoreValue {
  state: Seed;
  user: UserAccount | null;
  hydrated: boolean;
  signIn: (userId: string) => void;
  signOut: () => void;
  resetDemo: () => void;
  setDocument: (memberId: string, type: string, status: DocStatus, fileName?: string) => void;
  verifyDocument: (memberId: string, type: string, detail?: { expiry?: string; issuer?: string; certificateNumber?: string }) => void;
  returnDocument: (memberId: string, type: string, reason: string) => void;
  revealRecording: (recordingId: string) => void;
  setConsent: (recordingId: string, consent: { hearing: boolean; quoteByName: boolean }) => void;
  correctSection: (sectionId: string, patch: string | { issue?: string | null; type?: SectionType; industry?: string; placeId?: string; linkedSectionId?: string | null }) => void;
  confirmIdentity: (memberId: string, choice: "bees" | "profile") => void;
  resolveDisagreement: (id: string, choice: "speech" | "profile") => void;
  requestIntro: (input: Omit<IntroRequest, "id" | "status" | "history" | "kncciNotes" | "memberAccepted">) => string;
  advanceIntro: (id: string) => string | null;
  acceptIntro: (id: string) => void;
  declineIntro: (id: string, reason: "capacity" | "timing" | "terms" | "not_my_product" | "other") => void;
  withdrawIntro: (id: string) => void;
  holdIntro: (id: string, note: string) => void;
  resumeIntro: (id: string) => void;
  noteIntro: (id: string, text: string) => void;
  setMessageToMember: (id: string, text: string) => void;
  saveRequirement: (id: string, patch: Partial<Pick<import("./types").Requirement, "text" | "productFamily" | "monthlyVolume" | "unit" | "certificates" | "market">>) => string;
  toggleShortlist: (requirementId: string, memberId: string) => void;
  submitEnquiry: (input: Omit<Enquiry, "id" | "at" | "status">) => void;
  updateProducts: (memberId: string, products: Seed["members"][number]["products"]) => void;
  updateMember: (memberId: string, patch: Partial<Pick<Seed["members"][number], "targetMarkets" | "seekingInvestment" | "aggregationOpen" | "mentorshipSought" | "exportExperience">>) => void;
  withdrawConsent: (recordingId: string) => void;
  closeIntro: (id: string, outcome: string) => void;
  publishBriefing: (id: string) => void;
  openVolumeCheck: (memberId: string, sectionId: string) => void;
  proposeConnection: (otherMemberId: string, sectionId: string, quote: string) => void;
  reportOutcome: (id: string, result: "talking" | "trade_started" | "not_going_ahead") => void;
  setRequirementStatus: (id: string, status: "active" | "paused" | "closed") => void;
  saveBriefing: (title: string, filter: Record<string, string>, lines: string[]) => void;
  log: (kind: string, payload: Record<string, unknown>) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Seed>(cloneSeed);
  const [userId, setUserId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    const session = localStorage.getItem(SESSION);
    const next = saved ? JSON.parse(saved) as Seed : cloneSeed();
    expireDocuments(next);
    setState(next);
    if (session) setUserId(session);
    setHydrated(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY && event.newValue) setState(JSON.parse(event.newValue) as Seed);
      if (event.key === SESSION) setUserId(event.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const value = useMemo<StoreValue>(() => {
    const user = state.users.find((item) => item.id === userId) ?? null;
    function update(fn: (current: Seed) => Seed) {
      setState((current) => fn(structuredClone(current)));
    }
    return {
      state,
      user,
      hydrated,
      signIn: (id) => {
        localStorage.setItem(SESSION, id);
        setUserId(id);
      },
      signOut: () => {
        localStorage.removeItem(SESSION);
        setUserId(null);
      },
      resetDemo: () => {
        const fresh = cloneSeed();
        localStorage.setItem(KEY, JSON.stringify(fresh));
        setState(fresh);
      },
      setDocument: (memberId, type, status, fileName) =>
        update((current) => {
          const chamber = user?.role === "kncci_national" || user?.role === "kncci_county";
          if ((status === "verified" || status === "expired") && !chamber) return current;
          const member = current.members.find((item) => item.id === memberId);
          const document = member?.documents.find((item) => item.type === type);
          if (document && document.status !== "verified" && document.status !== "expired") {
            document.status = status;
            if (fileName) document.fileName = fileName;
            if (status === "submitted" && !document.fileName) document.fileName = fileName || "scan.pdf";
          }
          return current;
        }),
      verifyDocument: (memberId, type, detail) =>
        update((current) => {
          const chamber = user?.role === "kncci_national" || user?.role === "kncci_county";
          if (!chamber) return current;
          const member = current.members.find((item) => item.id === memberId);
          const document = member?.documents.find((item) => item.type === type);
          if (!document) return current;
          document.status = "verified";
          if (detail?.expiry) document.expiry = detail.expiry;
          if (detail?.issuer) document.issuer = detail.issuer;
          if (detail?.certificateNumber) document.certificateNumber = detail.certificateNumber;
          document.verifiedBy = user?.id;
          document.verifiedAt = new Date().toISOString();
          document.returnedReason = undefined;
          return current;
        }),
      returnDocument: (memberId, type, reason) =>
        update((current) => {
          const chamber = user?.role === "kncci_national" || user?.role === "kncci_county";
          if (!chamber) return current;
          const member = current.members.find((item) => item.id === memberId);
          const document = member?.documents.find((item) => item.type === type);
          if (!document) return current;
          document.status = "in_progress";
          document.returnedReason = reason;
          return current;
        }),
      revealRecording: (recordingId) =>
        update((current) => {
          const recording = current.recordings.find((item) => item.id === recordingId);
          if (recording) recording.status = "cut";
          return current;
        }),
      setConsent: (recordingId, consent) =>
        update((current) => {
          const recording = current.recordings.find((item) => item.id === recordingId);
          if (recording) recording.consent = { hearing: consent.hearing, quoteByName: consent.quoteByName, publicClip: false };
          return current;
        }),
      correctSection: (sectionId, patch) =>
        update((current) => {
          const section = current.sections.find((item) => item.id === sectionId);
          if (!section) return current;
          const change = typeof patch === "string" ? { issue: patch } : patch;
          const from = { issue: section.issue, type: section.type, industry: section.industry, placeId: section.placeId, linkedSectionId: section.linkedSectionId };
          if (change.issue !== undefined) section.issue = change.issue;
          if (change.type !== undefined) section.type = change.type;
          if (change.industry !== undefined) section.industry = change.industry;
          if (change.placeId !== undefined) section.placeId = change.placeId;
          if (change.linkedSectionId !== undefined) section.linkedSectionId = change.linkedSectionId;
          section.correctedFrom = from;
          current.corrections.push({ sectionId, from, to: change, by: user?.id ?? "kncci", at: new Date().toISOString() });
          return current;
        }),
      confirmIdentity: (memberId, choice) =>
        update((current) => {
          const row = current.disagreements.find((item) => item.memberId === memberId && item.status === "open");
          if (!row) return current;
          return applyResolution(current, row.id, choice === "bees" ? "speech" : "profile", user?.id);
        }),
      resolveDisagreement: (id, choice) =>
        update((current) => applyResolution(current, id, choice, user?.id)),
      requestIntro: (input) => {
        const id = `INT-${Date.now()}`;
        update((current) => {
          current.introRequests.push({
            ...input,
            id,
            status: "requested",
            history: [{ status: "requested", at: new Date().toISOString(), by: user?.id ?? "unknown" }],
            kncciNotes: [],
            memberAccepted: {},
          });
          current.usageEvents.push({
            id: `U-${Date.now()}`,
            at: new Date().toISOString(),
            actorId: user?.id ?? null,
            kind: "interest_signal",
            payload: { introId: id, memberIds: input.memberIds },
          });
          return current;
        });
        return id;
      },
      advanceIntro: (id) => {
        let blocked: string | null = null;
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (!intro) return current;
          const upcoming = nextStatus(intro.status);
          if (!upcoming) return current;
          const members = current.members.filter((item) => intro.memberIds.includes(item.id));
          const gate = advanceGate(intro, upcoming, members);
          if (!gate.ok) {
            blocked = gateSentence(gate.reason);
            return current;
          }
          if (upcoming === "introduced" && members.some((member) => !intro.memberAccepted?.[member.id] || intro.memberDeclined?.[member.id])) {
            blocked = "Every named member has to accept before the introduction is made.";
            return current;
          }
          if (upcoming === "awaiting_member" && !intro.messageToMember) intro.messageToMember = intro.message;
          intro.status = upcoming;
          intro.history.push({ status: upcoming, at: new Date().toISOString(), by: user?.id ?? "kncci" });
          return current;
        });
        return blocked;
      },
      acceptIntro: (id) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (!intro || !user?.memberId) return current;
          intro.memberAccepted = { ...intro.memberAccepted, [user.memberId]: true };
          if (intro.memberDeclined) delete intro.memberDeclined[user.memberId];
          return current;
        }),
      declineIntro: (id, reason) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (!intro || !user?.memberId) return current;
          intro.memberDeclined = { ...intro.memberDeclined, [user.memberId]: { reason, at: new Date().toISOString() } };
          const allDeclined = intro.memberIds.every((memberId) => intro.memberDeclined?.[memberId]);
          if (allDeclined) {
            intro.status = "closed";
            intro.outcome = "declined";
            intro.history.push({ status: "closed", at: new Date().toISOString(), by: user.id });
          }
          return current;
        }),
      withdrawIntro: (id) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (!intro || intro.counterpartyId !== user?.counterpartyId) return current;
          if (intro.history.some((step) => step.status === "introduced")) return current;
          intro.status = "closed";
          intro.outcome = "withdrawn";
          intro.history.push({ status: "closed", at: new Date().toISOString(), by: user?.id ?? "party" });
          return current;
        }),
      holdIntro: (id, note) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (!intro || intro.status === "held" || intro.status === "closed") return current;
          intro.heldFrom = intro.status;
          intro.status = "held";
          if (note) intro.kncciNotes.push(note);
          intro.history.push({ status: "held", at: new Date().toISOString(), by: user?.id ?? "kncci" });
          return current;
        }),
      resumeIntro: (id) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (!intro || intro.status !== "held" || !intro.heldFrom) return current;
          intro.status = intro.heldFrom;
          intro.history.push({ status: intro.heldFrom, at: new Date().toISOString(), by: user?.id ?? "kncci" });
          return current;
        }),
      noteIntro: (id, text) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (intro && text.trim()) intro.kncciNotes.push(text.trim());
          return current;
        }),
      setMessageToMember: (id, text) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          if (intro) intro.messageToMember = text;
          return current;
        }),
      saveRequirement: (id, patch) => {
        let saved = id;
        update((current) => {
          const existing = current.requirements.find((item) => item.id === id);
          if (existing) {
            Object.assign(existing, patch);
            return current;
          }
          if (!user?.counterpartyId) return current;
          saved = `R-${Date.now()}`;
          current.requirements.push({
            id: saved,
            counterpartyId: user.counterpartyId,
            productFamily: patch.productFamily ?? "honey",
            monthlyVolume: patch.monthlyVolume ?? 0,
            unit: patch.unit ?? "kg",
            certificates: patch.certificates ?? [],
            market: patch.market ?? "domestic",
            text: patch.text ?? "",
            status: "active",
            showAnonymised: true,
          });
          return current;
        });
        return saved;
      },
      toggleShortlist: (requirementId, memberId) =>
        update((current) => {
          const party = user?.counterpartyId;
          if (!party) return current;
          current.shortlists ??= {};
          const book = current.shortlists[party] ?? {};
          const list = book[requirementId] ?? [];
          book[requirementId] = list.includes(memberId) ? list.filter((id) => id !== memberId) : [...list, memberId];
          current.shortlists[party] = book;
          return current;
        }),
      submitEnquiry: (input) =>
        update((current) => {
          current.enquiries ??= [];
          current.enquiries.push({ ...input, id: `ENQ-${Date.now()}`, at: new Date().toISOString(), status: "new" });
          return current;
        }),
      updateProducts: (memberId, products) =>
        update((current) => {
          if (user?.memberId !== memberId && user?.role !== "kncci_national") return current;
          const member = current.members.find((item) => item.id === memberId);
          if (member) member.products = products;
          return current;
        }),
      updateMember: (memberId, patch) =>
        update((current) => {
          if (user?.memberId !== memberId && user?.role !== "kncci_national") return current;
          const member = current.members.find((item) => item.id === memberId);
          if (member) Object.assign(member, patch);
          return current;
        }),
      withdrawConsent: (recordingId) =>
        update((current) => {
          const recording = current.recordings.find((item) => item.id === recordingId);
          if (recording && (recording.speakerId === user?.memberId || user?.role === "kncci_national")) {
            recording.consent = { ...recording.consent, hearing: false, publicClip: false };
          }
          return current;
        }),
      closeIntro: (id, outcome) =>
        update((current) => {
          const chamber = user?.role === "kncci_national" || user?.role === "kncci_county";
          const intro = current.introRequests.find((item) => item.id === id);
          if (!intro || !chamber || intro.status === "closed") return current;
          intro.status = "closed";
          intro.outcome = outcome;
          intro.history.push({ status: "closed", at: new Date().toISOString(), by: user?.id ?? "kncci" });
          return current;
        }),
      publishBriefing: (id) =>
        update((current) => {
          const briefing = current.briefings.find((item) => item.id === id);
          if (briefing && user?.role === "kncci_national") briefing.audience = "members";
          return current;
        }),
      openVolumeCheck: (memberId, sectionId) =>
        update((current) => {
          const chamber = user?.role === "kncci_national" || user?.role === "kncci_county";
          if (!chamber || current.disagreements.some((row) => row.sectionId === sectionId && row.status === "open")) return current;
          const section = current.sections.find((item) => item.id === sectionId);
          const member = current.members.find((item) => item.id === memberId);
          if (!section || !member) return current;
          current.disagreements.push({
            id: `DIS-${Date.now()}`,
            memberId,
            kind: "volume",
            profileValue: String(member.products[0]?.monthlyVolume ?? ""),
            speechValue: String(section.fact?.value ?? ""),
            sectionId,
            status: "open",
          });
          return current;
        }),
      proposeConnection: (otherMemberId, sectionId, quote) =>
        update((current) => {
          if (!user?.memberId) return current;
          current.introRequests.push({
            id: `INT-${Date.now()}`,
            counterpartyId: "chamber",
            memberIds: [user.memberId, otherMemberId],
            purpose: "partner",
            message: quote,
            initiatedBy: "chamber",
            sourceSectionId: sectionId,
            status: "requested",
            history: [{ status: "requested", at: new Date().toISOString(), by: user.id }],
            kncciNotes: [],
            memberAccepted: {},
          });
          return current;
        }),
      reportOutcome: (id, result) =>
        update((current) => {
          const intro = current.introRequests.find((item) => item.id === id);
          const who = user?.memberId ?? user?.counterpartyId;
          if (!intro || !who) return current;
          intro.reports = { ...intro.reports, [who]: { result, at: new Date().toISOString() } };
          return current;
        }),
      setRequirementStatus: (id, status) =>
        update((current) => {
          const requirement = current.requirements.find((item) => item.id === id);
          if (requirement && requirement.counterpartyId === user?.counterpartyId) requirement.status = status;
          return current;
        }),
      saveBriefing: (title, filter, lines) =>
        update((current) => {
          current.briefings.push({ id: `B-${Date.now()}`, title, filter, lines, at: new Date().toISOString() });
          return current;
        }),
      log: (kind, payload) =>
        update((current) => {
          current.usageEvents.push({ id: `U-${Date.now()}-${kind}`, at: new Date().toISOString(), actorId: user?.id ?? null, kind, payload });
          return current;
        }),
    };
  }, [state, userId, hydrated]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useSoko() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Soko store is missing");
  return value;
}

export function homeFor(role: UserAccount["role"]) {
  if (role === "member") return "/member/home";
  if (role === "kncci_national" || role === "kncci_county") return "/kncci/home";
  return "/market/discover";
}
