"use client";

import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";
import { useFaces } from "@/tools/pdf/_marks/use-faces";

import type { Dress } from "./dress";
import { DressedCanvas } from "./dressed-canvas";
import {
  areaBetween,
  boundsOf,
  handlesOf,
  isArea,
  isLine,
  isOn,
  keepMark,
  moveMark,
  pullMark,
  stepNumbers,
  unitOf,
  type Mark,
  type Point,
} from "./marks";
import type { Rect, Size } from "./size-plan";
import { measureText, type MarksState } from "./use-marks";

const NAMES: Record<Exclude<Mark["kind"], "text" | "step">, string> = {
  arrow: "Arrow",
  line: "Line",
  box: "Box",
  oval: "Oval",
  highlight: "Highlight",
  cover: "Cover",
  pixels: "Pixelated area",
  pen: "Drawing",
};

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

type Drag = {
  group: string;
  start: Point;
  /** The mark as it was when the drag began. */
  from: Mark;
  /** What the pointer does: draw a new mark, move one, or pull a handle. */
  how: "draw" | "move" | number;
};

let dragCount = 0;

/** Shows a picture on which marks are drawn, moved and resized by mouse, touch or keyboard. */
export const MarkEditor = ({
  picture,
  size,
  state,
  dress,
  children,
}: {
  /** A version for the screen. */
  picture: ImageBitmap;
  /** The real size. */
  size: Size;
  state: MarksState;
  /** What else is done to the picture. A bar on top can hold marks as well. */
  dress?: Omit<Dress, "marks">;
  /** Guides that lie over the picture and aren't saved. */
  children?: ReactNode;
}) => {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const { marks, selected, tool } = state;
  const unit = unitOf(size);
  const above = dress?.bar?.height ?? 0;
  const whole = { width: size.width, height: size.height + above };
  // Text is measured again once its font has arrived.
  useFaces(
    marks.flatMap((mark) =>
      mark.kind === "text" ? [{ font: mark.font, bold: mark.bold }] : [],
    ),
  );
  const numbers = stepNumbers(marks);

  /** Finds the area of a mark. */
  const area = (mark: Mark): Rect => boundsOf(mark, measureText);
  /** Tells where on the real picture the pointer is. */
  const pointOf = (event: PointerEvent): Point => {
    const box = frame.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * size.width,
      y: ((event.clientY - box.top) / box.height) * whole.height - above,
    };
  };
  /** Gives the length that a number of pixels on the screen has on the picture. */
  const onPicture = (pixels: number): number =>
    (pixels * size.width) / (frame.current?.clientWidth || size.width);

  /** Keeps the middle of a mark on the picture or on the bar. */
  const keep = (mark: Mark): Mark => {
    const down = moveMark(mark, 0, above);
    return moveMark(keepMark(down, area(down), whole), 0, -above);
  };

  /** Starts to follow the pointer. */
  const follow = (event: PointerEvent, from: Mark, how: Drag["how"]) => {
    frame.current?.setPointerCapture(event.pointerId);
    drag.current = {
      group: `drag ${++dragCount}`,
      start: pointOf(event),
      from,
      how,
    };
  };

  /** Begins to draw, or takes what is under the pointer. */
  const press = (event: PointerEvent) => {
    // A second finger means pinching to zoom.
    if (event.button !== 0 || !event.isPrimary) return;
    const point = pointOf(event);
    if (tool === "select") {
      const slack = onPicture(event.pointerType === "touch" ? 14 : 6);
      const under = [...(selected ? [selected] : []), ...marks.toReversed()];
      const found = under.find((mark) => isOn(mark, area(mark), point, slack));
      state.choose(found?.id);
      if (found) follow(event, found, "move");
      return;
    }
    const mark = state.make(tool, point);
    if (mark.kind === "text" || mark.kind === "step") {
      // Keeps the focus free for the text box.
      if (mark.kind === "text") event.preventDefault();
      state.add(mark);
      return;
    }
    follow(event, mark, "draw");
  };

  /** Changes the mark while the pointer moves. */
  const move = (event: PointerEvent) => {
    if (!drag.current) return;
    const { from, start, how, group } = drag.current;
    const point = pointOf(event);
    if (how === "move") {
      state.put(
        keep(moveMark(from, point.x - start.x, point.y - start.y)),
        group,
      );
    } else if (typeof how === "number")
      state.put(pullMark(from, how, point, area(from)), group);
    else if (from.kind === "pen") {
      const last = from.points[from.points.length - 1];
      if (Math.hypot(point.x - last.x, point.y - last.y) < onPicture(2)) return;
      drag.current.from = { ...from, points: [...from.points, point] };
      state.put(drag.current.from, group);
    } else if (isLine(from))
      state.put({ ...from, from: start, to: point }, group);
    else if (isArea(from))
      state.put({ ...from, ...areaBetween(start, point) }, group);
  };

  /** Finishes the drag. A click without a drag gives a mark of the usual size. */
  const release = (event: PointerEvent) => {
    const done = drag.current;
    drag.current = null;
    if (done?.how !== "draw") return;
    const { from, start, group } = done;
    const point = pointOf(event);
    const isClick =
      Math.hypot(point.x - start.x, point.y - start.y) < onPicture(5);
    if (from.kind === "pen" || isClick) state.add(from, group);
    else if (isLine(from))
      state.add({ ...from, from: start, to: point }, group);
    else if (isArea(from))
      state.add({ ...from, ...areaBetween(start, point) }, group);
  };

  /** Lets the keyboard move, resize, add and remove marks. */
  const type = (event: KeyboardEvent, handle?: number) => {
    const way = ARROWS[event.key];
    const isCommand = event.ctrlKey || event.metaKey;
    if (isCommand && event.key.toLowerCase() === "z") {
      if (event.shiftKey) state.redo();
      else state.undo();
    } else if (isCommand && event.key.toLowerCase() === "y") state.redo();
    else if (isCommand) return;
    else if (event.key === "Enter" && tool !== "select")
      state.add(state.make(tool, { x: size.width / 2, y: size.height / 2 }));
    else if (event.key === "Escape") {
      state.take("select");
      state.choose(undefined);
    } else if (selected && /^(Delete|Backspace)$/.test(event.key)) {
      state.remove();
      frame.current?.focus();
    } else if (selected && way) {
      const far = onPicture(event.shiftKey ? 10 : 1);
      const [across, down] = [way[0] * far, way[1] * far];
      const room = area(selected);
      const group = `keys ${selected.id}`;
      if (handle === undefined) {
        state.put(keep(moveMark(selected, across, down)), group);
      } else {
        const at = handlesOf(selected, room)[handle];
        const to = { x: at.x + across, y: at.y + down };
        state.put(pullMark(selected, handle, to, room), group);
      }
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  /** Places something over an area of the picture. */
  const place = ({ x, y, width, height }: Rect): CSSProperties => ({
    left: `${(x / size.width) * 100}%`,
    top: `${((y + above) / whole.height) * 100}%`,
    width: `${(width / size.width) * 100}%`,
    height: `${(height / whole.height) * 100}%`,
  });

  return (
    <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-5">
      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label="Picture. Choose a tool and press Enter to add something in the middle. Tab goes through what is there, arrow keys move it, Delete removes it."
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onKeyDown={(event) => type(event)}
        className={cn(
          "relative select-none",
          tool === "select"
            ? "touch-pinch-zoom"
            : "cursor-crosshair touch-none",
        )}
        style={{
          aspectRatio: `${whole.width} / ${whole.height}`,
          width: `min(100%, max(calc(65vh * ${whole.width / whole.height}), 16rem))`,
        }}
      >
        <DressedCanvas
          picture={picture}
          size={size}
          outfit={{ dress: { ...dress, marks } }}
          label="The picture with everything on it"
          className="block size-full"
        />
        {children}
        {marks.map((mark) => {
          const isChosen = mark.id === selected?.id;
          const room = area(mark);
          const angle = mark.kind === "text" ? mark.angle : 0;
          return (
            <div
              key={mark.id}
              className="pointer-events-none absolute"
              style={{ ...place(room), rotate: `${angle}deg` }}
            >
              <button
                type="button"
                aria-label={
                  mark.kind === "text"
                    ? `Text: ${mark.text}`
                    : mark.kind === "step"
                      ? `Step ${numbers.get(mark.id)}`
                      : NAMES[mark.kind]
                }
                aria-pressed={isChosen}
                onFocus={() => {
                  if (tool === "select") state.choose(mark.id);
                }}
                className={cn(
                  "absolute -inset-1 rounded-sm",
                  isChosen && "outline-2 outline-accent outline-dashed",
                )}
              />
              {isChosen &&
                tool === "select" &&
                handlesOf(mark, room).map((at, handle) => (
                  <button
                    key={handle}
                    type="button"
                    aria-label={
                      isLine(mark)
                        ? `${handle ? "End" : "Start"}. Arrow keys move it.`
                        : "Size. Arrow keys change it."
                    }
                    onPointerDown={(event) => {
                      if (event.button !== 0 || !event.isPrimary) return;
                      event.stopPropagation();
                      follow(event, mark, handle);
                    }}
                    onKeyDown={(event) => type(event, handle)}
                    className={cn(
                      "pointer-events-auto absolute z-10 flex size-8 cursor-nwse-resize touch-none items-center justify-center rounded-full",
                      // At a corner it sits a little outside, so that it hides less of a small mark.
                      isLine(mark) ? "-translate-1/2" : "-translate-1/3",
                    )}
                    style={{
                      left: `${((at.x - room.x) / Math.max(room.width, unit / 100)) * 100}%`,
                      top: `${((at.y - room.y) / Math.max(room.height, unit / 100)) * 100}%`,
                    }}
                  >
                    <span className="size-3.5 rounded-full border-2 border-white bg-accent shadow" />
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
