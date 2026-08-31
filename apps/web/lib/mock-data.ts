import { PublicCarDto } from "./types";

export const MOROCCO_LOCATIONS = [
  "Casablanca",
  "Marrakech",
  "Rabat",
  "Agadir",
  "Tangier",
  "Fes",
  "Essaouira",
  "Oujda",
] as const;

export interface WhyFeature {
  title: string;
  description: string;
}

export const WHY_FEATURES: WhyFeature[] = [
  { title: "Flexible locations", description: "Pick up your car where it works best for your trip." },
  { title: "Transparent pricing", description: "Know the daily rental price before you reserve." },
  { title: "Simple reservations", description: "Choose your car and send your reservation in minutes." },
  { title: "Local service", description: "Get support from a team operating in Morocco." },
];

export interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  { step: "01", title: "Choose your location", description: "Tell us where you want the car." },
  { step: "02", title: "Choose your car", description: "Browse vehicles that fit your trip." },
  { step: "03", title: "Reserve your car", description: "Send your details and wait for confirmation." },
];

