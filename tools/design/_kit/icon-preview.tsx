import { cn } from "@/lib/utils";

/** Shows a drawn icon at a size on the page. The corners can be cut like a phone does. */
export const IconPreview = ({
  url,
  size,
  radius = "0",
  label,
  className,
}: {
  url: string;
  /** Side in pixels on the page. */
  size: number;
  radius?: string;
  /** Text for screen readers; without it, the icon counts as decoration. */
  label?: string;
  className?: string;
}) => (
  <span
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    className={cn("block shrink-0", className)}
    style={{
      width: size,
      height: size,
      borderRadius: radius,
      background: `url("${url}") center / 100% 100%`,
    }}
  />
);
