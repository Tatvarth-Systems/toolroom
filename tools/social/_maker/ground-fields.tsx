"use client";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatusLine } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { PictureDrop } from "@/tools/image/_kit/picture-drop";
import type { PicturesState } from "@/tools/image/_kit/use-pictures";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import type { Ground } from "./ground";

type GroundOf<K extends Ground["kind"]> = Extract<Ground, { kind: K }>;

/** The settings of every kind of background, so that switching loses nothing. */
export type Grounds = {
  kind: Ground["kind"];
  color: GroundOf<"color">;
  gradient: GroundOf<"gradient">;
  photo: GroundOf<"photo">;
};

export const FIRST_GROUNDS: Grounds = {
  kind: "color",
  color: { kind: "color", color: "#1e293b" },
  gradient: { kind: "gradient", from: "#0c1445", to: "#4338ca", angle: 180 },
  photo: { kind: "photo", view: { x: 0.5, y: 0.5, zoom: 1 }, dark: 30 },
};

const KINDS = [
  { value: "color", label: "Color" },
  { value: "gradient", label: "Gradient" },
  { value: "photo", label: "Photo" },
] as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#f5f0e6", label: "Cream" },
  { value: "#fde047", label: "Yellow" },
  { value: "#ea580c", label: "Orange" },
  { value: "#0f766e", label: "Teal" },
  { value: "#1e293b", label: "Dark blue" },
] as const;

/** Settings of what lies behind the text. */
export const GroundFields = ({
  grounds,
  onChange,
  photos,
}: {
  grounds: Grounds;
  onChange: (grounds: Grounds) => void;
  photos: PicturesState;
}) => {
  const { kind, color, gradient, photo } = grounds;
  const [entry] = photos.entries;

  /** Changes the gradient. */
  const bend = (next: Partial<Grounds["gradient"]>) =>
    onChange({ ...grounds, gradient: { ...gradient, ...next } });
  /** Changes which part of the photo shows. */
  const look = (next: Partial<Grounds["photo"]["view"]>) =>
    onChange({
      ...grounds,
      photo: { ...photo, view: { ...photo.view, ...next } },
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <SegmentedControl
          label="Background"
          value={kind}
          options={KINDS}
          onChange={(next) => onChange({ ...grounds, kind: next })}
        />
        {kind === "color" && (
          <ColorChoice
            label="Color"
            value={color.color}
            colors={COLORS}
            onChange={(next) =>
              onChange({ ...grounds, color: { kind: "color", color: next } })
            }
          />
        )}
        {kind === "gradient" && (
          <>
            <ColorChoice
              label="From"
              value={gradient.from}
              colors={[]}
              onChange={(from) => bend({ from })}
            />
            <ColorChoice
              label="To"
              value={gradient.to}
              colors={[]}
              onChange={(to) => bend({ to })}
            />
            <div className="w-56">
              <Slider
                label="Direction"
                unit="°"
                min={0}
                max={360}
                value={gradient.angle}
                onChange={(angle) => bend({ angle })}
              />
            </div>
          </>
        )}
      </div>
      {kind === "photo" && (
        <>
          <PictureDrop
            pictures={photos}
            title={
              entry ? "Drop another photo" : "Drop a photo for the background"
            }
            multiple={false}
            compact={Boolean(entry)}
          />
          {entry?.error && (
            <StatusLine error={`${entry.file.name}: ${entry.error}`} />
          )}
          {entry?.look && (
            <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
              <Slider
                label="Closer"
                unit="%"
                min={100}
                max={400}
                value={Math.round(photo.view.zoom * 100)}
                onChange={(value) => look({ zoom: value / 100 })}
              />
              <Slider
                label="Left to right"
                unit="%"
                min={0}
                max={100}
                value={Math.round(photo.view.x * 100)}
                onChange={(value) => look({ x: value / 100 })}
              />
              <Slider
                label="Top to bottom"
                unit="%"
                min={0}
                max={100}
                value={Math.round(photo.view.y * 100)}
                onChange={(value) => look({ y: value / 100 })}
              />
              <Slider
                label="Darken"
                unit="%"
                min={0}
                max={80}
                value={photo.dark}
                onChange={(dark) =>
                  onChange({ ...grounds, photo: { ...photo, dark } })
                }
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
