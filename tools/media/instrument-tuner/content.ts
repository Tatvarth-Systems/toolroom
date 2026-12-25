import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose your instrument.",
    "Turn on the microphone and allow it.",
    "Play one string and let it ring.",
    "Turn the peg until the marker is in the middle and turns green.",
    "Go through all strings, then check them once more.",
  ],
  sections: [
    {
      heading: "Tuning step by step",
      paragraphs: [
        "Pluck the string gently near the middle and mute the others with your hand. The large letter names the string that is meant, and the text says whether to tighten or to loosen it. Always come from below: if a string is too high, loosen it past the mark and tighten it again. That way the peg holds better.",
        "New strings stretch and sink for some days. And because every string pulls on the neck, the first one is often a little off again when you reach the last. A second round fixes that.",
      ],
    },
    {
      heading: "Strings and their notes",
      paragraphs: [
        "The notes run from the thickest string to the thinnest, except on ukulele and banjo, where the order follows the way they are strung.",
      ],
      table: {
        caption: "Usual tunings",
        head: ["Instrument", "Notes"],
        rows: [
          ["Guitar", "E2 A2 D3 G3 B3 E4"],
          ["Guitar, drop D", "D2 A2 D3 G3 B3 E4"],
          ["Bass", "E1 A1 D2 G2"],
          ["Ukulele", "G4 C4 E4 A4"],
          ["Violin, mandolin", "G3 D4 A4 E5"],
          ["Viola", "C3 G3 D4 A4"],
          ["Cello", "C2 G2 D3 A3"],
          ["Banjo, open G", "G4 D3 G3 B3 D4"],
        ],
      },
    },
    {
      heading: "Any other instrument",
      paragraphs: [
        "Any instrument names whatever note it hears, from the low B of a bass to the top of a piano. It suits wind instruments, singing and unusual tunings. The number behind the letter is the octave: A4 is the A above middle C.",
        "A cent is a hundredth of the step from one fret to the next. Within 5 cents the marker turns green. Hardly anyone hears a smaller difference on a single string.",
      ],
    },
    {
      heading: "If it jumps or hears nothing",
      paragraphs: [
        "Hold the device close to the instrument and turn off music and fans. The page switches off the browser's noise filter, because that takes long notes for noise. An electric guitar without an amplifier is quiet, so go very near. Strings can also be tuned by ear: press a note to hear it and match your string. The [Tone Generator](/tools/tone-generator) plays any other pitch.",
      ],
    },
  ],
  useCases: [
    "Tuning a guitar before practice.",
    "Setting up a child's ukulele or violin.",
    "Changing to drop D for one song.",
    "Checking whether a long flute note stays on pitch.",
  ],
  faq: [
    {
      question: "Does it work for an electric guitar?",
      answer:
        "Yes. Play it through the amplifier, or hold the phone right beside the strings if it isn't plugged in.",
    },
    {
      question: "What is the setting for the pitch of A4 for?",
      answer:
        "Most music uses 440 Hz. Some orchestras take 442 or 443, and old music is often played at 415. Change it only if you play with others who do.",
    },
    {
      question: "Why does the low string show another octave?",
      answer:
        "Small microphones hear low tones badly. Move closer and pluck softly near the middle of the string. With your instrument chosen, the right string is found more easily.",
    },
    {
      question: "Can I tune a piano with it?",
      answer:
        "You can check single keys. Tuning a whole piano is work for a professional, because its notes are spread slightly wider than the exact numbers.",
    },
    {
      question: "Is the sound of my instrument recorded?",
      answer:
        "No. The page only measures the pitch at this moment. Nothing is recorded or sent.",
    },
  ],
});
