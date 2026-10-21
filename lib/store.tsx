"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { findListing } from "./catalog";
import { actors, businesses, seedAppointments, seedFeedback, seedInquiries, seedOrders } from "./data";
import type {
  Appointment,
  BriefRecord,
  Business,
  BusinessPatch,
  CartLine,
  CertStatus,
  DocStatus,
  FeedbackItem,
  Inquiry,
  InquiryStatus,
  OrderStatus,
  Role,
  ShopOrder,
  Stakeholder,
  Verification,
} from "./types";
import { INQUIRY_FLOW, ORDER_FLOW, SESSION_BUSINESS_ID } from "./types";

const KEY = "kncci-soko-v2";

interface Persisted {
  role: Role | null;
  actorId: string;
  shortlist: string[];
  inquiries: Inquiry[];
  appointments: Appointment[];
  feedback: FeedbackItem[];
  briefs: BriefRecord[];
  registrations: string[];
  mentorRequests: string[];
  patch: BusinessPatch;
  verification: Record<string, Verification>;
  cart: CartLine[];
  orders: ShopOrder[];
}

interface SokoContextValue extends Persisted {
  hydrated: boolean;
  actor: (typeof actors)[number];
  businesses: Business[];
  sessionBusiness: Business;
  enter: (role: Role, actorId?: string) => void;
  exit: () => void;
  reset: () => void;
  setActor: (actorId: string) => void;
  toggleShortlist: (businessId: string) => void;
  requestIntroduction: (businessId: string, message: string) => string | null;
  replyToInquiry: (inquiryId: string, text: string) => void;
  advanceInquiry: (inquiryId: string) => void;
  setVerification: (businessId: string, status: Verification) => void;
  registerEvent: (eventId: string) => void;
  confirmAppointment: (appointmentId: string) => void;
  requestAppointment: (businessId: string, purpose: string) => string | null;
  addFeedback: (input: { stakeholder: Stakeholder; day: string; text: string; eventId: string }) => void;
  addBrief: (text: string) => void;
  updatePatch: (patch: BusinessPatch) => void;
  setCertification: (name: string, status: CertStatus) => void;
  setDocument: (name: string, status: DocStatus) => void;
  requestMentor: (mentorId: string) => void;
  addToCart: (productId: string, quantity?: number) => void;
  setCartQty: (productId: string, quantity: number) => void;
  placeOrder: () => boolean;
  advanceOrder: (orderId: string) => void;
  setPrice: (productId: string, price: number) => void;
}

const SokoContext = createContext<SokoContextValue | null>(null);

function buildInitial(): Persisted {
  return {
    role: null,
    actorId: "elena",
    shortlist: [],
    inquiries: structuredClone(seedInquiries),
    appointments: structuredClone(seedAppointments),
    feedback: structuredClone(seedFeedback),
    briefs: [],
    registrations: [],
    mentorRequests: [],
    patch: {},
    verification: {},
    cart: [],
    orders: structuredClone(seedOrders),
  };
}

function present(seed: Business, persisted: Persisted): Business {
  const verified = persisted.verification[seed.id] ?? seed.verified;
  if (seed.id !== SESSION_BUSINESS_ID) return { ...seed, verified };
  const patch = persisted.patch;
  return {
    ...seed,
    verified,
    summary: patch.summary ?? seed.summary,
    targetMarkets: patch.targetMarkets ?? seed.targetMarkets,
    certifications: seed.certifications.map((item) => ({
      ...item,
      status: patch.certifications?.[item.name] ?? item.status,
    })),
    documents: seed.documents.map((item) => ({
      ...item,
      status: patch.documents?.[item.name] ?? item.status,
    })),
    products: seed.products.map((item) => ({
      ...item,
      price: patch.prices?.[item.id] ?? item.price,
    })),
  };
}

export function Providers({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Persisted>(buildInitial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Persisted>;
        const seed = buildInitial();
        setData({
          ...seed,
          ...parsed,
          shortlist: parsed.shortlist ?? seed.shortlist,
          inquiries: parsed.inquiries ?? seed.inquiries,
          appointments: parsed.appointments ?? seed.appointments,
          feedback: parsed.feedback ?? seed.feedback,
          briefs: parsed.briefs ?? seed.briefs,
          registrations: parsed.registrations ?? seed.registrations,
          mentorRequests: parsed.mentorRequests ?? seed.mentorRequests,
          patch: parsed.patch ?? seed.patch,
          verification: parsed.verification ?? seed.verification,
          cart: parsed.cart ?? seed.cart,
          orders: parsed.orders ?? seed.orders,
        });
      }
    } catch {
      /* keep the seed if storage is unreadable */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data, hydrated]);

  const value = useMemo<SokoContextValue>(() => {
    const presented = businesses.map((business) => present(business, data));
    const actor = actors.find((item) => item.id === data.actorId) ?? actors[0];
    const sessionBusiness = presented.find((item) => item.id === SESSION_BUSINESS_ID) ?? presented[0];

    return {
      ...data,
      hydrated,
      actor,
      businesses: presented,
      sessionBusiness,
      enter: (role, actorId) =>
        setData((current) => ({ ...current, role, actorId: actorId ?? current.actorId })),
      exit: () => setData((current) => ({ ...current, role: null })),
      reset: () => {
        localStorage.removeItem(KEY);
        setData(buildInitial());
      },
      setActor: (actorId) => setData((current) => ({ ...current, actorId })),
      toggleShortlist: (businessId) =>
        setData((current) => ({
          ...current,
          shortlist: current.shortlist.includes(businessId)
            ? current.shortlist.filter((id) => id !== businessId)
            : [...current.shortlist, businessId],
        })),
      requestIntroduction: (businessId, message) => {
        const existing = data.inquiries.find(
          (item) => item.businessId === businessId && item.actorId === data.actorId && item.status !== "closed",
        );
        if (existing) return null;
        const id = `inq-${Date.now()}`;
        const subject =
          actor.kind === "investor"
            ? "Investment introduction"
            : actor.kind === "partner"
              ? "Collaboration introduction"
              : "Buyer introduction";
        const inquiry: Inquiry = {
          id,
          businessId,
          actorId: data.actorId,
          subject,
          status: "new",
          createdAt: "21 Oct 2026",
          thread: [
            {
              id: `${id}-1`,
              from: "market",
              name: actor.person,
              text: message.trim(),
              at: "21 Oct 2026",
            },
          ],
        };
        setData((current) => ({ ...current, inquiries: [inquiry, ...current.inquiries] }));
        return id;
      },
      replyToInquiry: (inquiryId, text) =>
        setData((current) => ({
          ...current,
          inquiries: current.inquiries.map((inquiry) =>
            inquiry.id === inquiryId
              ? {
                  ...inquiry,
                  thread: [
                    ...inquiry.thread,
                    {
                      id: `${inquiryId}-${inquiry.thread.length + 1}`,
                      from: current.role === "admin" ? "kncci" : current.role === "business" ? "business" : "market",
                      name:
                        current.role === "admin"
                          ? "KNCCI facilitation"
                          : current.role === "business"
                            ? sessionBusiness.contact.name
                            : actor.person,
                      text: text.trim(),
                      at: "21 Oct 2026",
                    },
                  ],
                }
              : inquiry,
          ),
        })),
      advanceInquiry: (inquiryId) =>
        setData((current) => ({
          ...current,
          inquiries: current.inquiries.map((inquiry) => {
            if (inquiry.id !== inquiryId || inquiry.status === "closed") return inquiry;
            const index = INQUIRY_FLOW.indexOf(inquiry.status);
            const next = INQUIRY_FLOW[Math.min(INQUIRY_FLOW.length - 1, index + 1)] as InquiryStatus;
            const note =
              next === "introduced"
                ? "KNCCI has introduced the parties. Continue the conversation directly with each other. This record stays with the chamber."
                : next === "in-conversation"
                  ? "Recorded as a conversation continuing off Soko."
                  : next === "progressing"
                    ? "Marked as moving toward a commercial agreement."
                    : next === "closed"
                      ? "Closed on the facilitation record."
                      : "Updated.";
            return {
              ...inquiry,
              status: next,
              thread: [
                ...inquiry.thread,
                {
                  id: `${inquiryId}-k${inquiry.thread.length + 1}`,
                  from: "kncci",
                  name: "KNCCI facilitation",
                  text: note,
                  at: "21 Oct 2026",
                },
              ],
            };
          }),
        })),
      setVerification: (businessId, status) =>
        setData((current) => ({
          ...current,
          verification: { ...current.verification, [businessId]: status },
        })),
      registerEvent: (eventId) =>
        setData((current) => ({
          ...current,
          registrations: current.registrations.includes(eventId)
            ? current.registrations
            : [...current.registrations, eventId],
        })),
      confirmAppointment: (appointmentId) =>
        setData((current) => ({
          ...current,
          appointments: current.appointments.map((item) =>
            item.id === appointmentId ? { ...item, status: "confirmed" } : item,
          ),
        })),
      requestAppointment: (businessId, purpose) => {
        const existing = data.appointments.find(
          (item) => item.businessId === businessId && item.actorId === data.actorId && item.eventId === "mombasa-2026",
        );
        if (existing) return null;
        const id = `apt-${Date.now()}`;
        const appointment: Appointment = {
          id,
          eventId: "mombasa-2026",
          businessId,
          actorId: data.actorId,
          slot: "Slot to be confirmed in Hall",
          purpose: purpose.trim(),
          status: "requested",
        };
        setData((current) => ({ ...current, appointments: [appointment, ...current.appointments] }));
        return id;
      },
      addFeedback: (input) =>
        setData((current) => ({
          ...current,
          feedback: [
            {
              id: `fb-${Date.now()}`,
              eventId: input.eventId,
              stakeholder: input.stakeholder,
              day: input.day,
              text: input.text.trim(),
            },
            ...current.feedback,
          ],
        })),
      addBrief: (text) =>
        setData((current) => ({
          ...current,
          briefs: [
            {
              id: `brief-${Date.now()}`,
              actorId: current.actorId,
              text: text.trim(),
              createdAt: "21 Oct 2026",
            },
            ...current.briefs,
          ],
        })),
      updatePatch: (patch) =>
        setData((current) => ({
          ...current,
          patch: {
            ...current.patch,
            ...patch,
            certifications: patch.certifications
              ? { ...current.patch.certifications, ...patch.certifications }
              : current.patch.certifications,
            documents: patch.documents
              ? { ...current.patch.documents, ...patch.documents }
              : current.patch.documents,
          },
        })),
      setCertification: (name, status) =>
        setData((current) => ({
          ...current,
          patch: {
            ...current.patch,
            certifications: { ...current.patch.certifications, [name]: status },
          },
        })),
      setDocument: (name, status) =>
        setData((current) => ({
          ...current,
          patch: {
            ...current.patch,
            documents: { ...current.patch.documents, [name]: status },
          },
        })),
      requestMentor: (mentorId) =>
        setData((current) => ({
          ...current,
          mentorRequests: current.mentorRequests.includes(mentorId)
            ? current.mentorRequests
            : [...current.mentorRequests, mentorId],
        })),
      addToCart: (productId, quantity) => {
        const listing = findListing(presented, productId);
        if (!listing) return;
        const qty = Math.max(listing.product.minOrder, quantity ?? listing.product.minOrder);
        setData((current) => {
          const existing = current.cart.find((line) => line.productId === productId);
          return {
            ...current,
            cart: existing
              ? current.cart.map((line) =>
                  line.productId === productId ? { ...line, quantity: line.quantity + qty } : line,
                )
              : [...current.cart, { productId, quantity: qty }],
          };
        });
      },
      setCartQty: (productId, quantity) =>
        setData((current) => ({
          ...current,
          cart:
            quantity <= 0
              ? current.cart.filter((line) => line.productId !== productId)
              : current.cart.map((line) => (line.productId === productId ? { ...line, quantity } : line)),
        })),
      placeOrder: () => {
        if (data.role !== "market" || data.cart.length === 0) return false;
        const groups = new Map<string, ShopOrder["lines"]>();
        data.cart.forEach((line) => {
          const listing = findListing(presented, line.productId);
          if (!listing) return;
          const bucket = groups.get(listing.business.id) ?? [];
          bucket.push({
            productId: listing.product.id,
            name: listing.product.name,
            quantity: line.quantity,
            unit: listing.product.unit,
            unitPrice: listing.product.price,
          });
          groups.set(listing.business.id, bucket);
        });
        const stamp = Date.now();
        const created: ShopOrder[] = [...groups.entries()].map(([businessId, lines], index) => ({
          id: `ord-${stamp}-${index}`,
          number: `SKO-${String(stamp).slice(-6)}-${index + 1}`,
          actorId: data.actorId,
          businessId,
          createdAt: "21 Oct 2026",
          status: "placed",
          lines,
        }));
        setData((current) => ({ ...current, orders: [...created, ...current.orders], cart: [] }));
        return true;
      },
      advanceOrder: (orderId) =>
        setData((current) => ({
          ...current,
          orders: current.orders.map((order) => {
            if (order.id !== orderId || order.status === "shipped") return order;
            const allowed = current.role === "admin" || (current.role === "business" && order.businessId === SESSION_BUSINESS_ID);
            if (!allowed) return order;
            const next = ORDER_FLOW[ORDER_FLOW.indexOf(order.status) + 1] as OrderStatus;
            return { ...order, status: next };
          }),
        })),
      setPrice: (productId, price) =>
        setData((current) => ({
          ...current,
          patch: {
            ...current.patch,
            prices: { ...current.patch.prices, [productId]: price },
          },
        })),
    };
  }, [data, hydrated]);

  return <SokoContext.Provider value={value}>{children}</SokoContext.Provider>;
}

export function useSoko(): SokoContextValue {
  const context = useContext(SokoContext);
  if (!context) throw new Error("useSoko must be used within Providers");
  return context;
}

