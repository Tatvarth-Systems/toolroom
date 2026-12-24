import { describe, expect, it } from "vitest";

import type { MediaInfo } from "../_kit/types";
import { leastBytes, planLevel, planLimit } from "./plan";

const MB = 1_000_000;

/** Describes a video. */
const video = (
  duration: number,
  width = 1920,
  height = 1080,
  frameRate = 30,
): MediaInfo => ({
  kind: "MP4",
  duration,
  video: { codec: "avc", width, height, readable: true, hdr: false, frameRate },
  audio: { codec: "aac", channels: 2, sampleRate: 48000, readable: true },
});

describe("planLevel", () => {
  it("always plans less than the original, and less with each level", () => {
    // One minute from a phone, 17 million bits a second.
    const sizes = (["light", "medium", "strong"] as const).map(
      (level) => planLevel(video(60), 128 * MB, level, 0).expected,
    );
    expect(sizes[0]).toBeLessThan(128 * MB * 0.7);
    expect(sizes[1]).toBeLessThan(sizes[0]);
    expect(sizes[2]).toBeLessThan(sizes[1]);
  });

  it("shrinks only pictures that are larger than asked for", () => {
    expect(planLevel(video(10), MB, "medium", 720).size).toEqual({
      width: 1280,
      height: 720,
    });
    expect(planLevel(video(10, 640, 360), MB, "medium", 720).size).toEqual({
      width: 640,
      height: 360,
    });
  });
});

describe("planLimit", () => {
  it.each([5, 30, 120, 600])("stays below 20 MB for %d seconds", (duration) => {
    const plan = planLimit(video(duration), 20 * MB)!;
    const { picture, sound } = plan.rates;
    expect(((picture + sound) * duration) / 8).toBeLessThan(20 * MB);
    expect(plan.expected).toBeLessThanOrEqual(20 * MB);
  });

  it("makes the picture smaller the longer the video is", () => {
    const heights = [20, 200, 1000].map(
      (duration) => planLimit(video(duration), 20 * MB)!.size.height,
    );
    expect(heights[0]).toBe(1080);
    expect(heights[1]).toBeLessThan(1080);
    expect(heights[2]).toBeLessThan(heights[1]);
  });

  it("leaves out frames only when space is short", () => {
    expect(planLimit(video(5, 1920, 1080, 60), 20 * MB)!.mostFrames).toBe(60);
    expect(planLimit(video(300, 1920, 1080, 60), 20 * MB)!.mostFrames).toBe(30);
  });

  it("refuses what can't work", () => {
    const hours = video(3 * 3600);
    expect(planLimit(hours, 10 * MB)).toBeUndefined();
    expect(planLimit(hours, leastBytes(hours))).toBeDefined();
  });
});
