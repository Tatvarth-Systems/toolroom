import { absolute, gasZ, standardDensity, standardVolume } from "../_kit/gas";
import { boreArea } from "../_kit/pipes";

export type Section = {
  /** Outside diameter and wall in mm, length in km. */
  diameter: number;
  wall: number;
  length: number;
};

/** Returns the volume inside a section in m³, per km and in total. */
export const lineFill = ({ diameter, wall, length }: Section) => {
  const perKm = boreArea(diameter, wall) * 1000;
  return { perKm, total: perKm * length };
};

/** Finds how fast a liquid moves, how long it takes through the section, and how long a batch is. */
export const movement = (
  section: Section,
  /** m³ per hour. */
  flow: number,
  /** m³. */
  batch = 0,
) => {
  const { perKm, total } = lineFill(section);
  return {
    /** m/s. */
    speed: (flow / perKm) * (1000 / 3600),
    hours: total / flow,
    batchHours: batch / flow,
    batchKm: batch / perKm,
  };
};

/** Finds the gas in a section at a gauge pressure in bar: standard m³ and kg. */
export const gasHeld = (
  space: number,
  gauge: number,
  celsius: number,
  gravity: number,
): { z: number; volume: number; mass: number } | undefined => {
  const bar = absolute(gauge);
  const z = gasZ(bar, celsius, gravity);
  if (z === undefined) return undefined;
  const volume = standardVolume(space, bar, celsius, z);
  return { z, volume, mass: volume * standardDensity(gravity) };
};

/** Writes hours as days, hours and minutes. */
export const writeHours = (hours: number): string => {
  const minutes = Math.round(hours * 60);
  const days = Math.floor(minutes / 1440);
  return [
    days && `${days} d`,
    (days || minutes >= 60) && `${Math.floor((minutes % 1440) / 60)} h`,
    `${minutes % 60} min`,
  ]
    .filter(Boolean)
    .join(" ");
};
