/** Lines on a marked area that show where the chin and the top of the head belong. */
export const HeadGuide = ({
  head: [low, high],
  ratio,
}: {
  /** Smallest and largest share of the height for the head. */
  head: readonly [low: number, high: number];
  /** Width of the area divided by its height. */
  ratio: number;
}) => {
  const middle = (low + high) / 2;
  // A little more room above the head than below the chin looks right on every sample.
  const chin = 100 - (1 - middle) * 42;
  const across = ratio * 100;
  // Blue on a white rim can be seen on a white wall as well as on dark hair.
  const strokes = [
    { color: "white", width: 1.1 },
    { color: "#1d5fd6", width: 0.5 },
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${across} 100`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full"
      fill="none"
    >
      {strokes.map(({ color, width }) => (
        <g key={color} stroke={color} strokeWidth={width}>
          <ellipse
            cx={across / 2}
            cy={chin - middle * 50}
            rx={middle * 36}
            ry={middle * 50}
          />
          {[chin - high * 100, chin - low * 100, chin].map((y) => (
            <line
              key={y}
              x1="0"
              x2={across}
              y1={y}
              y2={y}
              strokeDasharray="2 1.5"
            />
          ))}
        </g>
      ))}
    </svg>
  );
};
