/** GST rates in force after the September 2025 rate rationalisation, most common first. */
export const GST_RATES = [18, 5, 40, 3, 0.25, 0] as const;

/** Rates that were withdrawn for most goods and services in September 2025; still needed for older invoices. */
export const OLD_GST_RATES = [12, 28] as const;
