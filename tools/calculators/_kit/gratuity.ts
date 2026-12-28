/**
 * Gratuity under the Code on Social Security, 2020, in force since 21 November 2025.
 *
 * Section 53 (rate, 26-day month, who qualifies), section 54 and the meaning of wages in section
 * 2(88) were read in the Act; rule 33 (one year for fixed-term staff) in the Social Security
 * (Central) Rules, 2026. The ₹20 lakh cap is the figure in the Labour Ministry's FAQs as reported by
 * two tax writers; no new notification of it was found. Checked on 28 December 2026.
 */
export const GRATUITY_CAP = 2_000_000;

/** Fifteen days' wages for a monthly paid employee. */
export const fifteenDays = (wages: number): number => (wages / 26) * 15;
