import { PhoneCall } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "nato-phonetic-alphabet",
  name: "NATO Phonetic Alphabet",
  seoTitle: "NATO Phonetic Alphabet Translator: Spell It Out",
  description:
    "Spell names, booking codes and email addresses with the NATO alphabet (Alfa, Bravo, Charlie) for phone calls, or turn code words back into text.",
  tagline: "Spell names, PNRs and email addresses clearly over the phone.",
  category: "text",
  group: "codes-and-scripts",
  audiences: ["small-business", "students", "writers"],
  keywords: [
    "nato phonetic alphabet",
    "phonetic alphabet translator",
    "spell my name phonetically",
    "alfa bravo charlie",
    "icao spelling alphabet",
    "phonetic alphabet for phone calls",
    "nato alphabet chart",
  ],
  icon: PhoneCall,
  related: ["morse-code-translator", "text-to-speech", "case-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
