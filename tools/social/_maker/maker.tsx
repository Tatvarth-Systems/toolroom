"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { Type } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { PresetRow } from "@/tools/design/_kit/preset-row";
import type { Dress } from "@/tools/image/_kit/dress";
import { MarkEditor } from "@/tools/image/_kit/mark-editor";
import { MarkActions, MarkFields } from "@/tools/image/_kit/mark-fields";
import type { Mark } from "@/tools/image/_kit/marks";
import { runJob } from "@/tools/image/_kit/run-job";
import { SaveWork } from "@/tools/image/_kit/save-work";
import {
  MARK_STYLE,
  useMarks,
  type MarkStyle,
} from "@/tools/image/_kit/use-marks";
import {
  isOpen,
  usePictures,
  type OpenPicture,
} from "@/tools/image/_kit/use-pictures";
import { useLeaveWarning } from "@/tools/pdf/_editor/use-leave-warning";

import type { ImageSize } from "../_kit/image-sizes";
import type { Ground } from "./ground";
import { FIRST_GROUNDS, GroundFields, type Grounds } from "./ground-fields";
import { Guides, guideText } from "./guides";
import { LogoFields, type Logo } from "./logo-fields";
import { placeTexts, refitTexts, textArea, type Template } from "./templates";
import { useFinished } from "./use-finished";
import { useGround } from "./use-ground";

const FORMATS = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
] as const;

/** What an added text looks like. */
const STYLE: MarkStyle = {
  ...MARK_STYLE,
  colors: { ...MARK_STYLE.colors, text: "#ffffff" },
  letters: 9,
  align: "center",
  ground: "none",
  groundColor: "#000000",
};

/** Takes over the background of a template. */
const withGround = (grounds: Grounds, { ground }: Template): Grounds => ({
  ...grounds,
  kind: ground.kind,
  [ground.kind]: ground,
});

/** Shows a template by its colors. */
const swatch = ({ ground }: Template) => ({
  background:
    ground.kind === "color"
      ? ground.color
      : `linear-gradient(${ground.angle}deg, ${ground.from}, ${ground.to})`,
});

/** The picture in one size, with its texts. Another size starts a new one with the same texts. */
const Editor = ({
  size,
  start,
  templates,
  ground,
  photo,
  logo,
  onTemplate,
  sizeField,
  onSize,
  onClear,
  isCutOut,
  Preview,
  children,
}: {
  size: ImageSize;
  start: readonly Mark[];
  templates: readonly Template[];
  ground: Ground;
  photo?: OpenPicture;
  logo?: Logo;
  onTemplate: (template: Template) => void;
  /** Draws the choice of sizes, which hands the texts on. */
  sizeField: (onChange: (id: string) => void) => ReactNode;
  onSize: (id: string, marks: readonly Mark[]) => void;
  onClear: () => void;
  isCutOut?: boolean;
  Preview?: MakerProps["Preview"];
  /** Settings of the background and the logo. */
  children: ReactNode;
}) => {
  const state = useMarks({ size, style: STYLE, start: () => start });
  const [hasGuides, setHasGuides] = useState(true);
  const [format, setFormat] = useState<"jpg" | "png">("jpg");
  const bitmap = useGround(size, ground, photo);
  const guide = guideText(size);

  const watermark: Dress["watermark"] = logo && {
    place: logo.place,
    size: logo.size,
    angle: 0,
    // A person who was cut out stands on the lower edge.
    space: isCutOut ? 0 : 4,
    opacity: 100,
    content: { kind: "logo", data: logo.data },
  };
  const dress = { marks: state.marks, watermark };
  const finished = useFinished(Preview && bitmap, dress, size);
  const work = JSON.stringify([
    size.id,
    ground,
    photo?.id,
    state.marks,
    logo,
    format,
  ]);
  const [saved, setSaved] = useState(work);
  useLeaveWarning(work !== saved);

  /** Makes the file, and a smaller one when the platform wouldn't take it. */
  const run = async () => {
    const order = {
      size: { width: size.width, height: size.height },
      ground,
      photo: photo && { file: photo.file, page: photo.page },
      dress,
      recipe: { format, quality: format === "png" ? 100 : 92 },
    };
    let made = await runJob("design", order);
    if (size.most && made.data.length > size.most)
      made = await runJob("design", {
        ...order,
        recipe: {
          ...order.recipe,
          limit: { most: size.most, keepPixels: true },
        },
      });
    return [
      {
        ...made,
        name: `${size.id}-${made.width}x${made.height}.${made.format}`,
      },
    ];
  };

  return (
    <div className="space-y-5">
      <PresetRow
        presets={templates.map((value) => ({ name: value.name, value }))}
        look={swatch}
        onPick={(template) => {
          state.replace(placeTexts(template, textArea(size)));
          onTemplate(template);
        }}
      />
      <OptionBar>
        {sizeField((id) => onSize(id, state.marks))}
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            state.add(
              state.make("text", {
                x: size.width / 2,
                // Lies below the last one, and starts again at the top when there is no room.
                y: size.height * (0.2 + ((state.marks.length * 0.15) % 0.7)),
              }),
            )
          }
        >
          <Type aria-hidden="true" />
          Add text
        </Button>
        <MarkActions state={state} size={size} />
        {guide && (
          <Checkbox
            label="Show guides"
            checked={hasGuides}
            onChange={(event) => setHasGuides(event.target.checked)}
          />
        )}
      </OptionBar>
      {bitmap ? (
        <MarkEditor
          picture={bitmap}
          size={size}
          state={state}
          dress={{ watermark }}
        >
          {guide && hasGuides && <Guides size={size} />}
        </MarkEditor>
      ) : (
        <div className="h-[65vh] rounded-lg border border-border bg-surface-muted" />
      )}
      {(guide || size.note) && (
        <p className="text-sm text-muted">
          {[
            guide && hasGuides && `${guide} The guides aren't saved.`,
            size.note,
          ]
            .filter(Boolean)
            .join(" ")}
        </p>
      )}
      <MarkFields state={state} size={size} />
      {children}
      {Preview && finished && <Preview picture={finished} size={size} />}
      <SaveWork
        work={work}
        run={run}
        clearLabel="Start over"
        onClear={onClear}
        onSaved={() => setSaved(work)}
      >
        <InlineSelect
          label="Save as"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        <span className="text-sm text-muted tabular-nums">
          {size.width} × {size.height} pixels
        </span>
      </SaveWork>
    </div>
  );
};

type MakerProps = {
  sizes: readonly ImageSize[];
  templates: readonly Template[];
  /** Takes a person or thing that was cut out instead of a logo. */
  isCutOut?: boolean;
  /** Shows the finished picture where people will meet it. */
  Preview?: ComponentType<{ picture: ImageBitmap; size: ImageSize }>;
};

/** Everything that is kept while the size changes. */
const Workshop = ({
  sizes,
  templates,
  isCutOut,
  Preview,
  onClear,
}: MakerProps & { onClear: () => void }) => {
  const [{ size, start }, setBoard] = useState(() => ({
    size: sizes[0],
    start: placeTexts(templates[0], textArea(sizes[0])) as readonly Mark[],
  }));
  const [grounds, setGrounds] = useState(() =>
    withGround(FIRST_GROUNDS, templates[0]),
  );
  const [logo, setLogo] = useState<Logo>();
  const photos = usePictures({ single: true, preview: 1600 });
  const photo = photos.entries.find(isOpen);
  // Until there is a photo, the color stays, so that light text can still be read.
  const ground =
    grounds[grounds.kind === "photo" && !photo ? "color" : grounds.kind];

  return (
    <Editor
      key={size.id}
      size={size}
      start={start}
      templates={templates}
      ground={ground}
      photo={ground.kind === "photo" ? photo : undefined}
      logo={logo}
      onTemplate={(template) => setGrounds(withGround(grounds, template))}
      sizeField={(onChange) =>
        sizes.length > 1 && (
          <InlineSelect
            label="For"
            value={size.id}
            options={sizes.map(({ id, platform, use, width, height }) => ({
              value: id,
              label: `${platform}: ${use} (${width} × ${height})`,
            }))}
            onChange={onChange}
          />
        )
      }
      onSize={(id, marks) => {
        const next = sizes.find((one) => one.id === id)!;
        setBoard({
          size: next,
          start: refitTexts(marks, textArea(size), textArea(next)),
        });
      }}
      onClear={onClear}
      isCutOut={isCutOut}
      Preview={Preview}
    >
      <GroundFields grounds={grounds} onChange={setGrounds} photos={photos} />
      <LogoFields logo={logo} onChange={setLogo} isLarge={isCutOut} />
    </Editor>
  );
};

/** Makes a picture of a set size from a background, texts and a logo. The first size and template are the start. */
export const Maker = (props: MakerProps) => {
  const [round, setRound] = useState(0);
  return (
    <Workshop key={round} {...props} onClear={() => setRound(round + 1)} />
  );
};
