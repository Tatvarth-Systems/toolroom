import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Set the volume of your device low, then move the slider here to about 30%.",
    "Press Left, Both and Right. Listen for the side and for the number of notes.",
    "Play sound A and sound B and compare them.",
    "Play the sweep and mark the pitch where you begin or stop hearing it.",
  ],
  sections: [
    {
      heading: "Left and right",
      paragraphs: [
        "Left plays one note, Right plays two and Both plays three. That way you can tell the signals apart even if the sides are swapped. This happens more often than you'd think: headphones worn the wrong way round, cables in the wrong socket, or two speakers that changed places after cleaning.",
      ],
      table: {
        caption: "What you hear and what it means",
        head: ["You hear", "Likely cause"],
        rows: [
          ["One note on the right", "Sides are swapped"],
          ["Both signals on both sides", "The device plays mono"],
          [
            "Nothing on one side",
            "Loose plug, dirt, or the balance is turned to one side",
          ],
          ["Crackling when the cable moves", "Broken cable or worn socket"],
        ],
      },
    },
    {
      heading: "Speakers that work against each other",
      paragraphs: [
        "If plus and minus are swapped at one speaker, one cone moves out while the other moves in. Deep sounds then cancel each other. Music seems thin, and nobody can say why.",
        "Sound A is the same on both sides, sound B is turned upside down on one of them. With correct wiring A is fuller and seems to come from the middle. If B is the fuller one, swap the two wires at one speaker only. Sit at the same distance from both. On a phone or a single Bluetooth speaker the two sides are mixed, and B may vanish almost completely. That is not a fault.",
      ],
    },
    {
      heading: "How deep and how high",
      paragraphs: [
        "The sweep runs from 20 Hz to 20 kHz in 30 seconds, and every octave takes the same time. Laptops and phones usually start somewhere between 150 and 400 Hz, large speakers between 40 and 60. If something buzzes at one point, press Mark this pitch and play that spot again with the [tone generator](/tools/tone-generator).",
        "At the top it is mostly your own ears. Children often hear beyond 16 kHz, many adults stop between 12 and 15 kHz. Never turn up the volume to hear more, because the next pitch may be loud.",
      ],
    },
    {
      heading: "No sound at all?",
      paragraphs: [
        "Go from the easy to the hard. Is the volume up, and is the tab muted? Does the sound go to another device, such as a television or headphones in a drawer? On an iPhone the switch for silent mode also mutes web pages. Then try another plug, another cable and another program. If only one program is silent, look at its own settings.",
      ],
    },
  ],
  useCases: [
    "Checking new headphones for left and right.",
    "Setting up the speakers in a classroom or a meeting room.",
    "Finding out why a stereo sounds thin after moving house.",
    "Making sure that you'll hear others before an online interview.",
  ],
  faq: [
    {
      question: "Can loud tests damage my speakers?",
      answer:
        "At normal volume, no. Long, loud and very deep tones can hurt small speakers and all ears. Begin low and raise the volume only as far as you'd set it for music.",
    },
    {
      question: "Does it test surround sound?",
      answer:
        "No. Browsers play two channels reliably, so only left and right are tested. The settings of the system usually have a test for each speaker of a surround set.",
    },
    {
      question: "Why is there a delay with my Bluetooth headphones?",
      answer:
        "Bluetooth packs and unpacks the sound, which often takes 0.1 to 0.3 seconds. It's normal and no sign of a defect.",
    },
    {
      question: "Is this a hearing test?",
      answer:
        "No. Nobody knows how loud your device really plays, so the result says nothing certain about your ears. Ask a doctor or an audiologist if you notice a change.",
    },
    {
      question: "Why do both earphones play the same?",
      answer:
        "The setting for mono sound may be on. Phones and computers have it under accessibility, for people who hear with one ear.",
    },
  ],
});
