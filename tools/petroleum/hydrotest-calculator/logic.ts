import { absolute } from "../_kit/gas";
import { boreArea, hoopPressure } from "../_kit/pipes";
import {
  waterCompressibility,
  waterDensity,
  waterExpansion,
} from "../_kit/water";

/**
 * Follows clause 12 of Engineers India's specification for hydrostatic testing of onshore pipelines
 * (6314-00-16-71-SP-55), which Indian tenders use widely. Its charts for water are replaced by IAPWS-IF97.
 * With 3 × 11.7 × 10⁻⁶ for steel, factor B agrees with table 1 there within 1.5% from 15 to 30 °C.
 * Read on 2026-12-30.
 */
const STEEL_EXPANSION = 3 * 11.7e-6;

/** Share by which the pipe widens, per bar and per ri ÷ t: 2 × (1 − 0.3²) ÷ 2.06 × 10⁶ bar. */
const PIPE_STRETCH = 0.884e-6;

/**
 * Limits of PNGRB's T4S regulations: 0.3 bar unaccounted, at least 24 hours, and no more than 95% of
 * SMYS. Gas lines: text of July 2025 with the amendment of 26 November 2026, which left these limits alone.
 * Oil and fuel lines: clause 4.10.2. Read on 2026-12-31.
 */
export const LIMIT = 0.3;

/** Water may be 6% more than theory before air is assumed (EIL, clause 7.8). */
export const AIR_LIMIT = 1.06;

export type Pipe = { /** mm */ diameter: number; /** mm */ wall: number };

/** Returns inside radius ÷ wall. */
const slimness = ({ diameter, wall }: Pipe): number =>
  (diameter / 2 - wall) / wall;

/** Returns the pressure change in bar per °C of water temperature, at a gauge pressure and temperature. */
export const barPerDegree = (pipe: Pipe, gauge: number, celsius: number) => {
  const bar = absolute(gauge);
  const b = waterExpansion(bar, celsius) - STEEL_EXPANSION;
  const a = waterCompressibility(bar, celsius);
  const stretch = PIPE_STRETCH * slimness(pipe);
  return { a, b, stretch, rate: b / (stretch + a) };
};

export type Hold = {
  /** Gauge pressures in bar and water temperatures in °C at the start and end. */
  startBar: number;
  endBar: number;
  startCelsius: number;
  endCelsius: number;
  /** Section length in km. */
  length: number;
};

/**
 * Compares the change in pressure with what the temperature explains. EIL reads the water factors at the end
 * of the test. Halfway between start and end is the same for small changes and right for larger ones.
 */
export const checkHold = (pipe: Pipe, hold: Hold) => {
  const { startBar, endBar, startCelsius, endCelsius, length } = hold;
  const factors = barPerDegree(
    pipe,
    (startBar + endBar) / 2,
    (startCelsius + endCelsius) / 2,
  );
  const degrees = endCelsius - startCelsius;
  const explained = factors.rate * degrees;
  const measured = endBar - startBar;
  const unexplained = measured - explained;
  const space = boreArea(pipe.diameter, pipe.wall) * length * 1000;
  return {
    ...factors,
    degrees,
    explained,
    measured,
    unexplained,
    isWithin: Math.abs(unexplained) <= LIMIT + 1e-9,
    /** Water in litres that an unexplained drop stands for. */
    litres: -unexplained * (factors.stretch + factors.a) * space * 1000,
  };
};

/** Compares the water drained for a pressure step with theory, to find air in the line. */
export const checkAir = (
  pipe: Pipe,
  {
    length,
    gauge,
    celsius,
    drop,
    drained,
    isWelded,
  }: {
    length: number;
    gauge: number;
    celsius: number;
    /** bar */
    drop: number;
    /** litres */
    drained: number;
    isWelded: boolean;
  },
) => {
  const space = boreArea(pipe.diameter, pipe.wall) * length * 1000;
  const { a, stretch } = barPerDegree(pipe, gauge, celsius);
  const factor = isWelded ? 1.02 : 1;
  const theory = (stretch + a) * space * drop * factor * 1000;
  return { a, stretch, space, factor, theory, ratio: drained / theory };
};

/**
 * Plans a test: the least pressure must be reached at the highest point, and the lowest point carries
 * the weight of the water on top of it.
 */
export const planTest = (
  pipe: Pipe,
  {
    design,
    multiple,
    strength,
    length,
    lowest,
    highest,
    gaugeAt,
    celsius,
  }: {
    /** bar */
    design: number;
    multiple: number;
    /** SMYS in MPa. */
    strength: number;
    length: number;
    /** Heights in m. */
    lowest: number;
    highest: number;
    gaugeAt: number;
    celsius: number;
  },
) => {
  const least = design * multiple;
  const perMetre = (waterDensity(absolute(least), celsius) * 9.80665) / 1e5;
  const bottom = least + (highest - lowest) * perMetre;
  const cap = hoopPressure(strength * 0.95, pipe.diameter, pipe.wall);
  const space = boreArea(pipe.diameter, pipe.wall) * length * 1000;
  const { a, stretch } = barPerDegree(pipe, least / 2, celsius);
  return {
    least,
    gauge: least + (highest - gaugeAt) * perMetre,
    bottom,
    cap,
    percent: (bottom / cap) * 95,
    isPossible: bottom <= cap,
    /** Water to fill the section and to raise the pressure, in m³. */
    fill: space,
    squeeze: (stretch + a) * space * least,
  };
};
