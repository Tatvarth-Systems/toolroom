import { cssFont } from "@/tools/pdf/_marks/fonts";

import type { Rect, Size } from "./size-plan";

/** A device or window drawn around a screenshot, on a background. */
export type Mockup = {
  device: "browser" | "window" | "phone" | "tablet" | "laptop" | "none";
  isDark: boolean;
  /** Address shown in the browser. */
  address: string;
  /** Room around the device, in percent of its size. */
  space: number;
  /** Shape of the new picture as width divided by height; leave out to follow the device. */
  ratio?: number;
  /** From 0 to 100. */
  shadow: number;
  /** One color, two for a gradient, or none for a see-through background. */
  colors: readonly string[];
};

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

type Plan = {
  size: Size;
  /** The outside of the device, without the foot of a laptop. */
  device: Rect;
  screen: Rect;
  /** Rounding of the device and of the screen: top, then bottom. */
  outer: number;
  inner: readonly [number, number];
  bar: number;
  /** Height of the foot of a laptop, and how far it stands out on each side. */
  foot: { height: number; out: number };
  unit: number;
};

/** Works out where everything goes. Nothing of the screenshot is scaled. */
export const planMockup = (
  { width, height }: Size,
  { device, space, ratio }: Pick<Mockup, "device" | "space" | "ratio">,
): Plan => {
  const unit = Math.sqrt(width * height) / 100;
  const short = Math.min(width, height);
  /** Rounds a length, but never to nothing. */
  const px = (value: number) => Math.max(1, Math.round(value));
  const edge = { phone: px(short * 0.035), tablet: px(short * 0.045) }[
    device as string
  ];
  const side = edge ?? (device === "laptop" ? px(1.5 * unit) : 0);
  const bar =
    device === "browser"
      ? px(4.6 * unit)
      : device === "window"
        ? px(3.4 * unit)
        : 0;
  const foot =
    device === "laptop"
      ? { height: px(2.6 * unit), out: px(8 * unit) }
      : { height: 0, out: 0 };
  const outer = {
    phone: short * 0.14,
    tablet: short * 0.075,
    laptop: 2.4 * unit,
    browser: 1.2 * unit,
    window: 1.2 * unit,
    none: 1.2 * unit,
  }[device];
  const body = {
    width: width + 2 * side,
    height: height + 2 * side + bar,
  };
  const whole = {
    width: body.width + 2 * foot.out,
    height: body.height + foot.height,
  };
  const gap = (Math.sqrt(whole.width * whole.height) * space) / 100;
  const free = {
    width: whole.width + 2 * gap,
    height: whole.height + 2 * gap,
  };
  const wide = ratio ? Math.max(free.width, free.height * ratio) : free.width;
  const size = {
    width: Math.max(whole.width, Math.round(wide)),
    height: Math.max(
      whole.height,
      Math.round(ratio ? wide / ratio : free.height),
    ),
  };
  const x = Math.round((size.width - body.width) / 2);
  const y = Math.round((size.height - whole.height) / 2);
  const inside = Math.max(0, outer - side);
  return {
    size,
    device: { x, y, ...body },
    screen: { x: x + side, y: y + side + bar, width, height },
    outer,
    inner: bar
      ? [0, outer]
      : device === "laptop"
        ? [unit * 0.8, 0]
        : [inside, inside],
    bar,
    foot,
    unit,
  };
};

/** Draws the outline of an area with round corners. */
const outline = (
  context: Context,
  { x, y, width, height }: Rect,
  radius: number | number[],
): void => {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
};

/** Fills the background with one color or a gradient from corner to corner. */
const paintGround = (
  context: Context,
  { width, height }: Size,
  colors: readonly string[],
): void => {
  if (!colors.length) return;
  const blend = context.createLinearGradient(0, 0, width, height);
  colors.forEach((color, index) =>
    blend.addColorStop(index / Math.max(1, colors.length - 1), color),
  );
  context.fillStyle = blend;
  context.fillRect(0, 0, width, height);
};

/** Shortens a text until it fits. */
const cut = (context: Context, text: string, width: number): string => {
  let short = text;
  while (short && context.measureText(short).width > width)
    short = short.slice(0, short === text ? -1 : -2) + "…";
  return short === "…" ? "" : short;
};

/** Draws the bar of a window with its buttons, and the address in a browser. */
const paintBar = (context: Context, plan: Plan, mockup: Mockup): void => {
  const { x, y, width } = plan.device;
  const { bar } = plan;
  const middle = y + bar / 2;
  const dot = bar * 0.13;
  [0, 1, 2].forEach((index) => {
    context.fillStyle = mockup.isDark ? "#6b7280" : "#c4c8d0";
    context.beginPath();
    context.arc(x + bar * (0.5 + index * 0.42), middle, dot, 0, Math.PI * 2);
    context.fill();
  });
  if (mockup.device !== "browser") return;
  const left = x + bar * 1.9;
  const field = {
    x: left,
    y: y + bar * 0.2,
    width: x + width - bar * 0.5 - left,
    height: bar * 0.6,
  };
  if (field.width < bar) return;
  outline(context, field, field.height / 2);
  context.fillStyle = mockup.isDark ? "#111827" : "#ffffff";
  context.fill();
  context.font = cssFont({ font: "sans" }, bar * 0.32);
  context.fillStyle = mockup.isDark ? "#d1d5db" : "#4b5563";
  context.textBaseline = "alphabetic";
  context.textAlign = "left";
  context.fillText(
    cut(context, mockup.address, field.width - bar * 0.6),
    field.x + bar * 0.3,
    middle + bar * 0.11,
  );
};

/** Draws the foot of a laptop. */
const paintFoot = (context: Context, plan: Plan, isDark: boolean): void => {
  const { device, foot } = plan;
  const area = {
    x: device.x - foot.out,
    y: device.y + device.height,
    width: device.width + 2 * foot.out,
    height: foot.height,
  };
  outline(context, area, [0, 0, foot.height * 0.9, foot.height * 0.9]);
  const metal = context.createLinearGradient(
    0,
    area.y,
    0,
    area.y + area.height,
  );
  metal.addColorStop(0, isDark ? "#4b5563" : "#e5e7eb");
  metal.addColorStop(1, isDark ? "#1f2937" : "#9ca3af");
  context.fillStyle = metal;
  context.fill();
  // The dent for opening it.
  outline(
    context,
    {
      x: area.x + area.width * 0.43,
      y: area.y,
      width: area.width * 0.14,
      height: foot.height * 0.35,
    },
    [0, 0, foot.height * 0.3, foot.height * 0.3],
  );
  context.fillStyle = isDark ? "#1f2937" : "#b6bac2";
  context.fill();
};

/** Draws background, shadow, device and the screenshot in it. */
export const paintMockup = (
  context: Context,
  source: CanvasImageSource & Size,
  mockup: Mockup,
): void => {
  const plan = planMockup(source, mockup);
  const { size, device, screen, outer, inner, unit, foot } = plan;
  const { isDark, shadow } = mockup;
  const hasBar = plan.bar > 0;
  paintGround(context, size, mockup.colors);
  context.save();
  if (shadow) {
    context.shadowColor = `rgb(0 0 0 / ${0.15 + shadow * 0.004})`;
    context.shadowBlur = unit * (1 + shadow * 0.07);
    context.shadowOffsetY = unit * (0.3 + shadow * 0.02);
  }
  context.fillStyle = hasBar
    ? isDark
      ? "#1f2937"
      : "#e5e7eb"
    : isDark
      ? "#0b0f17"
      : "#d1d5db";
  // Without a device, only the shadow of the screenshot is wanted. It hides the shape itself.
  outline(
    context,
    device,
    mockup.device === "laptop" ? [outer, outer, 0, 0] : outer,
  );
  if (mockup.device !== "none" || shadow) context.fill();
  if (foot.height) paintFoot(context, plan, isDark);
  context.restore();
  if (hasBar) paintBar(context, plan, mockup);
  context.save();
  const [top, bottom] = inner;
  outline(context, screen, [top, top, bottom, bottom]);
  context.clip();
  context.drawImage(source, screen.x, screen.y);
  context.restore();
};
