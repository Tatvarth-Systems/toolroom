// Kept apart from lib/storage.ts (client hooks) so server pages such as /privacy can list them.
export const FAVORITES_KEY = "toolroom-favorites";
export const RECENTS_KEY = "toolroom-recents";
/** Business details kept for the invoice and document tools. Present only while the visitor has saving turned on. */
export const BUSINESS_KEY = "toolroom-business";
/** Start of the key holding each document tool's unfinished draft; the tool's slug follows. */
export const DRAFT_KEY_PREFIX = "toolroom-draft-";
