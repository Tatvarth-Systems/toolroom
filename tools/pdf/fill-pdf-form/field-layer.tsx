"use client";

import { useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

import type { Size } from "../_kit/paper";
import { cssFamily } from "../_marks/fonts";
import { MarkView } from "../_marks/marks-layer";
import { measureLine } from "../_marks/measure";
import { answerOf, drawWidget, isButton, press, type Answers } from "./answers";
import type { Widget } from "./read-fields";

/** Moves and turns the content of a field to its place on the page. */
const placeContent = ({ box: { x, y, width, height }, turn }: Widget): string =>
  ({
    90: `translate(${x + width} ${y}) rotate(90)`,
    180: `translate(${x + width} ${y + height}) rotate(180)`,
    270: `translate(${x} ${y + height}) rotate(270)`,
  })[turn] ?? `translate(${x} ${y})`;

/** Box to type in or to tick, right over a field. While nobody types in it, one sees what the file will show. */
const FieldInput = ({
  widget,
  widgets,
  answers,
  onChange,
  scale,
  size,
  fits,
  isMissing,
}: {
  widget: Widget;
  widgets: readonly Widget[];
  answers: Answers;
  onChange: (change: (answers: Answers) => Answers) => void;
  scale: number;
  /** Size of the letters as laid out. */
  size: number;
  fits: boolean;
  isMissing: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { box, look, kind } = widget;
  const style: CSSProperties = {
    left: box.x * scale,
    top: box.y * scale,
    width: box.width * scale,
    height: box.height * scale,
  };
  const text: CSSProperties = {
    ...style,
    fontFamily: cssFamily(look.font),
    fontWeight: look.bold ? 700 : 400,
    fontStyle: look.italic ? "italic" : "normal",
    fontSize: size * scale,
    textAlign: ({ start: "left", middle: "center", end: "right" } as const)[
      look.align
    ],
    padding: `0 ${Math.max(2, look.thickness * 2) * scale}px`,
    ...(isOpen && { color: look.color }),
  };
  const shared = {
    "data-field": widget.name,
    "aria-label": widget.label,
    title: widget.label,
    onFocus: () => setIsOpen(true),
    onBlur: () => setIsOpen(false),
    className: cn(
      "absolute m-0 rounded-[2px] focus:z-10 focus:outline-2 focus:outline-accent",
      isOpen ? "bg-white" : "bg-accent/12 text-transparent hover:bg-accent/20",
      isMissing && "ring-1 ring-danger/70",
      !fits && "ring-2 ring-warning",
    ),
  };
  /** Stores a new answer. */
  const set = (value: string | readonly string[]) =>
    onChange((current) => ({ ...current, [widget.name]: value }));

  if (isButton(widget))
    return (
      <input
        {...shared}
        type="checkbox"
        role={kind === "radio" ? "radio" : undefined}
        aria-label={
          kind === "radio" ? `${widget.label}: ${widget.means}` : widget.label
        }
        title={kind === "radio" ? widget.means : widget.label}
        checked={answerOf(answers, widget)}
        onChange={() => onChange((current) => press(current, widget, widgets))}
        style={style}
        className={cn(
          "absolute m-0 cursor-pointer appearance-none bg-accent/12 hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-accent",
          kind === "radio" ? "rounded-full" : "rounded-[2px]",
          isMissing && "ring-1 ring-danger/70",
        )}
      />
    );
  if (widget.kind === "choice" && !widget.isEditable) {
    const chosen = answerOf(answers, widget);
    const options = widget.options.map(({ value, label }, index) => (
      <option key={index} value={value} className="bg-white text-black">
        {label}
      </option>
    ));
    return widget.isMenu ? (
      <select
        {...shared}
        required={widget.isRequired}
        value={chosen[0] ?? ""}
        onChange={(event) =>
          set(event.target.value ? [event.target.value] : [])
        }
        style={text}
      >
        {!widget.options.some(({ value }) => !value.trim()) && (
          <option value="" className="bg-white text-black">
            {" "}
          </option>
        )}
        {options}
      </select>
    ) : (
      <select
        {...shared}
        multiple
        size={2}
        required={widget.isRequired}
        value={[...chosen]}
        onChange={({ target }) => {
          const picked = [...target.selectedOptions].map(({ value }) => value);
          set(widget.isMultiple ? picked : picked.slice(-1));
        }}
        style={{ ...text, color: look.color }}
        className={cn(shared.className, "bg-white")}
      >
        {options}
      </select>
    );
  }
  const value =
    widget.kind === "text"
      ? answerOf(answers, widget)
      : (answerOf(answers, widget)[0] ?? "");
  if (widget.kind === "text" && widget.multiline)
    return (
      <textarea
        {...shared}
        required={widget.isRequired}
        value={value}
        maxLength={widget.most || undefined}
        onChange={(event) => set(event.target.value)}
        spellCheck={false}
        style={{ ...text, lineHeight: 1.2, resize: "none" }}
      />
    );
  const cells = widget.kind === "text" ? widget.cells : 0;
  const cell = cells ? (box.width * scale) / cells : 0;
  return (
    <>
      <input
        {...shared}
        type="text"
        autoComplete="off"
        required={widget.isRequired}
        value={value}
        list={widget.kind === "choice" ? `${widget.id}-options` : undefined}
        maxLength={(widget.kind === "text" && widget.most) || undefined}
        onChange={(event) =>
          set(
            widget.kind === "text"
              ? event.target.value
              : event.target.value
                ? [event.target.value]
                : [],
          )
        }
        spellCheck={false}
        style={{
          ...text,
          // Letters of a typewriter are all 0.6 as wide as they are tall, so they can be spread over the cells.
          ...(cells > 0 && {
            fontFamily: cssFamily("mono"),
            letterSpacing: cell - size * scale * 0.6,
            padding: `0 0 0 ${(cell - size * scale * 0.6) / 2}px`,
          }),
        }}
      />
      {widget.kind === "choice" && (
        <datalist id={`${widget.id}-options`}>
          {widget.options.map(({ value: option, label }, index) => (
            <option key={index} value={option}>
              {label}
            </option>
          ))}
        </datalist>
      )}
    </>
  );
};

/** All fields of one page, shown the way they will be in the file. */
export const FieldLayer = ({
  widgets,
  page,
  size,
  scale,
  answers,
  onChange,
  showMissing,
}: {
  /** The fields of the whole file, since some answers appear on several pages. */
  widgets: readonly Widget[];
  page: number;
  size: Size;
  scale: number;
  answers: Answers;
  onChange: (change: (answers: Answers) => Answers) => void;
  /** Marks required fields that are still empty. */
  showMissing: ReadonlySet<string>;
}) => {
  const drawn = widgets
    .filter((widget) => widget.page === page && !widget.isReadOnly)
    .map((widget) => ({
      widget,
      ...drawWidget(widget, answerOf(answers, widget), measureLine),
    }));
  return (
    <div data-testid="fields" className="absolute inset-0">
      <svg
        viewBox={`0 0 ${size.width} ${size.height}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      >
        {drawn.map(({ widget, marks }) => (
          <g key={widget.id} transform={placeContent(widget)}>
            {marks.map((mark, index) => (
              <MarkView key={index} mark={mark} />
            ))}
          </g>
        ))}
      </svg>
      {drawn.map(({ widget, size: letters, fits }) => (
        <FieldInput
          key={widget.id}
          widget={widget}
          widgets={widgets}
          answers={answers}
          onChange={onChange}
          scale={scale}
          size={letters}
          fits={fits}
          isMissing={showMissing.has(widget.name)}
        />
      ))}
    </div>
  );
};
