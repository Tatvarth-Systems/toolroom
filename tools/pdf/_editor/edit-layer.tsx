"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { cn } from "@/lib/utils";

import { cssFamily } from "../_marks/fonts";
import {
  inkFrom,
  LEADING,
  type Box,
  type Mark,
  type Point,
  type TextMark,
} from "../_marks/marks";
import { MarkView, type PictureUrls } from "../_marks/marks-layer";
import {
  boundsOf,
  redaction,
  resizeItem,
  setText,
  type Corner,
  type Item,
} from "./items";
import { snapToLines, snapToWords, type PageLine } from "./page-lines";
import { SELECT, type Editor, type Tool } from "./use-editor";
import { usePageLines } from "./use-page-lines";

/** Tools that draw while the pointer is held down. */
const DRAWN = new Set<Tool["kind"]>([
  "box",
  "oval",
  "highlight",
  "cover",
  "line",
  "arrow",
  "pen",
  "redact-text",
  "redact-area",
]);

const CORNERS: readonly { corner: Corner; label: string; cursor: string }[] = [
  { corner: [0, 0], label: "Top left corner", cursor: "nwse-resize" },
  { corner: [1, 0], label: "Top right corner", cursor: "nesw-resize" },
  { corner: [0, 1], label: "Bottom left corner", cursor: "nesw-resize" },
  { corner: [1, 1], label: "Bottom right corner", cursor: "nwse-resize" },
];

/** Tells how far an arrow key moves something, in points. */
const readArrow = ({ key, shiftKey }: KeyboardEvent): Point | undefined => {
  const step = shiftKey ? 10 : 1;
  return (
    {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    } as Record<string, Point>
  )[key];
};

/** Makes an area from two opposite corners. */
const spanBox = ([x0, y0]: Point, [x1, y1]: Point): Box => ({
  x: Math.min(x0, x1),
  y: Math.min(y0, y1),
  width: Math.abs(x1 - x0),
  height: Math.abs(y1 - y0),
});

/** What the pointer is doing right now. */
type Drag =
  | { kind: "draw"; points: Point[] }
  | { kind: "move"; item: Item; start: Point; moved: boolean; again: boolean }
  | { kind: "corner"; item: Item; start: Point; corner: Corner }
  | { kind: "end"; item: Item; end: "from" | "to" }
  | { kind: "width"; item: Item; start: Point };

/** Box to type in, exactly over the place where the text will be. */
const TextBox = ({
  editor,
  item,
  mark,
  scale,
}: {
  editor: Editor;
  item: Item & { text: NonNullable<Item["text"]> };
  mark: TextMark;
  scale: number;
}) => {
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const element = area.current;
    element?.focus({ preventScroll: true });
    if (mark.cover) element?.select();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the box opens
  }, []);
  const box = boundsOf(mark);
  const line = mark.size * LEADING * scale;
  return (
    <textarea
      ref={area}
      aria-label="Text on the page"
      value={item.text.value}
      onChange={(event) =>
        editor.update(
          item.id,
          (old) => setText(old, { value: event.target.value }),
          "type",
        )
      }
      onBlur={editor.endEditing}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape") event.currentTarget.blur();
      }}
      spellCheck={false}
      className="absolute z-10 resize-none overflow-hidden rounded-sm bg-transparent p-0 whitespace-pre-wrap outline-2 outline-offset-2 outline-accent"
      style={{
        left: box.x * scale,
        // Lines in a text box have their extra space above and below, not only below.
        top:
          (mark.y - mark.size * 0.905) * scale -
          (line - mark.size * 1.117 * scale) / 2,
        width: item.text.width * scale + 2,
        height: line * Math.max(1, mark.lines.length) + 2,
        fontFamily: cssFamily(mark.font),
        fontSize: mark.size * scale,
        fontWeight: mark.bold ? 700 : 400,
        fontStyle: mark.italic ? "italic" : "normal",
        lineHeight: `${line}px`,
        color: mark.color,
        caretColor: mark.color,
        fontKerning: "none",
      }}
    />
  );
};

/** What catches the pointer for an item: its area, or only its edge when one can look through it. */
const HitArea = ({ mark, room }: { mark: Mark; room: number }) => {
  if (mark.kind === "line")
    return (
      <line
        x1={mark.from[0]}
        y1={mark.from[1]}
        x2={mark.to[0]}
        y2={mark.to[1]}
        stroke="transparent"
        strokeWidth={Math.max(room * 2, mark.thickness)}
      />
    );
  const { x, y, width, height } = boundsOf(mark);
  const isHollow = mark.kind === "shape" && !mark.fill;
  return (
    <rect
      x={x - (isHollow ? 0 : room / 4)}
      y={y - (isHollow ? 0 : room / 4)}
      width={width + (isHollow ? 0 : room / 2)}
      height={height + (isHollow ? 0 : room / 2)}
      fill={isHollow ? "none" : "transparent"}
      stroke="transparent"
      strokeWidth={isHollow ? room * 1.5 : 0}
      style={{ pointerEvents: isHollow ? "stroke" : "all" }}
    />
  );
};

/** Says in a few words what an item is, for screen readers. */
const describe = ({ label, mark }: Item): string =>
  mark.kind === "text" && mark.lines.join(" ").trim()
    ? `${label}: ${mark.lines.join(" ")}`
    : label;

/** Everything that lies on one page and can be added, moved and resized there. */
export const EditLayer = ({
  editor,
  page,
  scale,
  pictures,
}: {
  editor: Editor;
  page: number;
  scale: number;
  pictures: PictureUrls;
}) => {
  const { pdf, tool, selected, editing, looks } = editor;
  const size = pdf.sizes[page];
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  /** Counts moves, so that each can be undone by itself. */
  const moves = useRef(0);
  /** Set when a press belonged to an item, because the click that follows is reported for the whole page. */
  const isTaken = useRef(false);
  const [draft, setDraft] = useState<Mark>();
  const items = editor.items.filter((item) => item.page === page);
  const own = selected?.page === page ? selected : undefined;
  const isRetyping = tool.kind === "retype";
  const lines = usePageLines(
    pdf,
    page,
    isRetyping || tool.kind === "highlight" || tool.kind === "redact-text",
  );
  /** Pixels as a length on the page. */
  const pixels = (count: number) => count / scale;

  useEffect(() => {
    const element = svg.current;
    if (!element) return;
    const isDrawn = DRAWN.has(tool.kind);
    /** Keeps the page from scrolling while a finger draws or moves something. */
    const hold = (event: TouchEvent) => {
      const isOnItem = (event.target as Element).closest("[data-hold]");
      if (event.touches.length === 1 && (isDrawn || isOnItem))
        event.preventDefault();
    };
    element.addEventListener("touchstart", hold, { passive: false });
    return () => element.removeEventListener("touchstart", hold);
  }, [tool.kind]);

  /** Finds the point of the page under the pointer. */
  const locate = (event: { clientX: number; clientY: number }): Point => {
    const area = svg.current!.getBoundingClientRect();
    return [
      ((event.clientX - area.left) / area.width) * size.width,
      ((event.clientY - area.top) / area.height) * size.height,
    ];
  };

  /** Starts something that ends when the pointer is let go. */
  const begin = (event: PointerEvent, next: Drag) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.stopPropagation();
    svg.current?.setPointerCapture(event.pointerId);
    isTaken.current = true;
    drag.current = next;
  };

  /** Makes the mark that a dragged tool draws. */
  const drawn = (points: readonly Point[]): Mark | undefined => {
    const [from, to] = [points[0], points[points.length - 1]];
    const box = spanBox(from, to);
    switch (tool.kind) {
      case "pen":
        return inkFrom([points], looks.pen);
      case "line":
      case "arrow":
        return {
          kind: "line",
          from,
          to,
          arrow: tool.kind === "arrow",
          ...looks.line,
        };
      case "highlight":
        return {
          kind: "shape",
          shape: "box",
          ...box,
          thickness: 0,
          fill: looks.marker,
          marker: true,
        };
      case "cover":
        return {
          kind: "shape",
          shape: "box",
          ...box,
          thickness: 0,
          fill: "#ffffff",
        };
      case "redact-text":
      case "redact-area":
        return redaction(box);
      case "box":
      case "oval":
        return { kind: "shape", shape: tool.kind, ...box, ...looks.shape };
      default:
        return undefined;
    }
  };

  /** Adds what was drawn. A click without dragging gives a small one to start from. */
  const finish = (points: Point[]) => {
    setDraft(undefined);
    const [from, to] = [points[0], points[points.length - 1]];
    const isClick =
      tool.kind !== "pen" &&
      Math.hypot(to[0] - from[0], to[1] - from[1]) < pixels(5);
    if (tool.kind === "redact-text") {
      const area = spanBox(from, to);
      const boxes = snapToWords(area, lines ?? []);
      // A click marks the word below it, and on empty paper it means nothing.
      if (!isClick || boxes[0] !== area)
        editor.addAll(
          boxes.map((box) => ({ page, mark: redaction(box), label: "Mark" })),
        );
      return;
    }
    const isFlat = tool.kind === "line" || tool.kind === "arrow";
    const mark = drawn(
      isClick ? [from, [from[0] + 90, from[1] + (isFlat ? 0 : 40)]] : points,
    );
    if (!mark) return;
    if (tool.kind === "pen") {
      editor.add({ page, mark, label: "Drawing" }, { keepTool: true });
      return;
    }
    if (tool.kind === "highlight" && mark.kind === "shape") {
      // The highlighter stays in the hand, since one rarely marks only one place.
      for (const box of snapToLines(mark, lines ?? []))
        editor.add(
          { page, mark: { ...mark, ...box }, label: "Highlight" },
          { keepTool: true },
        );
      return;
    }
    if (tool.kind === "redact-area") {
      const { width, height } = spanBox(from, to);
      // A flat box would count as a mark and hide nothing.
      if (!isClick && Math.min(width, height) < pixels(3)) return;
      editor.add({ page, mark, label: "Mark" }, { keepTool: true });
      return;
    }
    const label = {
      box: "Box",
      oval: "Oval",
      cover: "White cover",
      line: "Line",
      arrow: "Arrow",
    }[tool.kind as "box"];
    editor.add({ page, mark, label });
  };

  /** Follows the pointer. */
  const follow = (event: PointerEvent) => {
    const now = drag.current;
    if (!now) return;
    const at = locate(event);
    if (now.kind === "draw") {
      const last = now.points[now.points.length - 1];
      // Points that nearly touch make curves shaky.
      if (Math.hypot(at[0] - last[0], at[1] - last[1]) < pixels(2)) return;
      now.points.push(at);
      setDraft(drawn(now.points));
      return;
    }
    if (now.kind === "end") {
      editor.update(
        now.item.id,
        (item) => ({ ...item, mark: { ...item.mark, [now.end]: at } as Mark }),
        "end",
      );
      return;
    }
    const [across, down] = [at[0] - now.start[0], at[1] - now.start[1]];
    if (now.kind === "move") {
      if (!now.moved && Math.hypot(across, down) < pixels(4)) return;
      if (!now.moved) moves.current += 1;
      now.moved = true;
      editor.nudge(now.item, across, down, `move ${moves.current}`);
    } else if (now.kind === "corner")
      editor.update(
        now.item.id,
        () => resizeItem(now.item, now.corner, across, down),
        "corner",
      );
    else {
      const width = Math.max(20, boundsOf(now.item.mark).width + across);
      editor.update(now.item.id, () => setText(now.item, { width }), "width");
    }
  };

  /** Ends a drag. */
  const release = () => {
    const now = drag.current;
    drag.current = null;
    if (now?.kind === "draw") finish(now.points);
    // A second click on a chosen text opens it.
    if (now?.kind === "move" && !now.moved && now.again && now.item.text)
      editor.setEditing(now.item.id);
  };

  /** Forgets a drag, for instance because a second finger came down to zoom. */
  const cancel = () => {
    drag.current = null;
    setDraft(undefined);
  };

  /** Does what the tool does at a point: puts something down, starts a text or lets go of the chosen item. */
  const act = (at: Point) => {
    if (tool.kind === "text") editor.addText(page, at);
    else if (tool.kind === "place") editor.place(page, at);
    else if (tool.kind === "select") editor.choose(undefined);
  };

  /** Moves, opens and removes an item by keyboard. */
  const press = (event: KeyboardEvent, item: Item) => {
    const way = readArrow(event);
    if (way) editor.nudge(item, way[0], way[1], "keys");
    else if (event.key === "Delete" || event.key === "Backspace")
      editor.remove(item.id);
    else if (event.key === "Enter" || event.key === " ") {
      if (item.text && own?.id === item.id) editor.setEditing(item.id);
      else editor.choose(item.id);
    } else if (event.key === "Escape") editor.choose(undefined);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  /** Moves a corner by keyboard. */
  const pressCorner = (event: KeyboardEvent, item: Item, corner: Corner) => {
    const way = readArrow(event);
    if (!way) return;
    event.preventDefault();
    event.stopPropagation();
    editor.update(
      item.id,
      () => resizeItem(item, corner, way[0], way[1]),
      "corner keys",
    );
  };

  /** Knob to pull at. */
  const knob = (
    key: string,
    [x, y]: Point,
    label: string,
    cursor: string,
    next: (start: Point) => Drag,
    onKeyDown?: (event: KeyboardEvent) => void,
  ) => (
    <g
      key={key}
      role="button"
      tabIndex={0}
      aria-label={`${label}. Arrow keys move it.`}
      data-hold=""
      style={{ cursor }}
      className="group outline-none"
      onPointerDown={(event) => begin(event, next(locate(event)))}
      onKeyDown={onKeyDown}
    >
      <circle cx={x} cy={y} r={pixels(14)} fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r={pixels(5.5)}
        strokeWidth={pixels(2)}
        className="fill-accent stroke-white group-focus-visible:stroke-ring"
      />
    </g>
  );

  /** Frame around the chosen item with its knobs. */
  const frame = (item: Item) => {
    const { mark } = item;
    if (mark.kind === "line")
      return (["from", "to"] as const).map((end) =>
        knob(
          end,
          mark[end],
          end === "from" ? "Start of the line" : "End of the line",
          "move",
          () => ({ kind: "end", item, end }),
          (event) => {
            const way = readArrow(event);
            if (!way) return;
            event.preventDefault();
            event.stopPropagation();
            editor.update(
              item.id,
              (old) => ({
                ...old,
                mark: {
                  ...mark,
                  [end]: [mark[end][0] + way[0], mark[end][1] + way[1]],
                },
              }),
              "end keys",
            );
          },
        ),
      );
    const pad = pixels(3);
    const { x, y, width, height } = boundsOf(mark);
    const [left, top] = [x - pad, y - pad];
    const [right, bottom] = [x + width + pad, y + height + pad];
    return (
      <>
        <rect
          x={left}
          y={top}
          width={right - left}
          height={bottom - top}
          fill="none"
          strokeWidth={pixels(1.5)}
          className="pointer-events-none stroke-accent"
        />
        {CORNERS.map(({ corner, label, cursor }) =>
          knob(
            label,
            [corner[0] ? right : left, corner[1] ? bottom : top],
            label,
            cursor,
            (start) => ({ kind: "corner", item, start, corner }),
            (event) => pressCorner(event, item, corner),
          ),
        )}
        {item.text &&
          height * scale > 34 &&
          knob(
            "width",
            [right, (top + bottom) / 2],
            "Width of the text",
            "ew-resize",
            (start) => ({ kind: "width", item, start }),
            (event) => {
              const way = readArrow(event);
              if (!way?.[0]) return;
              event.preventDefault();
              event.stopPropagation();
              editor.update(
                item.id,
                () => setText(item, { width: width + way[0] }),
                "width keys",
              );
            },
          )}
      </>
    );
  };

  /** Outlines the lines of the page that can be replaced. */
  const lineTarget = (line: PageLine, index: number) => (
    <rect
      key={index}
      x={line.x - 1}
      y={line.y}
      width={line.width + 2}
      height={line.height}
      role="button"
      tabIndex={0}
      aria-label={`Replace: ${line.text}`}
      strokeWidth={pixels(1)}
      className="cursor-text fill-accent/5 stroke-accent/40 outline-none hover:fill-accent/20 focus-visible:fill-accent/25 focus-visible:stroke-accent"
      onClick={(event) => {
        event.stopPropagation();
        void editor.retype(page, line);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        void editor.retype(page, line);
      }}
    />
  );

  const isPlacing = tool.kind !== "select" && !isRetyping;
  const open = items.find(({ id }) => id === editing);
  return (
    <>
      <svg
        ref={svg}
        viewBox={`0 0 ${size.width} ${size.height}`}
        data-testid="layer"
        role="group"
        tabIndex={isPlacing ? 0 : -1}
        aria-label={
          isPlacing
            ? `Page ${page + 1}. Press Enter to add in the middle.`
            : `Page ${page + 1}`
        }
        onPointerDownCapture={() => {
          isTaken.current = false;
        }}
        onPointerDown={(event) =>
          DRAWN.has(tool.kind) &&
          begin(event, { kind: "draw", points: [locate(event)] })
        }
        onPointerMove={follow}
        onPointerUp={release}
        onPointerCancel={cancel}
        onClick={(event) => {
          if (event.target === event.currentTarget && !isTaken.current)
            act(locate(event));
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "Escape") editor.setTool(SELECT);
          if (event.key !== "Enter" || !isPlacing) return;
          event.preventDefault();
          const middle: Point = [size.width / 2, size.height / 2];
          if (DRAWN.has(tool.kind)) finish([middle, middle]);
          else act(middle);
        }}
        className={cn(
          "absolute inset-0 size-full overflow-visible select-none focus-visible:outline-2 focus-visible:outline-ring",
          tool.kind === "text"
            ? "cursor-text"
            : isPlacing && tool.kind !== "place"
              ? "cursor-crosshair"
              : tool.kind === "place" && "cursor-copy",
        )}
      >
        {items.map((item) => {
          const { id, mark } = item;
          return (
            <g
              key={id}
              data-hold={tool.kind === "select" ? "" : undefined}
              data-item={id}
              role="button"
              tabIndex={tool.kind === "select" ? 0 : -1}
              aria-label={describe(item)}
              aria-pressed={own?.id === id}
              className={cn(
                "group outline-none",
                tool.kind === "select" ? "cursor-move" : "pointer-events-none",
              )}
              onFocus={(event) =>
                event.target === event.currentTarget &&
                event.currentTarget.matches(":focus-visible") &&
                editor.choose(id)
              }
              onPointerDown={(event) => {
                editor.choose(id);
                begin(event, {
                  kind: "move",
                  item,
                  start: locate(event),
                  moved: false,
                  again: own?.id === id,
                });
              }}
              onKeyDown={(event) => press(event, item)}
            >
              {open?.id === id && mark.kind === "text" ? (
                mark.cover && (
                  <MarkView mark={{ ...mark, lines: [] }} pictures={pictures} />
                )
              ) : (
                <MarkView mark={mark} pictures={pictures} />
              )}
              {tool.kind === "select" && (
                <HitArea mark={mark} room={pixels(8)} />
              )}
            </g>
          );
        })}
        {draft && <MarkView mark={draft} />}
        {isRetyping && lines?.map(lineTarget)}
        {own && editing !== own.id && tool.kind === "select" && frame(own)}
      </svg>
      {open?.text && open.mark.kind === "text" && (
        <TextBox
          key={open.id}
          editor={editor}
          item={{ ...open, text: open.text }}
          mark={open.mark}
          scale={scale}
        />
      )}
      {isRetyping && lines?.length === 0 && (
        <p className="absolute inset-x-4 top-4 rounded-md bg-warning-soft px-3 py-2 text-sm text-warning shadow">
          There is no text to replace on this page. It may be a scan. Use White
          cover and Text instead.
        </p>
      )}
    </>
  );
};
