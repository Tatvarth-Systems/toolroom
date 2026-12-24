"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { CHECKERBOARD } from "@/tools/design/_kit/css";
import { Slider } from "@/tools/design/_kit/slider";
import { SpotGrid } from "@/tools/image/_kit/spot-grid";
import type { Spot } from "@/tools/image/_kit/watermark-plan";
import { readLogo } from "@/tools/image/add-watermark-to-image/logo";
import { PictureButton } from "@/tools/pdf/_marks/picture-button";

export type Logo = {
  /** The picture as a data: address. */
  data: string;
  place: Spot;
  /** Width in percent of the width of the picture. */
  size: number;
};

/** Settings of the logo. */
export const LogoFields = ({
  logo,
  onChange,
}: {
  logo?: Logo;
  onChange: (logo?: Logo) => void;
}) => {
  const [error, setError] = useState<string>();

  /** Takes a new logo and keeps its place. */
  const open = (file: File) =>
    readLogo(file).then(
      (data) => {
        setError(undefined);
        onChange({ place: "bottom-right", size: 18, ...logo, data });
      },
      (problem: Error) => setError(problem.message),
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <PictureButton onFile={(file) => void open(file)}>
          {logo ? "Another logo" : "Add a logo"}
        </PictureButton>
        {logo ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- a data: address needs no loader */}
            <img
              src={logo.data}
              alt="Your logo"
              className="h-10 max-w-32 rounded border border-border object-contain p-1"
              style={{ background: CHECKERBOARD }}
            />
            <Button variant="ghost" size="sm" onClick={() => onChange()}>
              <Trash2 aria-hidden="true" />
              Remove logo
            </Button>
          </>
        ) : (
          <span className="text-sm text-muted">
            A PNG with a see-through background looks best.
          </span>
        )}
      </div>
      {error && <StatusLine error={error} />}
      {logo && (
        <div className="flex flex-wrap items-start gap-6">
          <SpotGrid
            label="Place of the logo"
            value={logo.place}
            onChange={(place) => onChange({ ...logo, place })}
          />
          <div className="w-56">
            <Slider
              label="Size of the logo"
              unit="%"
              min={4}
              max={60}
              value={logo.size}
              onChange={(size) => onChange({ ...logo, size })}
            />
          </div>
        </div>
      )}
    </div>
  );
};
