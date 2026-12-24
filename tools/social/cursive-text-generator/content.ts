import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a name or a short line.",
    "Compare bold cursive, fine cursive and the gothic versions.",
    "Press Copy beside your favourite.",
    "Paste it into a bio, a post or a message.",
  ],
  sections: [
    {
      heading: "Script letters that you can paste",
      paragraphs: [
        "A script font needs to be installed, and it is lost as soon as the text leaves your document. The cursive letters on this page aren't a font. They belong to an alphabet that mathematicians use, where a curly `ℒ` stands for something else than a plain L. Because each one is a character in its own right, it keeps its loops in an Instagram bio, a WhatsApp status or a game chat.",
        "Bold cursive is the one most people know from profiles. Its strokes are thick enough to read on a phone. Fine cursive is more elegant, but thin, and its letters come from two places: eleven of them, such as `ℬ`, `ℛ` and `ℯ`, were in Unicode long before the rest. On some devices these few look slightly different from their neighbours. If that bothers you, take the bold version, whose letters all come from one set.",
      ],
    },
    {
      heading: "Gothic, blackletter and Old English",
      paragraphs: [
        "The gothic rows show what mathematicians call Fraktur, after the letters of old German prints. People look for it as Old English or blackletter, and it turns up on tattoos, band logos and newspaper titles. Capitals are ornate and easily confused, so gothic works best with small letters after a single capital: `𝕽𝖔𝖞𝖆𝖑` reads well, while a word in capitals only is a riddle.",
      ],
      table: {
        caption: "Script styles compared",
        head: ["Style", "Looks like", "Best for"],
        rows: [
          ["Bold cursive", "𝓐𝓷𝓪𝔂𝓪", "Names, bios"],
          ["Fine cursive", "𝒜𝓃𝒶𝓎𝒶", "Invitations, quotes"],
          ["Bold gothic", "𝕬𝖓𝖆𝖞𝖆", "Titles, game names"],
          ["Gothic", "𝔄𝔫𝔞𝔶𝔞", "Short words"],
        ],
      },
    },
    {
      heading: "Where cursive fails",
      paragraphs: [
        "Loops cost legibility. A name is fine, a sentence is work, and an address or phone number in cursive is a mistake. Digits have no cursive form in any case. Friends who search for you by name will probably not find a profile that is written only in script, and software that reads aloud may pass over it in silence. Keep the plain name in the name field and use script in the bio.",
        "These letters are also no signature. For a document, [Sign PDF](/tools/sign-pdf) lets you draw one or write it in a handwriting font, and places it on the page. For wall art, invitations or a logo, use a real script font in a design program, where you can adjust the joints between letters. If you want more than script, the [Fancy Text Generator](/tools/fancy-text-generator) shows all styles at once.",
      ],
    },
  ],
  useCases: [
    "People giving their name in a bio a personal touch.",
    "Couples writing a line for a digital invitation.",
    "Players who want a gothic name in a game.",
    "Small brands trying out how a name looks in script.",
  ],
  faq: [
    {
      question: "How can I write my name in cursive online?",
      answer:
        "Type it in the box above. You see it in cursive and gothic letters right away, and Copy puts the chosen version on your clipboard.",
    },
    {
      question: "Why do some letters look different in fine cursive?",
      answer:
        "Eleven script letters were added to Unicode earlier than the others and sit in another place. Some fonts draw them in a slightly different style. Bold cursive doesn't have this problem.",
    },
    {
      question: "Can I download it as a font?",
      answer:
        "No. These are characters to copy, not a font file. To write whole documents in script, install a script font on your computer.",
    },
    {
      question: "Can I write Hindi or accented names in cursive?",
      answer:
        "Only the letters A to Z have cursive forms in Unicode. Other letters stay as they are, so a name such as José becomes partly cursive.",
    },
  ],
});
