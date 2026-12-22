import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste text to turn it into Morse, or paste dots and dashes to read them; Detect picks the direction for you.",
    "Set the speed in words per minute, and choose wider gaps if you are learning to copy by ear.",
    "Press Play sound to hear it, or Download .wav to keep it as an audio file.",
    "Copy or download the translation, and open the Morse code chart for a quick reference.",
  ],
  sections: [
    {
      heading: "How Morse is written here",
      paragraphs: [
        "Each letter becomes its dots and dashes, letters are separated by a single space and words by a slash, which is the most common way to write Morse in text. New lines stay as new lines. The table follows the international standard (ITU-R M.1677), so `SOS` is `... --- ...` and the full stop is `.-.-.-`. A few widely used extras, such as the exclamation mark and ampersand, are included even though the standard leaves them out.",
        "Reading Morse is forgiving. Words can be split with `/`, `|` or three or more spaces, and the middle dot `·`, bullet `•`, underscore and the long dash characters that phones and word processors swap in are all understood. A code that matches nothing shows as `�` and is listed in the summary, so a typo is easy to find. Accented letters without a code of their own, such as `à`, are sent as their plain letter; letters from other scripts are listed as having no Morse code.",
      ],
      table: {
        caption: "Examples",
        head: ["Text", "Morse"],
        rows: [
          ["`SOS`", "`... --- ...`"],
          ["`HELLO WORLD`", "`.... . .-.. .-.. --- / .-- --- .-. .-.. -..`"],
          ["`73`", "`--... ...--`"],
          ["`@`", "`.--.-.`"],
        ],
      },
    },
    {
      heading: "Hear it, and get the timing right",
      paragraphs: [
        "Play sound makes the tones in your browser with the Web Audio API, and Download .wav saves exactly the same sound as a file you can play anywhere or add to a video. Speed uses the standard PARIS timing: a dot is one unit, a dash three, the gap inside a letter one, between letters three and between words seven, with 20 words per minute meaning a dot lasts 60 milliseconds. Tones fade in and out over a few milliseconds so they don't click.",
        "Wider gaps uses Farnsworth spacing, the method most courses use: each letter is sent at full speed so it keeps its rhythm, but the pauses between letters and words are stretched to half the speed. You learn the sound of a whole letter instead of counting dots, then close the gaps as you get faster. Choose a tone between 500 and 800 Hz; most operators find around 600 Hz easiest to listen to for a long time.",
      ],
    },
    {
      heading: "Where else Morse turns up",
      paragraphs: [
        "Morse is still used by amateur radio operators, in aviation and marine navigation beacons that identify themselves in Morse, and in puzzles, escape rooms and geocaching. To spell something clearly by voice instead, use the [NATO Phonetic Alphabet](/tools/nato-phonetic-alphabet) tool. For other ways of writing text as code, try [Text to Binary](/tools/text-to-binary). Everything here runs on your device; nothing you type is sent anywhere.",
      ],
    },
  ],
  useCases: [
    "Learning Morse code by ear with slow spacing and a steady tone.",
    "Solving or writing Morse puzzles for escape rooms, treasure hunts and classes.",
    "Making a Morse sound clip for a video, game or school project.",
    "Checking a radio or beacon identifier written in dots and dashes.",
  ],
  faq: [
    {
      question: "How do I write spaces between words in Morse?",
      answer:
        "Separate letters with one space and words with a slash, as in `.... .. / - .... . .-. .`. When reading, three or more spaces or a | also count as a word break.",
    },
    {
      question: "What does words per minute mean for Morse?",
      answer:
        "It is based on the word PARIS, which is exactly 50 units long. At 20 wpm, PARIS is sent 20 times a minute, so one dot lasts 60 milliseconds.",
    },
    {
      question: "Can I save the Morse as an audio file?",
      answer:
        "Yes. Download .wav saves the sound at your chosen speed, gaps and tone. It is made in your browser, so the text never leaves your device.",
    },
    {
      question: "Why does a code show as a question mark symbol?",
      answer:
        "That pattern of dots and dashes isn't a letter, number or sign in the Morse table, often because two letters ran together without a space. The summary lists each code it couldn't read.",
    },
  ],
});
