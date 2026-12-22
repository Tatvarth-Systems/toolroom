import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose your sex and units, then enter your height, weight and age.",
    "Pick the activity level that fits an ordinary week, not your best one.",
    "Read the calories that keep your weight steady, and how much your body uses at rest.",
    "Use the lines below for a slow loss or gain.",
  ],
  sections: [
    {
      heading: "How the estimate is made",
      paragraphs: [
        "First comes your basal metabolic rate, or BMR: the energy your body uses at complete rest to breathe, keep warm and keep the heart going. The calculator uses the Mifflin-St Jeor equation, which studies have found to be closer than the older formulas for most adults.",
        "A woman of 30 who is 160 cm tall and weighs 60 kg has a BMR of about 1,290 kcal. With light activity that is multiplied by 1.375, so she needs about 1,770 kcal a day to stay the same weight.",
      ],
      formula: [
        "Women: 10 × kg + 6.25 × cm − 5 × age − 161",
        "Men: 10 × kg + 6.25 × cm − 5 × age + 5",
      ],
      table: {
        caption: "The same woman at each activity level",
        head: ["Activity", "Multiply by", "Calories a day"],
        rows: [
          ["Mostly sitting", "1.2", "1,550"],
          ["Lightly active", "1.375", "1,770"],
          ["Moderately active", "1.55", "2,000"],
          ["Very active", "1.725", "2,220"],
          ["Extremely active", "1.9", "2,450"],
        ],
      },
    },
    {
      heading: "Most people choose too high",
      paragraphs: [
        "Three gym sessions don't cancel out a week at a desk. If you are unsure, take the lower level. The figure is a starting point and can easily be off by 10% either way. Eat at that level for two or three weeks and weigh yourself on a few mornings each week. If your weight stays level, you have found your number. If not, adjust by 100 to 200 kcal.",
      ],
    },
    {
      heading: "Losing or gaining weight",
      paragraphs: [
        "A kilogram of body fat holds roughly 7,700 kcal. Eating 275 kcal less than you use each day comes to about a quarter of a kilogram a week, and 550 less to about half a kilogram. Loss usually slows with time, because a lighter body needs less, so work it out again after every few kilograms.",
        "Slow changes are easier to keep up. This page doesn't show plans under 1,200 kcal a day for women or 1,500 for men, or any weight loss for someone who is already underweight. Eating that little should be done only with a doctor's help.",
      ],
    },
    {
      heading: "Calories aren't the whole story",
      paragraphs: [
        "The food matters as much as the number. Enough protein, such as dal, eggs, curd, fish or paneer, helps to keep muscle while you lose weight, and vegetables and whole grains keep you full. The calories on food labels are kilocalories, written kcal, the same unit as here.",
        "The estimate is for adults. It isn't for pregnancy or breastfeeding, or for anyone with an eating disorder or a condition such as diabetes. In those cases ask a doctor or a dietitian.",
      ],
    },
  ],
  useCases: [
    "Finding how much to eat to keep your weight.",
    "Setting a modest target for losing weight.",
    "Planning meals for building muscle.",
    "Seeing how much activity changes what you need.",
  ],
  faq: [
    {
      question: "What is the difference between BMR and TDEE?",
      answer:
        "BMR is what your body uses at rest. TDEE, or total daily energy expenditure, adds movement and exercise, and is the figure to eat by.",
    },
    {
      question: "How many calories should I eat to lose weight?",
      answer:
        "Take about 275 to 550 kcal off your daily need, for a loss of roughly 0.25 to 0.5 kg a week.",
    },
    {
      question: "Why do men and women get different results?",
      answer:
        "At the same weight, men usually have more muscle, which uses more energy. The equation differs by 166 kcal.",
    },
    {
      question: "Should I eat back the calories I burn in exercise?",
      answer:
        "Not if your exercise is already part of the activity level you picked. It would be counted twice.",
    },
    {
      question: "How accurate is it?",
      answer:
        "For most healthy adults the resting figure is within about 10% of a laboratory test. It is less exact for very muscular people and for people with obesity.",
    },
  ],
});
