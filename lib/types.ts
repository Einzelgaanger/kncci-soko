export type DocStatus = "verified" | "submitted" | "in_progress" | "not_started" | "missing" | "expired";
export type Market = "domestic" | "europe" | "gulf" | "eac" | "comesa" | "asia" | "no_buyer";
export type SectionType = "identity" | "fact" | "complaint" | "ask";
export type IntroStatus = "requested" | "reviewing" | "awaiting_member" | "introduced" | "continuing" | "closed" | "held";
export type Role = "member" | "buyer" | "investor" | "partner" | "kncci_national" | "kncci_county";

export interface Place {
  id: string;
  name: string;
  level: "county" | "subcounty" | "locality";
  parent: string | null;
  lat?: number;
  lon?: number;
  pcode?: string;
}

export interface Product {
  id: string;
  name: string;
  unit: string | null;
  monthlyVolume: number | null;
  minQty: number | null;
  seasonMonths: number[];
  photos: string[];
}

export interface ChamberDocument {
  type: string;
  status: DocStatus;
  expiry: string | null;
  fileName?: string;
  issuer?: string;
  certificateNumber?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  returnedReason?: string;
}

export interface Investment {
  band: string;
  instrument: string;
  useOfFunds: string;
  stage: string;
}

export interface Member {
  id: string;
  name: string;
  contact: string;
  sector: string;
  placeId: string;
  verified: boolean;
  published: boolean;
  held?: boolean;
  kncciFlag?: "mentoring_route";
  products: Product[];
  documents: ChamberDocument[];
  targetMarkets: Market[];
  exportExperience: string[];
  seekingInvestment: null | Investment;
  mentorshipSought: boolean;
  aggregationOpen: boolean;
  identityChoice?: "bees" | "profile";
}

export interface Counterparty {
  id: string;
  name: string;
  org: string;
  country: string;
  region: string;
  type: "buyer" | "investor" | "partner";
  orgType: string;
  cleared: boolean;
  contact?: string;
  thesis?: { sectors: string[]; ticket: string; instruments: string[] };
  expertise?: string[];
  hoursPerMonth?: number;
}

export interface Requirement {
  id: string;
  counterpartyId: string;
  productFamily: string;
  monthlyVolume: number;
  unit: string;
  certificates: string[];
  market: Market;
  text: string;
  status: "active" | "paused" | "closed";
  showAnonymised: boolean;
  needsColdChain?: boolean;
  months?: string;
}

export interface Section {
  id: string;
  recordingId: string;
  speakerId: string;
  speakerGroup: "member" | "demand";
  type: SectionType;
  activity: string | null;
  industry: string;
  industrySource: "speech" | "profile";
  product: string | null;
  placeId: string;
  placeSource: "speech" | "profile";
  otherPlaceId: string | null;
  market: Market | null;
  issue: string | null;
  ask: string | null;
  fact: { value?: number; unit?: string; note?: string } | null;
  quoteOrig: string;
  quoteEn: string;
  start: number;
  end: number;
  confidence: number;
  linkedSectionId: string | null;
  correctedFrom: Partial<Section> | null;
  reviewed?: boolean;
}

export interface Recording {
  id: string;
  speakerId: string;
  language: string;
  tie: string;
  simulated: boolean;
  consent: { hearing: boolean; quoteByName: boolean; publicClip: boolean };
  status?: string;
  round?: string;
  capturedAt?: string;
}

export interface Stand {
  eventId: string;
  memberId: string;
  hall: string;
  distanceBand: "near" | "middle" | "far";
  contacts3Days?: number;
  sector: string;
  opportunities?: number;
  stand?: string;
}

export interface ChamberEvent {
  id: string;
  name: string;
  dates: string;
  venue: string;
  status: string;
  public?: boolean;
}

export interface UserAccount {
  id: string;
  role: Role;
  memberId?: string;
  counterpartyId?: string;
  county?: string;
  label: string;
}

export interface IntroRequest {
  id: string;
  counterpartyId: string;
  memberIds: string[];
  requirementId?: string;
  purpose: "buy" | "invest" | "partner" | "mentor";
  message: string;
  initiatedBy?: "party" | "chamber";
  sourceSectionId?: string;
  /** Optional origin for pipeline splits; inferred when absent. */
  source?: "assistant" | "investment" | "mentorship" | "voice_ask" | "chamber";
  commitmentHours?: number;
  status: IntroStatus;
  history: { status: IntroStatus; at: string; by: string }[];
  kncciNotes: string[];
  memberAccepted?: Record<string, boolean>;
  memberDeclined?: Record<string, { reason: "capacity" | "timing" | "terms" | "not_my_product" | "other"; at: string }>;
  messageToMember?: string;
  heldFrom?: IntroStatus;
  outcome?: string;
  reports?: Record<string, { result: "talking" | "trade_started" | "not_going_ahead"; at: string }>;
}

export interface UsageEvent {
  id: string;
  at: string;
  actorId: string | null;
  kind: string;
  payload: Record<string, unknown>;
}

export interface Briefing {
  id: string;
  title: string;
  filter: Record<string, string>;
  lines: string[];
  at: string;
  audience?: "chamber" | "members";
}

export interface Disagreement {
  id: string;
  memberId: string;
  kind: string;
  profileValue: string;
  speechValue: string;
  sectionId: string;
  status: "open" | "confirmed";
  resolution?: "speech" | "profile";
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface Enquiry {
  id: string;
  at: string;
  name: string;
  email: string;
  note: string;
  businessId?: string;
  status: "new" | "answered" | "closed";
}

export interface Seed {
  version: number;
  note: string;
  gazetteer: Place[];
  members: Member[];
  counterparties: Counterparty[];
  requirements: Requirement[];
  recordings: Recording[];
  sections: Section[];
  events: ChamberEvent[];
  stands: Stand[];
  issueCodes: string[];
  askCodes: string[];
  lexicon: Record<string, string[]>;
  users: UserAccount[];
  introRequests: IntroRequest[];
  usageEvents: UsageEvent[];
  briefings: Briefing[];
  corrections: unknown[];
  disagreements: Disagreement[];
  enquiries?: Enquiry[];
  shortlists?: Record<string, Record<string, string[]>>;
}
