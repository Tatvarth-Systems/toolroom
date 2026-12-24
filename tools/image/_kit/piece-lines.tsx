import type { Rect } from "./size-plan";

/** Draws the lines and numbers of the pieces over the marked area. */
export const PieceLines = ({
  area,
  pieces,
  isReversed = false,
  hasNumbers = true,
}: {
  area: Rect;
  pieces: readonly Rect[];
  /** Counts from the last piece. */
  isReversed?: boolean;
  hasNumbers?: boolean;
}) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    {pieces.map((piece, index) => (
      <span
        key={`${piece.x} ${piece.y}`}
        className="absolute flex items-center justify-center outline-1 -outline-offset-1 outline-white/90"
        style={{
          left: `${((piece.x - area.x) / area.width) * 100}%`,
          top: `${((piece.y - area.y) / area.height) * 100}%`,
          width: `${(piece.width / area.width) * 100}%`,
          height: `${(piece.height / area.height) * 100}%`,
        }}
      >
        {hasNumbers && pieces.length <= 40 && (
          <span className="rounded-full bg-black/60 px-1.5 text-xs font-medium text-white tabular-nums">
            {isReversed ? pieces.length - index : index + 1}
          </span>
        )}
      </span>
    ))}
  </div>
);
