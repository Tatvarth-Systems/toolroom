import { Lightbulb } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/ui/external-link";
import { MailLink } from "@/components/ui/mail-link";
import { companyLink, siteConfig } from "@/lib/site-config";

/** Invites visitors to request a missing tool, with a quiet pointer to Tatvarth's custom work. */
export const RequestToolCard = ({ placement }: { placement: string }) => (
  <Card className="space-y-3 border-dashed border-border-strong bg-accent-soft/40 p-5">
    <div className="flex items-center gap-2">
      <Lightbulb className="size-4 text-accent-bright" aria-hidden="true" />
      <h2 className="font-sans text-base font-semibold tracking-normal">
        Missing a tool?
      </h2>
    </div>
    <p className="text-sm leading-relaxed text-muted">
      Tell us what would save you time. New tools are added regularly, and
      requests help decide what gets built next.
    </p>
    <MailLink
      subject="Tool request"
      className={buttonVariants({ variant: "secondary", size: "sm" })}
    >
      Request a tool
    </MailLink>
    <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">
      Need something built around your own workflow?{" "}
      <ExternalLink
        href={companyLink(placement)}
        showIcon
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        {siteConfig.companyName} builds custom software
      </ExternalLink>
    </p>
  </Card>
);
