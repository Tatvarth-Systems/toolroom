"use client";

import { useState } from "react";

import { useHistory } from "@/lib/use-history";
import type { FontName } from "@/tools/pdf/_marks/fonts";

import {
  unitOf,
  type AreaMark,
  type Mark,
  type MarkKind,
  type Point,
  type TextMark,
} from "./marks";
import { measureMark } from "./paint-marks";
import type { Size } from "./size-plan";

/** What new marks look like. Lengths are in percent of the shorter side of the picture. */
export type MarkStyle = {
  /** Colors differ, since a red marker or a yellow arrow is rarely wanted. */
  colors: { ink: string; text: string; highlight: string; cover: string };
  thick: number;
  step: number;
  letters: number;
  font: FontName;
  bold: boolean;
  align: TextMark["align"];
  ground: TextMark["ground"];
  groundColor: string;
};

export const MARK_STYLE: MarkStyle = {
  colors: {
    ink: "#e11d48",
    text: "#e11d48",
    highlight: "#fde047",
    cover: "#000000",
  },
  thick: 0.8,
  step: 5,
  letters: 4,
  font: "sans",
  bold: true,
  align: "left",
  ground: "edge",
  groundColor: "#ffffff",
};

export type MarkTool = "select" | MarkKind;

export const FIRST_TEXT = "Your text";

/** Tells which of the colors a kind of mark uses. */
const colorOf = (kind: MarkKind): keyof MarkStyle["colors"] =>
  kind === "highlight" || kind === "cover" || kind === "text" ? kind : "ink";

/** Makes a mark of the usual size around a point. */
export const makeMark = (
  kind: MarkKind,
  { x, y }: Point,
  id: number,
  size: Size,
  style: MarkStyle,
): Mark => {
  const unit = unitOf(size);
  const base = { id, color: style.colors[colorOf(kind)] };
  const thick = style.thick * unit;
  if (kind === "text")
    return {
      ...base,
      kind,
      x,
      y,
      text: FIRST_TEXT,
      size: style.letters * unit,
      font: style.font,
      bold: style.bold,
      align: style.align,
      ground: style.ground,
      groundColor: style.groundColor,
      angle: 0,
    };
  if (kind === "step") return { ...base, kind, x, y, size: style.step * unit };
  if (kind === "pen") return { ...base, kind, thick, points: [{ x, y }] };
  if (kind === "arrow" || kind === "line")
    return {
      ...base,
      kind,
      thick,
      from: { x: x - 9 * unit, y: y + 6 * unit },
      to: { x: x + 9 * unit, y: y - 6 * unit },
    };
  const [width, height] = [24 * unit, 12 * unit];
  return {
    ...base,
    kind: kind as AreaMark["kind"],
    thick,
    x: x - width / 2,
    y: y - height / 2,
    width,
    height,
  };
};

let ruler: CanvasRenderingContext2D | null | undefined;

/** Measures text on the page with the same code that paints it. */
export const measureText = (mark: TextMark): Size => {
  ruler ??= document.createElement("canvas").getContext("2d");
  return ruler ? measureMark(ruler, mark) : { width: 0, height: 0 };
};

/** Keeps the marks on a picture, which one is chosen and which tool is in the hand. */
export const useMarks = ({
  size,
  style: firstStyle = MARK_STYLE,
  start,
  firstTool = "select",
}: {
  size: Size;
  style?: MarkStyle;
  /** Marks that are there from the beginning. */
  start?: (style: MarkStyle) => readonly Mark[];
  firstTool?: MarkTool;
}) => {
  const [style, setStyle] = useState(firstStyle);
  const {
    value: marks,
    change,
    ...history
  } = useHistory<readonly Mark[]>(useState(() => start?.(style) ?? [])[0]);
  const [chosen, setChosen] = useState<number | undefined>(marks[0]?.id);
  const [tool, setTool] = useState<MarkTool>(firstTool);
  /** The text that was just added, so that its box can take the focus. */
  const [fresh, setFresh] = useState<number>();
  const selected = marks.find(({ id }) => id === chosen);

  /** Makes a mark with a number of its own, without putting it on the picture. */
  const make = (kind: MarkKind, at: Point): Mark =>
    makeMark(
      kind,
      at,
      Math.max(0, ...marks.map(({ id }) => id)) + 1,
      size,
      style,
    );

  /** Puts a mark on the picture or replaces the one with its number. */
  const put = (mark: Mark, group?: string) =>
    change(
      (all) =>
        all.some(({ id }) => id === mark.id)
          ? all.map((other) => (other.id === mark.id ? mark : other))
          : [...all, mark],
      group,
    );

  /** Adds a finished mark, chooses it, and puts the tool down unless it is used many times in a row. */
  const add = (mark: Mark, group?: string) => {
    put(mark, group);
    setChosen(mark.id);
    if (mark.kind !== "step" && mark.kind !== "pen") setTool("select");
    if (mark.kind === "text") setFresh(mark.id);
  };

  /** Swaps everything on the picture for something else, which can be undone. */
  const replace = (next: readonly Mark[]) => {
    change(() => next);
    setChosen(next[0]?.id);
  };

  /** Takes the chosen mark off. */
  const remove = () => {
    if (!selected) return;
    change((all) => all.filter(({ id }) => id !== selected.id));
    setChosen(undefined);
  };

  /** Takes a tool, and lets go of what was chosen. */
  const take = (next: MarkTool) => {
    setTool(next);
    if (next !== "select") setChosen(undefined);
  };

  /** Changes the color of the chosen mark, or of the next one. */
  const setColor = (color: string) => {
    const kind = selected?.kind ?? (tool === "select" ? "arrow" : tool);
    setStyle((old) => ({
      ...old,
      colors: { ...old.colors, [colorOf(kind)]: color },
    }));
    if (selected) put({ ...selected, color }, `color ${selected.id}`);
  };

  return {
    ...history,
    marks,
    selected,
    choose: setChosen,
    tool,
    take,
    style,
    setStyle,
    setColor,
    make,
    put,
    replace,
    add,
    fresh,
    /** Says that the new text has the focus. */
    settle: () => setFresh(undefined),
    remove,
    /** Color that the chosen mark has, or the next one will have. */
    color:
      selected?.color ??
      style.colors[colorOf(tool === "select" ? "arrow" : tool)],
  };
};

export type MarksState = ReturnType<typeof useMarks>;
