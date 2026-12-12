export const siteConfig = {
  name: "ToolRoom",
  legalName: "Tatvarth Systems LLP",
  companyName: "Tatvarth Systems",
  companyUrl: "https://tatvarthsystems.com",
  url: "https://tools.tatvarthsystems.com",
  tagline: "Free browser tools",
  description:
    "Free browser tools. Every tool runs locally in your browser, so your data never leaves your device.",
  locale: "en_IN",
  contactEmail: "contact@tatvarthsystems.com",
  /** Company profiles, used as schema.org `sameAs`. */
  social: {
    linkedin: "https://www.linkedin.com/company/tatvarth-systems/",
  },
  keywords: [
    "browser tools",
    "free online tools",
    "privacy-first tools",
    "client-side tools",
    "Tatvarth Systems",
  ],
  /** Main links in the topbar, from md up; below md they live in the navigation drawer. */
  primaryNav: [
    { title: "Tools", href: "/tools" },
    { title: "Categories", href: "/categories" },
    { title: "About", href: "/about" },
    { title: "Contact", href: "/contact" },
  ],
  /** Directory pages, in the footer's Browse column. */
  browseNav: [
    { title: "All tools", href: "/tools" },
    { title: "Categories", href: "/categories" },
    { title: "Tools by role", href: "/for" },
  ],
  /** Pages about ToolRoom itself, in the footer and the mobile drawer. */
  siteNav: [
    { title: "About", href: "/about" },
    { title: "Contact", href: "/contact" },
  ],
  legalNav: [
    { title: "Privacy", href: "/privacy" },
    { title: "Terms", href: "/terms" },
  ],
  /** Matches `--background` in `app/globals.css` for each color scheme. */
  themeColor: {
    light: "#fafaf9",
    dark: "#0c0a09",
  },
} as const;

export type NavItem = { title: string; href: string };

/** Returns a Tatvarth Systems URL tagged with UTM params so ToolRoom referrals show up in analytics. */
export const companyLink = (placement: string, path = "/"): string => {
  const url = new URL(path, siteConfig.companyUrl);
  url.searchParams.set("utm_source", "toolroom");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_content", placement);
  return url.toString();
};

/** Returns a mailto link to the ToolRoom inbox with a prefilled subject. */
export const contactMailto = (subject: string): string =>
  `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(subject)}`;
