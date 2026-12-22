"use client";

import { useState } from "react";
import { Moon, Sun, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useNow } from "@/tools/developer/_kit/use-now";

import { formatLongDay } from "../_kit/calendar";
import { useHash } from "../_kit/use-hash";
import {
  ClockStylePicker,
  useLocalZone,
  ZonePicker,
} from "../_kit/zone-picker";
import {
  clockText,
  dayShift,
  gapFrom,
  placeName,
  wallAt,
  type ClockStyle,
} from "../_kit/zones";
import {
  FIRST_PLACES,
  isDaytime,
  MOST_PLACES,
  PREFIX,
  readPlaces,
  writePlaces,
} from "./logic";

/** Live clocks for a list of places, kept in the page address so it can be bookmarked or shared. */
const WorldClock = () => {
  const now = useNow();
  const local = useLocalZone();
  const hash = useHash(PREFIX);
  const [picked, setPicked] = useState<string[]>();
  const [style, setStyle] = useState<ClockStyle>("12");
  const zones = picked ?? readPlaces(hash) ?? FIRST_PLACES;
  const here = now ? wallAt(now * 1000, local) : undefined;
  const seconds = String(now % 60).padStart(2, "0");

  /** Changes the list and writes it to the page address. */
  const change = (next: string[]) => {
    setPicked(next);
    window.history.replaceState(null, "", `#${writePlaces(next)}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border-strong bg-surface-muted px-5 py-4">
        <div>
          <p className="text-sm text-muted">
            {here ? `Your time, ${placeName(local)}` : "Your time"}
          </p>
          <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
            {here
              ? clockText(here.minutes, style).replace(
                  /^(\S+)/,
                  `$1:${seconds}`,
                )
              : "--:--"}
          </p>
          <p className="mt-1 text-sm">
            {here ? formatLongDay(here.day) : "\u00a0"}
          </p>
        </div>
        <ClockStylePicker value={style} onChange={setStyle} />
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {zones.map((zone) => {
          const wall = now ? wallAt(now * 1000, zone) : undefined;
          const shift = wall && here && dayShift(wall.day, here.day);
          const Icon = wall && isDaytime(wall.minutes) ? Sun : Moon;
          return (
            <li
              key={zone}
              className="rounded-card border border-border bg-surface-muted/40 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="pt-1.5 text-sm font-medium">{placeName(zone)}</p>
                {zones.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="-mt-1 -mr-2"
                    aria-label={`Remove ${placeName(zone)}`}
                    onClick={() =>
                      change(zones.filter((other) => other !== zone))
                    }
                  >
                    <X aria-hidden="true" />
                  </Button>
                )}
              </div>
              <p className="flex items-center gap-2 text-2xl font-semibold tabular-nums">
                {wall ? clockText(wall.minutes, style) : "--:--"}
                {wall && (
                  <Icon aria-hidden="true" className="size-4 text-muted" />
                )}
              </p>
              <p className="mt-1 text-xs text-muted">
                {wall && here
                  ? [
                      formatLongDay(wall.day),
                      ...(shift ? [shift] : []),
                      gapFrom(wall.offset, here.offset),
                    ].join(", ")
                  : "\u00a0"}
              </p>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full sm:w-72">
          {zones.length < MOST_PLACES && (
            <ZonePicker
              label="Add a place"
              value=""
              placeholder="Choose"
              onChange={(zone) => {
                if (zone && !zones.includes(zone)) change([...zones, zone]);
              }}
            />
          )}
        </div>
        {now > 0 && (
          <CopyButton
            value={`${window.location.origin}${window.location.pathname}#${writePlaces(zones)}`}
            label="Copy a link to these clocks"
          />
        )}
      </div>
    </div>
  );
};

export default WorldClock;
