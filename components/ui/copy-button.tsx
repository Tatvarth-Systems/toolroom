"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button, type ButtonSize, type ButtonVariant } from "./button";

type CopyButtonProps = {
  value: string;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

/** Copies a value to the clipboard and briefly confirms it. */
export const CopyButton = ({
  value,
  label = "Copy",
  variant = "secondary",
  size = "sm",
  className,
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  /** Writes the value to the clipboard and flips the button into its confirmed state. */
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={copy}
      disabled={!value}
      aria-live="polite"
    >
      {copied ? <Check /> : <Copy />}
      {copied ? "Copied" : label}
    </Button>
  );
};
