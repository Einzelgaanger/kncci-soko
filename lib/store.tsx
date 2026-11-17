"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import seedData from "../docs/soko-seed.json";
import { canAdvance, nextStatus } from "./access";
import type { DocStatus, IntroRequest, IntroStatus, Seed, UserAccount } from "./types";

const KEY = "soko:v1";
const SESSION = "soko:session";
const seed = seedData as Seed;

function cloneSeed(): Seed {
  return structuredClone(seed);
}

interface StoreValue {
  state: Seed;
  user: UserAccount | null;
  hydrated: boolean;
  signIn: (userId: string) => void;
  signOut: () => void;
  resetDemo: () => void;
  setDocument: (memberId: string, type: string, status: DocStatus, fileName?: string) => void;
  revealRecording: (recordingId: string) => void;
  correctSection: (sectionId: string, issue: string) => void;
  confirmIdentity: (memberId: string, choice: "bees" | "profile") => void;
  requestIntro: (input: Omit<IntroRequest, "id" | "status" | "history" | "kncciNotes" | "memberAccepted">) => string;
  advanceIntro: (id: string) => string | null;
  acceptIntro: (id: string) => void;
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
    if (saved) setState(JSON.parse(saved) as Seed);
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
          const member = current.members.find((item) => item.id === memberId);
          const document = member?.documents.find((item) => item.type === type);
          if (document) {
            document.status = status;
            if (fileName) document.fileName = fileName;
          }
          return current;
        }),
      revealRecording: (recordingId) =>
        update((current) => {
          const recording = current.recordings.find((item) => item.id === recordingId);
          if (recording) recording.status = "cut";
          return current;
        }),
      correctSection: (sectionId, issue) =>
        update((current) => {
          const section = current.sections.find((item) => item.id === sectionId);
          if (section) {
            section.correctedFrom = { issue: section.issue };
            section.issue = issue;
            section.type = "complaint";
          }
          return current;
        }),
      confirmIdentity: (memberId, choice) =>
        update((current) => {
          const member = current.members.find((item) => item.id === memberId);
          const row = current.disagreements.find((item) => item.memberId === memberId && item.status === "open");
          if (member && choice === "bees") member.sector = "honey";
          if (member) member.identityChoice = choice;
          if (row) row.status = "confirmed";
          return current;
        }),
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
          if (members.some((member) => !canAdvance(member, upcoming))) {
            blocked = "KNCCI is supporting this business through mentorship. Not available for export introductions.";
            return current;
          }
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
