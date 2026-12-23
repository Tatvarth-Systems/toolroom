"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Moon, Plus, Shuffle, Sun, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { parseColor, readableOn } from "@/lib/color";
import { cn } from "@/lib/utils";

import { CodeOutput } from "../_kit/code-output";
import { fillRadial } from "../_kit/gradient-canvas";
import { ImageDownload } from "../_kit/image-size";
import { PresetRow, type Preset } from "../_kit/preset-row";
import { Slider } from "../_kit/slider";
import {
  fadeOut,
  MAX_SPOTS,
  meshCss,
  MIN_SPOTS,
  moveSpot,
  shiftLightness,
  shuffleMesh,
  type Mesh,
  type Spot,
} from "./logic";

const PRESETS: readonly Preset<Mesh>[] = [
  {
    name: "Peach sky",
    value: {
      background: "#ffd9c2",
      spots: [
        { x: 12, y: 18, color: "#ff9a76", reach: 55 },
        { x: 85, y: 12, color: "#ffd166", reach: 50 },
        { x: 78, y: 82, color: "#f28ab2", reach: 58 },
        { x: 20, y: 88, color: "#b9a5f0", reach: 55 },
      ],
    },
  },
  {
    name: "Tide pool",
    value: {
      background: "#bfe8dd",
      spots: [
        { x: 15, y: 25, color: "#4fb7a9", reach: 55 },
        { x: 80, y: 20, color: "#8ed1f0", reach: 52 },
        { x: 65, y: 85, color: "#f5e6a8", reach: 50 },
        { x: 10, y: 90, color: "#5a8fd0", reach: 48 },
      ],
    },
  },
  {
    name: "After dark",
    value: {
      background: "#141833",
      spots: [
        { x: 18, y: 20, color: "#4b2a86", reach: 58 },
        { x: 85, y: 30, color: "#0e5c73", reach: 55 },
        { x: 60, y: 90, color: "#8a2f63", reach: 52 },
      ],
    },
  },
  {
    name: "Orchard",
    value: {
      background: "#eef3c7",
      spots: [
        { x: 10, y: 80, color: "#93c76b", reach: 55 },
        { x: 50, y: 10, color: "#fbe38a", reach: 50 },
        { x: 90, y: 70, color: "#f3a183", reach: 55 },
      ],
    },
  },
];

/** Returns the CSS background of a mesh as inline styles. */
const meshStyle = ({ background, spots }: Mesh) => ({
  backgroundColor: background,
  backgroundImage: spots
    .map(
      ({ x, y, color, reach }) =>
        `radial-gradient(at ${x}% ${y}%, ${color} 0%, ${fadeOut(color)} ${reach}%)`,
    )
    .join(","),
});

/** Draws a mesh on a canvas, bottom spot first. */
const drawMesh =
  ({ background, spots }: Mesh) =>
  (context: CanvasRenderingContext2D, width: number, height: number) => {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    [...spots].reverse().forEach(({ x, y, color, reach }) =>
      fillRadial(context, width, height, { x, y }, [
        { color, at: 0 },
        { color: fadeOut(color), at: reach },
      ]),
    );
  };

/** Builds soft backgrounds from spots of color that can be dragged around. */
const MeshGradientGenerator = () => {
  const [mesh, setMesh] = useState<Mesh>(PRESETS[0].value);
  const [active, setActive] = useState(0);
  const [handles, setHandles] = useState(true);
  const area = useRef<HTMLDivElement>(null);
  const { background, spots } = mesh;
  const selected = Math.min(active, spots.length - 1);
  const spot = spots[selected];

  /** Replaces one spot. */
  const changeSpot = (index: number, next: Spot) =>
    setMesh({
      ...mesh,
      spots: spots.map((old, i) => (i === index ? next : old)),
    });

  /** Moves a spot along with the pointer while it is held down. */
  const drag = (event: PointerEvent, index: number) => {
    const box = area.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    changeSpot(
      index,
      moveSpot(
        spots[index],
        ((event.clientX - box.left) / box.width) * 100,
        ((event.clientY - box.top) / box.height) * 100,
      ),
    );
  };

  /** Moves a spot with the arrow keys. */
  const nudge = (event: KeyboardEvent, index: number) => {
    const shift = {
      ArrowLeft: [-2, 0],
      ArrowRight: [2, 0],
      ArrowUp: [0, -2],
      ArrowDown: [0, 2],
    }[event.key];
    if (!shift) return;
    event.preventDefault();
    const { x, y } = spots[index];
    changeSpot(index, moveSpot(spots[index], x + shift[0], y + shift[1]));
  };

  return (
    <div className="space-y-6">
      <div
        ref={area}
        className="relative aspect-video overflow-hidden rounded-card border border-border-strong"
        style={meshStyle(mesh)}
      >
        {handles &&
          spots.map(({ x, y, color }, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Spot ${index + 1}. Drag it or use the arrow keys to move it.`}
              aria-pressed={index === selected}
              className={cn(
                "absolute grid size-9 -translate-1/2 cursor-grab touch-none place-items-center rounded-full border-2 border-white text-xs font-semibold shadow-md active:cursor-grabbing",
                index === selected && "ring-2 ring-black/70",
              )}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                backgroundColor: color,
                color: readableOn(parseColor(color)!),
              }}
              onFocus={() => setActive(index)}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                setActive(index);
              }}
              onPointerMove={(event) => drag(event, index)}
              onKeyDown={(event) => nudge(event, index)}
            >
              {index + 1}
            </button>
          ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setMesh(shuffleMesh(spots.length, Math.random))}>
          <Shuffle aria-hidden="true" />
          Surprise me
        </Button>
        <Button
          variant="secondary"
          onClick={() => setMesh(shiftLightness(mesh, -0.08))}
        >
          <Moon aria-hidden="true" />
          Darker
        </Button>
        <Button
          variant="secondary"
          onClick={() => setMesh(shiftLightness(mesh, 0.08))}
        >
          <Sun aria-hidden="true" />
          Lighter
        </Button>
        <Checkbox
          label="Show the spots"
          checked={handles}
          onChange={(event) => setHandles(event.target.checked)}
          className="ml-auto"
        />
      </div>
      <PresetRow presets={PRESETS} look={meshStyle} onPick={setMesh} />
      <div className="grid gap-5 rounded-lg border border-border p-4 sm:grid-cols-3">
        <ColorField
          label="Background"
          value={background}
          onChange={(color) => setMesh({ ...mesh, background: color })}
        />
        <ColorField
          key={selected}
          label={`Spot ${selected + 1}`}
          value={spot.color}
          onChange={(color) => changeSpot(selected, { ...spot, color })}
        />
        <Slider
          label={`Size of spot ${selected + 1}`}
          unit="%"
          min={20}
          max={100}
          value={spot.reach}
          onChange={(reach) => changeSpot(selected, { ...spot, reach })}
        />
        <div className="flex flex-wrap gap-2 sm:col-span-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={spots.length >= MAX_SPOTS}
            onClick={() => {
              setMesh({
                ...mesh,
                spots: [...spots, { ...spot, x: 50, y: 50 }],
              });
              setActive(spots.length);
            }}
          >
            <Plus aria-hidden="true" />
            Add a spot
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={spots.length <= MIN_SPOTS}
            onClick={() =>
              setMesh({
                ...mesh,
                spots: spots.filter((_, index) => index !== selected),
              })
            }
          >
            <Trash2 aria-hidden="true" />
            Remove spot {selected + 1}
          </Button>
        </div>
      </div>
      <CodeOutput label="CSS" code={meshCss(mesh)} />
      <ImageDownload draw={drawMesh(mesh)} filename="mesh-gradient" />
    </div>
  );
};

export default MeshGradientGenerator;
