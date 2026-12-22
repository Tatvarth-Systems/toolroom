"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Small labelled text box for an option bar, such as a separator or a prefix. */
export const InlineText = ({
  label,
  value,
  onChange,
  placeholder,
  className,
  title,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Width and other classes for the box. */
  className?: string;
  title?: string;
}) => (
  <label className="flex items-center gap-2 text-sm">
    <span className="text-muted">{label}</span>
    <Input
      value={value}
      placeholder={placeholder}
      title={title}
      onChange={(event) => onChange(event.target.value)}
      className={cn("h-9 w-28 font-mono text-[13px]", className)}
      spellCheck={false}
      autoCapitalize="off"
      autoComplete="off"
    />
  </label>
);
