import { useMemo } from "react";

import { qrGrid, qrPath } from "@/lib/qr";

/** Draws a QR code as crisp vector squares, always dark on white so every scanner can read it. */
export const QrCode = ({
  value,
  label,
  className,
}: {
  value: string;
  /** Describes what scanning it does, for screen readers. */
  label: string;
  className?: string;
}) => {
  const { size, path } = useMemo(() => {
    const grid = qrGrid(value);
    return { size: grid.length, path: qrPath(grid) };
  }, [value]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
};
