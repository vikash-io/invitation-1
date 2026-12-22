import type { GalleryPhoto } from "./gallery";

export const labels = {
  hero: "Hero",
  story: "Our story",
  gallery: "Gallery",
  events: "Events & schedule",
  venue: "Venue & map",
  travel: "Travel & stay",
  faq: "FAQ",
  rsvp: "RSVP",
};
export type Kind = keyof typeof labels;
export const kinds = Object.keys(labels) as Kind[];
export type EventItem = {
  clientKey?: string;
  id: string;
  title: string;
  event_date: string;
  start_time: string;
  venue: string;
};
export const themes = {
  lantern_castle: "Lantern Castle",
  lantern_lake: "Lantern Night",
  marigold_glow: "Marigold Glow",
  divine: "Divine Temple",
  temple: "Temple Lights",
  church: "Chapel at Dusk",
  rose: "Wild rose",
  sage: "Olive grove",
  blue: "Coastal blue",
  moon: "Moonlit Palace",
  lotus: "Lotus Lake",
  marigold: "Marigold Court",
  storybook: "Once Upon Us",
  rosewater: "Rosewater",
};
export type Draft = {
  id: string;
  revision: number;
  partner_one: string;
  partner_two: string;
  city: string;
  event_date: string;
  expires_at: string;
  slug: string;
  theme: keyof typeof themes;
  sections: { type: Kind; enabled: boolean }[];
  captions?: string[];
  rosewater?: {
    verse?: string;
    citation?: string;
    familyOne?: string;
    familyTwo?: string;
  };
  serviceOrder?: string;
  photoLayout?: GalleryPhoto[];
  story: string;
  events: EventItem[];
  venue: string;
  address: string;
  map: string;
  travel: string;
  faq: { question: string; answer: string }[];
  rsvp: string;
};
export function blank(): Draft {
  return {
    id: "",
    revision: 0,
    partner_one: "",
    partner_two: "",
    city: "",
    event_date: "",
    expires_at: "",
    slug: "",
    theme: "rose",
    sections: kinds.map((type) => ({ type, enabled: true })),
    story: "",
    events: [],
    venue: "",
    address: "",
    map: "",
    travel: "",
    faq: [],
    rsvp: "We would love to celebrate with you.",
  };
}
export function safeLink(value: string) {
  try {
    const url = new URL(value);
    return (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
