import { MessageSquarePlus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { MailLink } from "@/components/ui/mail-link";
import { cn } from "@/lib/utils";

/** A full-width prompt to request a tool, used where tools are still on the way. */
export const RequestCallout = ({
  title = "Need a tool that isn't here yet?",
  body = "Tell us what you are trying to do. Requests help decide what gets built next.",
  subject = "Tool request",
  className,
}: {
  title?: string;
  body?: string;
  subject?: string;
  className?: string;
}) => (
  <div
    className={cn(
      "flex flex-col gap-4 rounded-card border border-dashed border-border-strong bg-accent-soft/40 p-5 sm:flex-row sm:items-center sm:justify-between",
      className,
    )}
  >
    <div className="space-y-1">
      <h2 className="text-base font-semibold tracking-normal">{title}</h2>
      <p className="text-sm text-muted">{body}</p>
    </div>
    <MailLink
      subject={subject}
      className={buttonVariants({
        variant: "secondary",
        className: "self-start sm:self-auto",
      })}
    >
      <MessageSquarePlus aria-hidden="true" />
      Request a tool
    </MailLink>
  </div>
);
