import { fade, listProperty, px } from "../_kit/css";

export type ShadowLayer = {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  /** From 0 to 100. */
  opacity: number;
  inset: boolean;
};

export type SoftShadow = {
  /** How far the box seems to float above the page, in pixels. */
  height: number;
  /** Darkness of all layers together, in percent. */
  strength: number;
  /** From -100 (shadow falls to the left) to 100 (to the right). */
  sideways: number;
  color: string;
};

export const MAX_LAYERS = 8;

/** Layers of a soft shadow. More than this can't be told apart by eye. */
const SOFT_LAYERS = 5;

/** Builds a soft shadow from several layers, each one further away and blurrier than the last. */
export const softLayers = ({
  height,
  strength,
  sideways,
  color,
}: SoftShadow): ShadowLayer[] =>
  Array.from({ length: SOFT_LAYERS }, (_, index) => {
    const distance = height * ((index + 1) / SOFT_LAYERS) ** 2;
    return {
      x: Math.round((distance * sideways) / 10) / 10,
      y: Math.round(distance * 10) / 10,
      blur: Math.round(distance * 20) / 10,
      spread: 0,
      color,
      opacity: Math.round((strength / SOFT_LAYERS) * 10) / 10,
      inset: false,
    };
  });

/** Writes one layer the way box-shadow expects it. */
const layerValue = (layer: ShadowLayer): string =>
  [
    layer.inset && "inset",
    px(layer.x),
    px(layer.y),
    px(layer.blur),
    layer.spread !== 0 && px(layer.spread),
    fade(layer.color, layer.opacity),
  ]
    .filter(Boolean)
    .join(" ");

/** Writes all layers as one value, for the preview. */
export const shadowValue = (layers: readonly ShadowLayer[]): string =>
  layers.map(layerValue).join(", ") || "none";

/** Writes the CSS to copy. */
export const shadowCss = (layers: readonly ShadowLayer[]): string =>
  listProperty("box-shadow", layers.map(layerValue));
