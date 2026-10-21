import type { ActorKind, DocStatus, InquiryStatus, Verification } from "./types";

export function kindLabel(kind: ActorKind): string {
  if (kind === "buyer") return "International buyer";
  if (kind === "investor") return "Investor";
  return "Business partner";
}

export function verificationLabel(status: Verification): string {
  if (status === "verified") return "Verified member";
  if (status === "pending") return "Pending verification";
  return "Needs information";
}

export function inquiryLabel(status: InquiryStatus): string {
  if (status === "new") return "Awaiting introduction";
  if (status === "introduced") return "Introduced";
  if (status === "in-conversation") return "Continuing off Soko";
  if (status === "progressing") return "Moving toward agreement";
  return "Closed";
}

export function docLabel(status: DocStatus): string {
  if (status === "verified") return "Verified";
  if (status === "submitted") return "Submitted";
  return "Missing";
}

export function num(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function money(value: number): string {
  const [whole, cents] = value.toFixed(2).split(".");
  return `USD ${num(Number(whole))}.${cents}`;
}

const SINGULAR: Record<string, string> = {
  kg: "kg",
  pieces: "piece",
  litres: "litre",
  shipments: "shipment",
};

export function rateUnit(unit: string): string {
  return SINGULAR[unit] ?? unit;
}

export function unitWord(unit: string, quantity: number): string {
  if (Math.abs(quantity) === 1) return rateUnit(unit);
  if (unit === "pieces") return "pieces";
  if (unit === "litres") return "litres";
  if (unit === "shipments") return "shipments";
  return unit;
}

export function orderLabel(status: "placed" | "confirmed" | "packed" | "shipped"): string {
  if (status === "placed") return "Order placed";
  if (status === "confirmed") return "Confirmed by seller";
  if (status === "packed") return "Packed";
  return "Shipped";
}

export function lineTotal(quantity: number, price: number): number {
  return Math.round(quantity * price * 100) / 100;
}

export function formatAmount(value: number, unit: string): string {
  return `${num(value)} ${unit}`;
}

export function distanceLabel(distance: "entrance" | "middle" | "far"): string {
  if (distance === "entrance") return "Near the entrance";
  if (distance === "middle") return "Middle of the floor";
  return "Far from the entrance";
}

export function sentimentLabel(sentiment: "positive" | "mixed" | "concern"): string {
  if (sentiment === "positive") return "Positive";
  if (sentiment === "concern") return "Concern";
  return "Mixed";
}

export function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
