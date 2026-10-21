export const SECTORS = [
  "Honey & Apiculture",
  "Horticulture",
  "Coffee & Tea",
  "Textiles & Apparel",
  "Leather",
  "Dairy & Livestock",
  "Spices",
  "Nuts & Oils",
  "Fisheries",
  "Logistics",
] as const;

export type Sector = (typeof SECTORS)[number];

export type HallId = "A" | "B" | "C" | "D" | "E" | "F";
export type CertStatus = "active" | "in-progress" | "not-started";
export type DocStatus = "verified" | "submitted" | "missing";
export type Verification = "verified" | "pending" | "needs-info";
export type InquiryStatus =
  | "new"
  | "introduced"
  | "in-conversation"
  | "progressing"
  | "closed";
export type Role = "business" | "market" | "admin";
export type ActorKind = "buyer" | "investor" | "partner";
export type Stakeholder = "business" | "investor" | "buyer" | "partner";
export type CapacityUnit = "kg" | "pieces" | "litres" | "shipments";
export type Distance = "entrance" | "middle" | "far";

export interface Product {
  id: string;
  name: string;
  summary: string;
  unit: CapacityUnit;
  monthlyCapacity: number;
  minOrder: number;
  season: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
}

export interface Certification {
  name: string;
  status: CertStatus;
  note: string;
}

export interface ChamberDocument {
  name: string;
  status: DocStatus;
}

export interface Business {
  id: string;
  name: string;
  shortName: string;
  county: string;
  town: string;
  sector: Sector;
  hall: HallId;
  founded: number;
  people: string;
  summary: string;
  story: string;
  products: Product[];
  targetMarkets: string[];
  certifications: Certification[];
  documents: ChamberDocument[];
  investment: { seeking: boolean; ticket: string; useOfFunds: string };
  seekingMentor: boolean;
  canMentor: boolean;
  collaboration: string;
  contact: { name: string; role: string };
  verified: Verification;
  memberSince: string;
  views: number;
  uhuru: {
    contacts: number;
    meetings: number;
    opportunities: number;
    distance: Distance;
    legacyHall: HallId;
  };
}

export interface Actor {
  id: string;
  kind: ActorKind;
  org: string;
  person: string;
  role: string;
  country: string;
  summary: string;
  sectors: Sector[];
  markets: string[];
  certifications: string[];
  minMonthly: number | null;
  unit: "kg" | "pieces" | null;
  ticket: string | null;
}

export interface Mentor {
  id: string;
  name: string;
  org: string;
  sectors: Sector[];
  years: number;
  offers: string;
}

export interface Hall {
  id: HallId;
  name: string;
  blurb: string;
}

export interface ChamberEvent {
  id: string;
  name: string;
  venue: string;
  place: string;
  dates: string;
  status: "completed" | "upcoming";
  summary: string;
}

export interface ThreadMessage {
  id: string;
  from: "business" | "market" | "kncci";
  name: string;
  text: string;
  at: string;
}

export interface Inquiry {
  id: string;
  businessId: string;
  actorId: string;
  subject: string;
  status: InquiryStatus;
  createdAt: string;
  thread: ThreadMessage[];
}

export interface Appointment {
  id: string;
  eventId: string;
  businessId: string;
  actorId: string;
  slot: string;
  purpose: string;
  status: "requested" | "confirmed";
}

export interface FeedbackItem {
  id: string;
  eventId: string;
  stakeholder: Stakeholder;
  day: string;
  text: string;
}

export interface BriefRecord {
  id: string;
  actorId: string;
  text: string;
  createdAt: string;
}

export type OrderStatus = "placed" | "confirmed" | "packed" | "shipped";

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface OrderLine {
  productId: string;
  name: string;
  quantity: number;
  unit: CapacityUnit;
  unitPrice: number;
}

export interface ShopOrder {
  id: string;
  number: string;
  actorId: string;
  businessId: string;
  createdAt: string;
  status: OrderStatus;
  lines: OrderLine[];
}

export interface BusinessPatch {
  summary?: string;
  targetMarkets?: string[];
  certifications?: Record<string, CertStatus>;
  documents?: Record<string, DocStatus>;
  prices?: Record<string, number>;
}

export const ORDER_FLOW: OrderStatus[] = ["placed", "confirmed", "packed", "shipped"];

export const MARKETS = [
  "European Union",
  "United Kingdom",
  "United States",
  "Gulf",
  "COMESA",
  "China",
  "Domestic",
] as const;

export const SESSION_BUSINESS_ID = "savanna-gold";

export const INQUIRY_FLOW: InquiryStatus[] = [
  "new",
  "introduced",
  "in-conversation",
  "progressing",
  "closed",
];
