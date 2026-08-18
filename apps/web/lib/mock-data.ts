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

export const FEATURED_CARS: PublicCarDto[] = [
  {
    id: "car_1",
    brand: "Toyota",
    model: "Corolla",
    year: 2023,
    pricePerDay: "450",
    transmission: "AUTOMATIC",
    fuelType: "PETROL",
    seats: 5,
    airConditioning: true,
    availability: {
      available: true,
      availableFrom: null,
    },
    images: [],
  },
  {
    id: "car_2",
    brand: "Dacia",
    model: "Logan",
    year: 2022,
    pricePerDay: "300",
    transmission: "MANUAL",
    fuelType: "PETROL",
    seats: 5,
    airConditioning: true,
    availability: {
      available: true,
      availableFrom: null,
    },
    images: [],
  },
  {
    id: "car_3",
    brand: "Hyundai",
    model: "Tucson",
    year: 2023,
    pricePerDay: "650",
    transmission: "AUTOMATIC",
    fuelType: "DIESEL",
    seats: 5,
    airConditioning: true,
    availability: {
      available: true,
      availableFrom: null,
    },
    images: [],
  },
  {
    id: "car_4",
    brand: "Toyota",
    model: "Corolla",
    year: 2023,
    pricePerDay: "450",
    transmission: "AUTOMATIC",
    fuelType: "PETROL",
    seats: 5,
    airConditioning: true,
    availability: {
      available: true,
      availableFrom: null,
    },
    images: [],
  },
  {
    id: "car_5",
    brand: "Dacia",
    model: "Logan",
    year: 2022,
    pricePerDay: "300",
    transmission: "MANUAL",
    fuelType: "PETROL",
    seats: 5,
    airConditioning: true,
    availability: {
      available: true,
      availableFrom: null,
    },
    images: [],
  },
  {
    id: "car_6",
    brand: "Hyundai",
    model: "Tucson",
    year: 2023,
    pricePerDay: "650",
    transmission: "AUTOMATIC",
    fuelType: "DIESEL",
    seats: 5,
    airConditioning: true,
    availability: {
      available: true,
      availableFrom: null,
    },
    images: [],
  },
];


