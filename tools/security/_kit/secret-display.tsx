import { Fragment, type ReactNode } from "react";

/** Colours digits and symbols so that a random password is easier to read and type. */
const paint = (text: string): ReactNode[] =>
  (text.match(/\p{L}+|\d+|[^\p{L}\d]+/gu) ?? []).map((part, index) => {
    if (/^\d/.test(part))
      return (
        <span key={index} className="text-chart-2">
          {part}
        </span>
      );
    return /^\p{L}/u.test(part) ? (
      <Fragment key={index}>{part}</Fragment>
    ) : (
      <span key={index} className="text-accent">
        {part}
      </span>
    );
  });

/** Large, wrapping display of one generated secret with its buttons below. */
export const SecretDisplay = ({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: ReactNode;
}) => (
  <div className="space-y-4 rounded-card border border-border-strong bg-surface-muted px-5 py-4">
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p
        data-testid="secret"
        className="mt-1 min-h-16 font-mono text-xl leading-8 font-medium wrap-anywhere sm:text-2xl"
      >
        {paint(value)}
      </p>
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);
