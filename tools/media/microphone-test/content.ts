import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Test my microphone and allow it.",
    "Say a sentence at your normal strength.",
    "Read what the page says about the level.",
    "Record five seconds and listen to yourself.",
    "Choose another microphone if you have several, and compare.",
  ],
  sections: [
    {
      heading: "What the test shows",
      paragraphs: [
        "The line is the wave of your voice, drawn as it arrives. The bar shows how loud it is, and the text above judges the loudest moment of the last three seconds. If the line moves when you speak, the microphone, the cable, the system and the browser all work. Trouble in a call then comes from the settings of that call program.",
      ],
      table: {
        caption: "What the levels mean",
        head: ["Loudest moment", "Meaning"],
        rows: [
          ["Below -65 dB", "Muted, unplugged or the wrong device"],
          ["-65 to -34 dB", "Works, but far too quiet for a call"],
          ["-34 to -1 dB", "Good"],
          ["Above -1 dB", "Too loud, it will crackle"],
        ],
      },
    },
    {
      heading: "When nothing moves",
      paragraphs: [
        "Go through it from the outside to the inside. Is there a mute switch on the headset or the cable? Is the plug fully in? Is the right microphone chosen in the list, or does the browser listen to a webcam at the other end of the desk? Then open the sound settings of your system and see whether the input level is up and whether browsers may use the microphone.",
        "Wireless earphones often stay connected to a phone in the pocket. Switch off Bluetooth there for a moment and try again.",
      ],
    },
    {
      heading: "How others hear you",
      paragraphs: [
        "The bar can't tell whether you sound good. For that, record five seconds and listen with headphones. Do it twice, once with Reduce noise and echo and once without. Calls switch this help on, so with it you hear about what the others hear. A hollow sound means that you are too far away or that the room is bare.",
        "A crackle on loud words means the opposite: lower the input level or sit back a little.",
      ],
    },
    {
      heading: "Next steps",
      paragraphs: [
        "For a longer recording, use the [Voice Recorder](/tools/voice-recorder). To check the other direction, play a tone on the left and the right side with the [Tone Generator](/tools/tone-generator).",
      ],
    },
  ],
  useCases: [
    "Checking the headset five minutes before an interview.",
    "Finding out which of three microphones a browser uses.",
    "Helping a relative whose calls are silent.",
    "Comparing a headset with the microphone in the laptop.",
  ],
  faq: [
    {
      question: "Is my voice recorded or sent?",
      answer:
        "Only the five seconds you start yourself are recorded, and they stay on your device. Everything is gone when you close the page.",
    },
    {
      question: "The test works, but nobody hears me in calls. Why?",
      answer:
        "Then the call program uses another microphone or is muted. Open its sound settings and choose the microphone that worked here.",
    },
    {
      question: "Why is my microphone blocked?",
      answer:
        "At some point the browser was told to refuse it. Press the icon beside the address, allow the microphone for this site and try again.",
    },
    {
      question: "Why do my earphones sound so poor?",
      answer:
        "When a wireless headset uses its microphone, many switch to a mode for calls with less quality. That is normal and ends when the microphone is off.",
    },
  ],
});
