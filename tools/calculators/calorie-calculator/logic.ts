export type Sex = "female" | "male";

/** Everyday activity levels and the factors usually paired with the Mifflin-St Jeor equation. */
export const ACTIVITIES = [
  {
    value: "1.2",
    label: "Mostly sitting",
    detail: "Desk work, little exercise",
  },
  {
    value: "1.375",
    label: "Lightly active",
    detail: "Exercise 1 to 3 days a week",
  },
  {
    value: "1.55",
    label: "Moderately active",
    detail: "Exercise 3 to 5 days a week",
  },
  {
    value: "1.725",
    label: "Very active",
    detail: "Hard exercise 6 to 7 days a week",
  },
  {
    value: "1.9",
    label: "Extremely active",
    detail: "Physical job and hard training",
  },
] as const;

/** Energy in a kilogram of body fat, the usual rule of thumb, in kcal. */
export const KCAL_PER_KG = 7700;

// Amounts below these shouldn't be suggested without a doctor. They sit inside the
// low-calorie ranges of the NHLBI clinical guidelines: 1,000 to 1,200 for women and 1,200 to 1,600 for men.
export const LOWEST_KCAL: Readonly<Record<Sex, number>> = {
  female: 1200,
  male: 1500,
};

/** Estimates the calories a body uses at complete rest, by the Mifflin-St Jeor equation. */
export const restingCalories = (
  sex: Sex,
  age: number,
  cm: number,
  kg: number,
): number => 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);

/** Finds the daily calories for a weekly change in weight, negative to lose. */
export const caloriesFor = (daily: number, kgPerWeek: number): number =>
  daily + (kgPerWeek * KCAL_PER_KG) / 7;
