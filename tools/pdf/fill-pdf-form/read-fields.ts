import type { ViewerDocument } from "../_kit/viewer";
import type { Box } from "../_marks/marks";
import type { FieldLook } from "./layout";

/** One place on a page where a field is shown. A field can have several. */
export type Widget = {
  /** What the file calls it, made of its object number. */
  id: string;
  page: number;
  /** Full name of its field. Places with the same name share their answer. */
  name: string;
  /** What a person would call it. */
  label: string;
  /** Its place on the page as people see it. */
  box: Box;
  /** How far its content is turned clockwise against the page as seen. */
  turn: number;
  look: FieldLook;
  isRequired: boolean;
  isReadOnly: boolean;
} & (
  | {
      kind: "text";
      value: string;
      multiline: boolean;
      cells: number;
      most: number;
    }
  | {
      kind: "choice";
      value: readonly string[];
      options: readonly { value: string; label: string }[];
      /** Opens a list instead of showing it. */
      isMenu: boolean;
      isEditable: boolean;
      isMultiple: boolean;
    }
  | {
      kind: "check" | "radio";
      value: boolean;
      /** What it stands for. Places of a field with the same meaning go on and off together. */
      means: string;
      staysOn: boolean;
    }
);

export type FormInfo = {
  widgets: readonly Widget[];
  /** Places for a certificate-based signature, which can't be filled here. */
  signatures: number;
  hasScripts: boolean;
  /** Made with a kind of form that only Adobe's programs can show. */
  isXfa: boolean;
};

/** What pdf.js tells about a field. */
type Raw = {
  id: string;
  subtype?: string;
  fieldType?: string | null;
  fieldName?: string;
  fieldValue?: unknown;
  fieldFlags?: number;
  alternativeText?: string;
  rect: number[];
  rotation?: number;
  hidden?: boolean;
  readOnly?: boolean;
  required?: boolean;
  multiLine?: boolean;
  comb?: boolean;
  maxLen?: number;
  textAlignment?: number | null;
  checkBox?: boolean;
  radioButton?: boolean;
  exportValue?: string;
  buttonValue?: string | null;
  combo?: boolean;
  multiSelect?: boolean;
  options?: { exportValue: string | null; displayValue: string | null }[];
  backgroundColor?: ArrayLike<number> | null;
  borderColor?: ArrayLike<number> | null;
  borderStyle?: { width: number; style: number };
  defaultAppearanceData?: {
    fontSize: number;
    fontName: string;
    fontColor: ArrayLike<number> | null;
  };
  actions?: Record<string, unknown> | null;
};

/** Bits that say more about a field. */
const [STAYS_ON, EDITABLE] = [1 << 14, 1 << 18];

/** Number of the border style that is a line below. */
const UNDERLINE = 5;

/** Writes a color as HEX. */
const toHex = (channels?: ArrayLike<number> | null): string | undefined =>
  channels?.length === 3
    ? `#${Array.from(channels, (value) => value.toString(16).padStart(2, "0")).join("")}`
    : undefined;

/** Reads how a field looks. */
const readLook = ({
  defaultAppearanceData: letters,
  backgroundColor,
  borderColor,
  borderStyle,
  textAlignment,
}: Raw): FieldLook => {
  const font = letters?.fontName ?? "";
  return {
    font: /cour|cobo|coit|cobi|mono|typewriter/i.test(font)
      ? "mono"
      : /^ti(ro|bo|it|bi)$|times|roman|georgia|garamond|minion|(?<!sans)serif/i.test(
            font,
          )
        ? "serif"
        : "sans",
    bold: /bold|black|^(he|ti|co)b[oi]$/i.test(font),
    italic: /italic|oblique|^(he|ti|co)(it|bi)$/i.test(font),
    size: Math.max(0, letters?.fontSize ?? 0),
    color: toHex(letters?.fontColor) ?? "#000000",
    align: (["start", "middle", "end"] as const)[textAlignment ?? 0] ?? "start",
    background: toHex(backgroundColor),
    border: toHex(borderColor),
    thickness: borderColor ? (borderStyle?.width ?? 1) : 0,
    isUnderlined: borderStyle?.style === UNDERLINE,
  };
};

/** Makes a readable label out of what the author wrote for a field, or out of its name. */
const readLabel = ({ alternativeText, fieldName = "" }: Raw): string =>
  alternativeText?.trim() ||
  fieldName
    .split(".")
    .at(-1)!
    .replace(/\[\d+\]/g, "")
    .replace(/_+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .trim() ||
  "Field";

/** Turns what pdf.js tells into a widget, or gives undefined for buttons, signatures and hidden fields. */
export const toWidget = (
  raw: Raw,
  page: number,
  pageTurn: number,
  place: (x: number, y: number) => readonly number[],
): Widget | undefined => {
  if (raw.subtype !== "Widget" || raw.hidden) return undefined;
  const [a, b] = [
    place(raw.rect[0], raw.rect[1]),
    place(raw.rect[2], raw.rect[3]),
  ];
  const box = {
    x: Math.min(a[0], b[0]),
    y: Math.min(a[1], b[1]),
    width: Math.abs(a[0] - b[0]),
    height: Math.abs(a[1] - b[1]),
  };
  if (box.width < 1 || box.height < 1) return undefined;
  const flags = raw.fieldFlags ?? 0;
  const shared = {
    id: raw.id,
    page,
    name: raw.fieldName || raw.id,
    label: readLabel(raw),
    box,
    turn: (((pageTurn - (raw.rotation ?? 0)) % 360) + 360) % 360,
    look: readLook(raw),
    isRequired: Boolean(raw.required),
    isReadOnly: Boolean(raw.readOnly),
  };
  if (raw.fieldType === "Tx")
    return {
      ...shared,
      kind: "text",
      value: String(raw.fieldValue ?? "").replace(/\r\n?/g, "\n"),
      multiline: Boolean(raw.multiLine),
      cells: raw.comb ? (raw.maxLen ?? 0) : 0,
      most: raw.maxLen ?? 0,
    };
  if (raw.fieldType === "Ch")
    return {
      ...shared,
      kind: "choice",
      value: Array.isArray(raw.fieldValue) ? raw.fieldValue.map(String) : [],
      options: (raw.options ?? []).map(({ exportValue, displayValue }) => ({
        value: exportValue ?? displayValue ?? "",
        label: displayValue ?? exportValue ?? "",
      })),
      isMenu: Boolean(raw.combo),
      isEditable: Boolean(raw.combo && flags & EDITABLE),
      isMultiple: Boolean(raw.multiSelect),
    };
  if (raw.fieldType !== "Btn" || !(raw.checkBox || raw.radioButton))
    return undefined;
  const means = (raw.checkBox ? raw.exportValue : raw.buttonValue) ?? raw.id;
  return {
    ...shared,
    kind: raw.checkBox ? "check" : "radio",
    value: raw.fieldValue === means,
    means,
    staysOn: Boolean(raw.radioButton && flags & STAYS_ON),
  };
};

/** Reads all fields of a file and hides them in its page pictures, where boxes to type in take their place. */
export const readForm = async (document: ViewerDocument): Promise<FormInfo> => {
  const widgets: Widget[] = [];
  let signatures = 0;
  let hasScripts = false;
  for (let page = 0; page < document.numPages; page += 1) {
    const proxy = await document.getPage(page + 1);
    const viewport = proxy.getViewport({ scale: 1 });
    for (const raw of (await proxy.getAnnotations()) as Raw[]) {
      if (raw.subtype === "Widget" && raw.fieldType === "Sig") signatures += 1;
      const widget = toWidget(raw, page, viewport.rotation, (x, y) =>
        viewport.convertToViewportPoint(x, y),
      );
      if (!widget) continue;
      widgets.push(widget);
      hasScripts ||= Boolean(raw.actions && Object.keys(raw.actions).length);
      if (!widget.isReadOnly)
        document.annotationStorage.setValue(widget.id, { noView: true });
    }
  }
  const { info } = await document.getMetadata();
  return {
    widgets,
    signatures,
    hasScripts,
    isXfa: "IsXFAPresent" in info && info.IsXFAPresent === true,
  };
};
