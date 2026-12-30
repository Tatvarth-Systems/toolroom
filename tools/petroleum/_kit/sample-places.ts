import type { Place } from "./places";

/** Made-up places on open farmland. They show no real road, site or pipeline. */
export const SAMPLE_PLACES: Place[] = [
  {
    name: "Gate",
    description: "Entrance from the road",
    kind: "point",
    parts: [[{ latitude: 21.0503, longitude: 78.9004 }]],
    data: { Visited: "Yes" },
  },
  {
    name: "Borewell",
    description: "",
    kind: "point",
    parts: [[{ latitude: 21.0521, longitude: 78.9031 }]],
    data: { Visited: "No" },
  },
  {
    name: "Approach road",
    description: "",
    kind: "line",
    parts: [
      [
        { latitude: 21.0478, longitude: 78.8972 },
        { latitude: 21.0486, longitude: 78.8987 },
        { latitude: 21.0497, longitude: 78.8993 },
        { latitude: 21.0503, longitude: 78.9004 },
      ],
    ],
    data: {},
  },
  {
    name: "Plot",
    description: "Corners as walked",
    kind: "area",
    parts: [
      [
        { latitude: 21.0503, longitude: 78.9004 },
        { latitude: 21.0527, longitude: 78.9008 },
        { latitude: 21.0524, longitude: 78.904 },
        { latitude: 21.0501, longitude: 78.9035 },
      ],
    ],
    data: {},
  },
];
