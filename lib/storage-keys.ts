// The privacy policy lists every key here, plus the one in lib/theme.ts. It lives in the
// tatvarthsystems-web repo (content/toolroom/privacy.tsx): update it there before adding or changing a key.
export const FAVORITES_KEY = "toolroom-favorites";
export const RECENTS_KEY = "toolroom-recents";
/** Business details kept for the invoice and document tools. Present only while the visitor has saving turned on. */
export const BUSINESS_KEY = "toolroom-business";
/** Start of the key holding each document tool's unfinished draft; the tool's slug follows. */
export const DRAFT_KEY_PREFIX = "toolroom-draft-";
