import type { ComponentProps } from "react";

import { contactMailto, siteConfig } from "@/lib/site-config";

type MailLinkProps = Omit<ComponentProps<"a">, "href"> & {
  /** Prefilled subject line; omit for a plain mailto link. */
  subject?: string;
};

/** Mailto link to the ToolRoom inbox; shows the address when no children are given. */
export const MailLink = ({ subject, children, ...props }: MailLinkProps) => (
  // eslint-disable-next-line no-restricted-syntax -- mailto links open the mail app, not a page.
  <a
    href={
      subject ? contactMailto(subject) : `mailto:${siteConfig.contactEmail}`
    }
    {...props}
  >
    {children ?? siteConfig.contactEmail}
  </a>
);
