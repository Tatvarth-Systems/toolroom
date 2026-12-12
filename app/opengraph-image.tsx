import { ogSize, renderOgImage } from "@/lib/og";
import { siteConfig } from "@/lib/site-config";

export const alt = `${siteConfig.name}: free tools that run in your browser`;
export const size = ogSize;
export const contentType = "image/png";

/** Default share image for every page without its own. */
const Image = () =>
  renderOgImage({
    title: "Free tools that run in your browser.",
    subtitle:
      "No sign-ups, no uploads, no limits. Your data never leaves your device.",
  });

export default Image;
