import { describe, expect, it } from "vitest";

import { distance } from "../_kit/geodesy";
import {
  chainageList,
  evenMarks,
  isImpossible,
  placeChainage,
  placeList,
  readChainage,
  readMarkers,
  readStretches,
  sideText,
  spotRows,
} from "./logic";

const MARKERS = `145.000, 21.07280, 78.91480
142.000, 21.05000, 78.90000
km 143+000  21.05700 N 78.90600 E
144.000; 21.06480; 78.91060`;

describe("chainage", () => {
  it("is read in the usual ways", () => {
    for (const text of [
      "142.350",
      "142+350",
      "KP 142.350",
      "km 142+350",
      "Ch. 142.350 km",
      "142350 m",
      "Chainage: 142.35",
    ])
      expect(readChainage(text)?.km, text).toBeCloseTo(142.35, 9);
    expect(readChainage("near the river")).toBeUndefined();
    expect(readChainage("-5")).toBeUndefined();
  });

  it("puts markers in order and reports bad lines", () => {
    const { markers, errors } = readMarkers(
      `${MARKERS}\n\n143, 21, 79\nabc\n146.000, 21.1`,
    );
    expect(markers.map(({ km }) => km)).toEqual([142, 143, 144, 145]);
    expect(errors.map(({ line }) => line)).toEqual([6, 7, 8]);
  });
});

describe("finding places", () => {
  const { markers } = readMarkers(MARKERS);
  const stretches = readStretches(markers);

  it("goes from chainage to position and back", () => {
    const spot = placeChainage(142.35, stretches)!;
    expect(
      distance(markers[0].position, spot.position) / stretches[0].straight,
    ).toBeCloseTo(0.35, 6);
    const back = chainageList(
      `${spot.position.latitude}, ${spot.position.longitude}`,
      stretches,
    ).spots[0];
    // A centimetre is far below what a phone can measure.
    expect(back.km).toBeCloseTo(142.35, 5);
    expect(sideText(back)).toBe("on the line");
  });

  it("hits the markers and never goes beyond them", () => {
    expect(placeChainage(143, stretches)!.position.latitude).toBeCloseTo(
      21.057,
      9,
    );
    expect(placeChainage(145, stretches)).toBeDefined();
    const { spots, errors } = placeList("141.9\n142\n145.1\nx", stretches);
    expect(spots).toHaveLength(1);
    expect(errors.map(({ line }) => line)).toEqual([1, 3, 4]);
  });

  it("tells left from right, looking to higher chainage", () => {
    const east = readStretches(
      readMarkers("0, 21, 79\n1.0393, 21, 79.01").markers,
    );
    expect(sideText(chainageList("20.9991, 79.005", east).spots[0])).toBe(
      "100 m right",
    );
    expect(sideText(chainageList("21.0009, 79.005", east).spots[0])).toBe(
      "100 m left",
    );
  });

  it("refuses places beyond the first and last marker", () => {
    const { spots, errors } = chainageList(
      "21.04, 78.89\n21.09, 78.92",
      stretches,
    );
    expect(spots).toHaveLength(0);
    expect(errors).toHaveLength(2);
  });

  it("finds markers that can't be right", () => {
    expect(stretches.some(isImpossible)).toBe(false);
    const wrong = readStretches(
      readMarkers("0, 21, 79\n0.5, 21, 79.01").markers,
    );
    expect(isImpossible(wrong[0])).toBe(true);
    expect(wrong[0].bend).toBe(0);
  });

  it("knows how far a line can bend", () => {
    // 3-4-5 triangle: 1000 m of line between points 600 m apart reach 400 m to the side.
    const [stretch] = readStretches([
      { km: 0, position: { latitude: 0, longitude: 0 } },
      { km: 1, position: { latitude: 0, longitude: 600 / 111_319.4908 } },
    ]);
    expect(stretch.bend).toBeCloseTo(400, 2);
  });

  it("makes marks on round chainages", () => {
    const { spots } = evenMarks(100, stretches);
    expect(spots).toHaveLength(31);
    expect(spots[0].km).toBe(142);
    expect(spots[30].km).toBe(145);
    const odd = readStretches(
      readMarkers("0.130, 21, 79\n1.170, 21, 79.01").markers,
    );
    expect(evenMarks(500, odd).spots.map(({ km }) => km)).toEqual([0.5, 1]);
    expect(evenMarks(1, stretches).spots).toHaveLength(3001);
    expect(evenMarks(100, [])).toEqual({ spots: [], errors: [] });
    expect(spotRows(spots)[1].slice(0, 3)).toEqual([
      "142.000",
      "21.050000",
      "78.900000",
    ]);
  });
});
