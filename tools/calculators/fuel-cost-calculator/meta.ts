import { Fuel } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fuel-cost-calculator",
  name: "Fuel Cost Calculator",
  seoTitle: "Fuel Cost Calculator for Trips: Petrol, CNG and Electric",
  description:
    "Work out the fuel cost of a trip from distance, mileage and price, add tolls and split it between passengers. For petrol, diesel, CNG and electric cars.",
  tagline: "Find out what a drive will cost, and each person's share.",
  category: "calculators",
  group: "everyday",
  audiences: ["students", "small-business"],
  keywords: [
    "fuel cost calculator",
    "petrol cost calculator",
    "trip cost calculator",
    "mileage cost calculator",
    "cost per km calculator",
    "cng cost calculator",
    "ev charging cost per km",
    "gas cost calculator",
    "commute cost calculator",
  ],
  icon: Fuel,
  related: [
    "fuel-economy-converter",
    "group-expense-calculator",
    "electricity-cost-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
