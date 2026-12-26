import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a voice recording, or a video if you need its sound.",
    "Move the player to a spot where someone speaks over the noise.",
    "Press Listen to 10 seconds first.",
    "Turn Strength down if the voice sounds thin or the pauses too empty.",
    "Press Remove noise and save the file.",
  ],
  sections: [
    {
      heading: "What goes and what stays",
      paragraphs: [
        "A small neural network listens to a hundredth of a second at a time and decides which parts of the sound belong to a voice. Those pass, and the rest is turned down. It was trained with speech and many kinds of noise, so you don't have to mark a piece of pure noise first, as older programs ask.",
      ],
      table: {
        caption: "What to expect",
        head: ["Noise", "Result"],
        rows: [
          ["Hiss, fan, air conditioning, hum", "Usually gone"],
          ["Traffic, rain, a computer", "Mostly gone"],
          ["Keyboard, dishes, a dog", "Softer, single sounds may stay"],
          ["Other people talking", "Stays, because it is speech"],
          ["Echo of an empty room", "Stays for the most part"],
        ],
      },
    },
    {
      heading: "Choosing the strength",
      paragraphs: [
        "At 100% pauses become completely silent. That can sound odd, because the room seems to switch off after each sentence. At 95%, where the slider starts, a faint rest of the room stays and hides the changes. For a recording that is mainly noise, a clean voice may be out of reach. Then try 80% and accept some of the noise, which is often easier to follow than a voice full of gaps.",
        "The comparison is quick: play the original at the top, then the ten seconds below it. They start at the same place.",
      ],
    },
    {
      heading: "Not for music",
      paragraphs: [
        "The network knows voices and nothing else. It treats a guitar, a piano or applause as noise and takes them out or tears holes into them. Singing with a band suffers as well. For a quiet or uneven music recording, the [Audio Volume Changer](/tools/audio-volume-changer) is the safer choice.",
      ],
    },
    {
      heading: "Before and after the cleaning",
      paragraphs: [
        "Clean first, then do the rest. Cutting pauses works better without noise, since the [Silence Remover](/tools/silence-remover) can tell them apart more easily. Making a recording louder also makes its noise louder, so that step comes last.",
        "For a video, save the cleaned sound here and put it back with [Add Audio to Video](/tools/add-audio-to-video). Both have the same length, so the lips still match.",
      ],
    },
  ],
  useCases: [
    "Making an interview from a café easier to follow.",
    "Taking the hum of a projector out of a lecture.",
    "Cleaning voice notes before they are typed up.",
    "Saving a podcast episode that was recorded beside a fan.",
  ],
  faq: [
    {
      question: "How do I remove background noise from a recording?",
      answer:
        "Drop the file, listen to ten seconds, then press Remove noise. There is nothing to set up, and no piece of noise to mark.",
    },
    {
      question: "Can it remove another person's voice?",
      answer:
        "No. It tells voices from noise, not one voice from another. A television in the background stays too when someone speaks on it.",
    },
    {
      question: "Why does the voice sound thin or muffled?",
      answer:
        "Where noise and voice cover the same pitch, some of the voice goes with the noise. Turn Strength down to 80 or 70% and compare again.",
    },
    {
      question: "Is my recording sent to an AI service?",
      answer:
        "No. The network is a small file that runs in your browser. The recording never leaves your device, which matters for interviews and private notes.",
    },
    {
      question: "How long does it take?",
      answer:
        "That depends on your device and on the recording. Stereo takes about twice as long as mono. The bar shows how far it is, and you can cancel at any time.",
    },
    {
      question: "Why is the page a little slower to get ready?",
      answer:
        "It loads the network once, about 3 MB. After that it also works without a connection.",
    },
  ],
});
