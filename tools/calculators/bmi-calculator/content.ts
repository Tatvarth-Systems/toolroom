import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose cm and kg, or feet and pounds.",
    "Enter your height and weight.",
    "Choose which ranges to compare with: South Asian, or the international ones from the WHO.",
    "Read your BMI, the band it falls in and the healthy weight range for your height.",
  ],
  sections: [
    {
      heading: "What BMI measures",
      paragraphs: [
        "Body mass index compares weight with height. Divide your weight in kilograms by your height in metres, twice. Someone who is 170 cm tall and weighs 68 kg has a BMI of 68 ÷ 1.7 ÷ 1.7, which is 23.5.",
      ],
      formula: ["BMI = Weight in kg ÷ (Height in m)²"],
    },
    {
      heading: "Why there are two sets of ranges",
      paragraphs: [
        "People from South Asia tend to carry more body fat, especially around the waist, than Europeans with the same BMI. Diabetes and heart disease also begin at a lower BMI. In 2009 a group of Indian experts therefore set lower limits, with overweight from 23 and obesity from 25. The international limits are 25 and 30. For underweight, both columns use the WHO's 18.5.",
        "So a BMI of 23.5 is overweight by the Indian ranges and healthy by the international ones. If your family comes from India, Pakistan, Bangladesh, Sri Lanka or Nepal, the lower limits are the better guide.",
        "In 2025 Indian specialists proposed going further. They count a BMI above 23 as the first stage of obesity, and look at the waist and at related illness for the second. This page keeps the 2009 bands, so ask your doctor which ones they use.",
      ],
      table: {
        caption: "Adult BMI ranges",
        head: ["Band", "South Asian", "International (WHO)"],
        rows: [
          ["Underweight", "Below 18.5", "Below 18.5"],
          ["Healthy weight", "18.5 to 22.9", "18.5 to 24.9"],
          ["Overweight", "23 to 24.9", "25 to 29.9"],
          ["Obesity", "25 or more", "30 or more"],
        ],
      },
    },
    {
      heading: "Healthy weight by height",
      paragraphs: [
        "The table uses the South Asian ranges. It is the same for men and women. Healthy weight is a range and not one ideal number, so being near either end is fine.",
      ],
      table: {
        caption: "Weight for a BMI of 18.5 to 22.9",
        head: ["Height", "Healthy weight"],
        rows: [
          ["150 cm (4 ft 11 in)", "41.6 to 51.5 kg"],
          ["160 cm (5 ft 3 in)", "47.4 to 58.6 kg"],
          ["170 cm (5 ft 7 in)", "53.5 to 66.2 kg"],
          ["180 cm (5 ft 11 in)", "59.9 to 74.2 kg"],
        ],
      },
    },
    {
      heading: "What it can't tell you",
      paragraphs: [
        "BMI doesn't know muscle from fat, so a trained athlete can be placed in the overweight band while perfectly healthy. In older people who have lost muscle it can look better than it should. It also says nothing about where fat sits, and fat around the waist matters most. Measuring your waist as well gives a fuller picture.",
        "These ranges are for adults. Children and teenagers need charts for their age and sex, and BMI isn't meant for use in pregnancy. If your result worries you, or you have an illness, talk to a doctor. One number is a reason to ask, not a verdict.",
      ],
    },
  ],
  useCases: [
    "A quick check before a health screening.",
    "Finding a sensible target weight for your height.",
    "Understanding a BMI figure on a medical report.",
    "Comparing Indian and international ranges.",
  ],
  faq: [
    {
      question: "What is a normal BMI for Indians?",
      answer:
        "18.5 to 22.9 for adults. The upper limit comes from Indian guidelines and the lower one from the WHO. The international range goes up to 24.9.",
    },
    {
      question: "Is BMI different for men and women?",
      answer:
        "The formula and the ranges are the same. At the same BMI women usually have more body fat, which is one of its limits.",
    },
    {
      question: "What should I weigh at 5 feet 7 inches?",
      answer:
        "About 53.5 to 66 kg by the South Asian ranges, or up to about 72 kg by the international ones.",
    },
    {
      question: "Can I use it for my child?",
      answer:
        "No. For anyone under 18, a doctor compares BMI with growth charts for the child's age and sex.",
    },
    {
      question: "Is my weight stored?",
      answer:
        "No. The sum is done on your device and nothing is saved or sent.",
    },
  ],
});
