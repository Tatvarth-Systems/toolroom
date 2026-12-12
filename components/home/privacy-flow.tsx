import Link from "next/link";
import {
  ArrowRight,
  CloudOff,
  Cpu,
  MonitorSmartphone,
  type LucideIcon,
} from "lucide-react";

const steps: readonly { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: MonitorSmartphone,
    title: "You open a tool",
    body: "The page loads once, like any website. No account, no sign-up, nothing to install.",
  },
  {
    icon: Cpu,
    title: "It works on your device",
    body: "What you type, paste or open is processed by your own browser, on your laptop or phone.",
  },
  {
    icon: CloudOff,
    title: "Nothing is sent back",
    body: "Your text and files never reach our servers, so there is nothing of yours on our side to leak.",
  },
];

const checkSteps = [
  "Open your browser's developer tools",
  "Select the Network tab",
  "Use any tool: nothing you enter is sent",
] as const;

/** Explains, as a three-step flow, why nothing you give a ToolRoom tool leaves your device, and how to check. */
export const PrivacyFlow = () => (
  <section
    aria-labelledby="privacy"
    className="overflow-hidden rounded-card border border-border bg-surface"
  >
    <div className="space-y-8 p-6 sm:p-8">
      <div className="max-w-2xl space-y-2">
        <h2 id="privacy" className="text-xl font-semibold sm:text-2xl">
          How it stays private
        </h2>
        <p className="leading-relaxed text-muted">
          Most online tools upload what you give them and send back a result.
          ToolRoom tools do the work inside your browser instead, so contracts,
          client data, API keys and personal photos stay where they are.
        </p>
      </div>
      <ol className="grid gap-6 sm:grid-cols-3 sm:gap-4">
        {steps.map(({ icon: Icon, title, body }, index) => (
          <li key={title} className="relative space-y-3 sm:pr-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-accent-soft text-accent">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {/* Dashed connector to the next step, like a cut line on a template. */}
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden h-px flex-1 border-t-2 border-dashed border-border-strong sm:block"
                />
              )}
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold">
                <span className="mr-1.5 font-mono text-xs text-muted">
                  {index + 1}.
                </span>
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
    <div className="flex flex-col gap-4 border-t border-border bg-surface-muted px-6 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
      <div className="space-y-1.5">
        <p className="text-sm font-semibold">Check it yourself</p>
        <ol className="flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted">
          {checkSteps.map((step, index) => (
            <li key={step} className="flex items-center gap-2">
              {index > 0 && (
                <ArrowRight
                  className="size-3.5 shrink-0 text-muted"
                  aria-hidden="true"
                />
              )}
              {step}
            </li>
          ))}
        </ol>
      </div>
      <Link
        href="/about"
        className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
      >
        How ToolRoom works
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  </section>
);
