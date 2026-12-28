/** Texts written for this test. Only signs that every keyboard has. */
const ENGLISH = [
  "The shop at the corner opens at seven, long before the first bus arrives. The owner sweeps the step, puts the bread in the window and turns on the small radio near the till. Most of the people who come in at that hour buy the same thing every day. He knows their names and starts to pack before they ask.",
  "A good plan is short enough to remember. Write down what has to be done this week, choose the three things that matter most, and give each of them a fixed time. The rest can wait. If something new comes up, decide which of the three it replaces. A list that only grows is not a plan, it is a collection of worries.",
  "The train left the city slowly, past yards, bridges and the backs of tall houses. After an hour the fields began. Farmers walked along narrow paths, and children waved from the roof of a school. In the evening the hills turned blue, and the man in the next seat shared his oranges with everybody who was still awake.",
  "When a letter has to be clear, say the main thing first. Then explain why, and say what should happen next. Short sentences help, and so do plain words. Read the text aloud before you send it. If you run out of breath, the sentence is too long, and if you stumble, the reader will stumble as well.",
  "Water is heavier than most people think. One full bucket weighs as much as a small child, and a tank on the roof weighs more than a car. That is why builders ask about it before they plan the house. It is also why a slow leak can do great damage in one summer without making any noise.",
  "My grandmother kept her recipes in an old biscuit tin. They were written on the backs of bills, on calendar pages and on one train ticket. There were no amounts, only words such as a little and enough. It took me years to learn that she measured with her eyes, and that enough was different every day.",
  "Before you buy a used phone, hold it in your hand for ten minutes. Make a call, take a picture, charge it for a moment and look at the screen on a white page. Ask for the bill and check that the number on it matches the phone. A seller who has nothing to hide will be glad to wait.",
  "The library was the coolest place in town. Two fans turned under the high ceiling, and the thick walls kept the noise of the market outside. Students came with their own bottles of water and stayed until the lamps were lit. Nobody spoke, but everybody knew who was going to sit for the examination that year.",
];

const HINDI = [
  "सुबह की पहली बस आने से पहले ही चाय की दुकान खुल जाती है। दुकानदार पानी चढ़ाता है और अखबार मेज पर रख देता है। रोज आने वाले लोग उसे नाम से जानते हैं। वह बिना पूछे बता सकता है कि किसे कम चीनी चाहिए और किसे अदरक वाली चाय।",
  "अच्छा काम धीरे धीरे बनता है। हर दिन थोड़ा समय निकाल कर अभ्यास करने से हाथ अपने आप सही जगह पहुंचने लगते हैं। पहले शुद्ध लिखने पर ध्यान दो, गति बाद में आती है। जो जल्दी में लिखता है, उसे बार बार पीछे लौटना पड़ता है।",
  "गांव के बीच में एक पुराना कुआं है। गर्मी के दिनों में बच्चे उसके पास वाले पेड़ के नीचे खेलते हैं। शाम को बड़े लोग वहीं बैठ कर खेत, मौसम और बाजार की बातें करते हैं। अब हर घर में नल है, लेकिन मिलने की जगह वही है।",
  "रेल की खिड़की से देश बहुत बड़ा दिखाई देता है। कभी नदी आती है, कभी पहाड़, और कभी मीलों तक खेत। हर स्टेशन पर खाने की खुशबू बदल जाती है और बोली भी। सफर लंबा हो तो अनजान लोग भी अपने जैसे लगने लगते हैं।",
];

export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
  { value: "own", label: "Own text" },
] as const;
export type Language = (typeof LANGUAGES)[number]["value"];

export const TEXTS: Record<"en" | "hi", readonly string[]> = {
  en: ENGLISH,
  hi: HINDI,
};
