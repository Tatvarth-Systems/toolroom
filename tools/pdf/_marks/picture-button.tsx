import type { ReactNode } from "react";
import { ImagePlus } from "lucide-react";

import { buttonVariants, type ButtonVariant } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Button that asks for a picture from the device. */
export const PictureButton = ({
  children,
  onFile,
  variant = "secondary",
  className,
}: {
  children: ReactNode;
  onFile: (file: File) => void;
  variant?: ButtonVariant;
  className?: string;
}) => (
  <label
    className={cn(
      buttonVariants({ variant, size: "sm" }),
      "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
      className,
    )}
  >
    <ImagePlus aria-hidden="true" />
    {children}
    <input
      type="file"
      accept="image/*"
      className="sr-only"
      onChange={(event) => {
        const file = event.target.files?.[0];
        if (file) onFile(file);
        // Lets the same file be picked again later.
        event.target.value = "";
      }}
    />
  </label>
);
