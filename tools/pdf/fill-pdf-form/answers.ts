import type { Size } from "../_kit/paper";
import type { Mark } from "../_marks/marks";
import type { Measure } from "../_marks/measure";
import { drawButton, drawFrame, layOutList, layOutText } from "./layout";
import type { FillInput } from "./logic";
import type { Widget } from "./read-fields";

/** What was filled in: by name for text and lists, by place for boxes to tick. */
export type Answers = Readonly<
  Record<string, string | readonly string[] | boolean>
>;

export type Button = Extract<Widget, { kind: "check" | "radio" }>;

/** Whether a place is a box to tick or a round button. */
export const isButton = (widget: Widget): widget is Button =>
  widget.kind === "check" || widget.kind === "radio";

/** Names the answer that belongs to a place. */
const keyOf = (widget: Widget): string =>
  widget.kind === "text" || widget.kind === "choice" ? widget.name : widget.id;

/** Gives the answers that the file came with. */
export const firstAnswers = (widgets: readonly Widget[]): Answers =>
  Object.fromEntries(
    // The first place of a field decides, as all of them should say the same.
    [...widgets].reverse().map((widget) => [keyOf(widget), widget.value]),
  );

/** Reads the answer of a place. */
export const answerOf = <W extends Widget>(
  answers: Answers,
  widget: W,
): W["value"] => (answers[keyOf(widget)] ?? widget.value) as W["value"];

/** Ticks a box or takes the tick away, along with what depends on it. */
export const press = (
  answers: Answers,
  widget: Button,
  widgets: readonly Widget[],
): Answers => {
  const isOn = !answerOf(answers, widget);
  if (!isOn && widget.staysOn) return answers;
  return {
    ...answers,
    ...Object.fromEntries(
      widgets.flatMap((other) =>
        other.name === widget.name &&
        (other.kind === "check" || other.kind === "radio")
          ? [[other.id, isOn && other.means === widget.means]]
          : [],
      ),
    ),
  };
};

/** Whether nothing was filled in. */
const isEmpty = (answer: string | readonly string[] | boolean): boolean =>
  typeof answer === "string"
    ? !answer.trim()
    : typeof answer === "boolean"
      ? !answer
      : !answer.some((entry) => entry.trim());

/** Counts the fields that can be filled, those that are, and names the required ones that are not. */
export const countFields = (widgets: readonly Widget[], answers: Answers) => {
  const fields = new Map<string, { isFilled: boolean; first: Widget }>();
  for (const widget of widgets) {
    if (widget.isReadOnly) continue;
    const known = fields.get(widget.name);
    const isFilled = known?.isFilled || !isEmpty(answerOf(answers, widget));
    fields.set(widget.name, { isFilled, first: known?.first ?? widget });
  }
  const all = [...fields.values()];
  return {
    all: all.length,
    filled: all.filter(({ isFilled }) => isFilled).length,
    missing: all
      .filter(({ isFilled, first }) => !isFilled && first.isRequired)
      .map(({ first }) => first),
  };
};

/** Size of a field in its own direction. */
export const ownSize = ({ box: { width, height }, turn }: Widget): Size =>
  turn % 180 ? { width: height, height: width } : { width, height };

/** Draws a field with its answer, the same way on screen and in the file. */
export const drawWidget = (
  widget: Widget,
  answer: Widget["value"],
  measure: Measure,
): { marks: Mark[]; size: number; fits: boolean } => {
  const { look } = widget;
  const room = ownSize(widget);
  if (isButton(widget))
    return {
      marks: drawButton(Boolean(answer), widget.kind, look, room),
      size: 0,
      fits: true,
    };
  const frame = drawFrame(look, room);
  if (widget.kind === "choice" && !widget.isMenu) {
    const chosen = answer as readonly string[];
    const list = layOutList(
      widget.options.map(({ value, label }) => ({
        label,
        isOn: chosen.includes(value),
      })),
      look,
      room,
    );
    return { marks: [...frame, ...list], size: look.size || 12, fits: true };
  }
  const text =
    widget.kind === "text"
      ? (answer as string)
      : (answer as readonly string[])
          .map(
            (entry) =>
              widget.options.find(({ value }) => value === entry)?.label ??
              entry,
          )
          .join(", ");
  const { marks, size, fits } = layOutText(
    text,
    look,
    room,
    measure,
    widget.kind === "text"
      ? { multiline: widget.multiline, cells: widget.cells }
      : {},
  );
  return { marks: [...frame, ...marks], size, fits };
};

/** Collects what the worker needs to write the answers into the file. */
export const toFields = (
  widgets: readonly Widget[],
  answers: Answers,
  measure: Measure,
): FillInput["fields"] =>
  widgets.map((widget) => {
    const answer = answerOf(answers, widget);
    const { id } = widget;
    const isChanged = String(answer) !== String(widget.value);
    if (widget.kind === "check" || widget.kind === "radio")
      return {
        id,
        kind: "button",
        isOn: Boolean(answer),
        isChanged,
        looks: [false, true].map(
          (isOn) => drawWidget(widget, isOn, measure).marks,
        ) as [Mark[], Mark[]],
      };
    return {
      id,
      kind: "text",
      value: answer as string | readonly string[],
      isChanged,
      ...(widget.kind === "choice" && {
        indices: (answer as readonly string[])
          .map((entry) =>
            widget.options.findIndex(({ value }) => value === entry),
          )
          .filter((index) => index >= 0)
          .sort((a, b) => a - b),
      }),
      marks: drawWidget(widget, answer, measure).marks,
    };
  });
