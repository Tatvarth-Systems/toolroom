import { Thermometer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "temperature-converter",
  name: "Temperature Converter",
  seoTitle: "Celsius to Fahrenheit Converter with Formula and Chart",
  description:
    "Convert Celsius to Fahrenheit, Fahrenheit to Celsius, Kelvin and Rankine, with the formula worked through for your number. Free, in your browser.",
  tagline: "Switch between Celsius, Fahrenheit and Kelvin and see the working.",
  category: "converters",
  group: "everyday",
  audiences: ["students", "educators", "lab-teams"],
  keywords: [
    "temperature converter",
    "celsius to fahrenheit",
    "fahrenheit to celsius",
    "c to f",
    "f to c",
    "celsius to kelvin",
    "kelvin to celsius",
    "fever temperature in celsius",
    "oven temperature conversion",
  ],
  icon: Thermometer,
  related: [
    "recipe-scaler",
    "weight-converter",
    "volume-converter",
    "length-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
