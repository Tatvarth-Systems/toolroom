import { encodeXml } from "@/tools/files/_kit/xml";

import { writeDecimal } from "./coordinates";
import { closeRing, type Place, type Vertex } from "./places";

/** Characters that XML can't hold, not even escaped. */
const FORBIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

/** Makes text safe for XML. */
const safe = (text: string): string => encodeXml(text.replace(FORBIDDEN, ""));

/** Writes a number without needless zeros; seven decimals of a degree are about 1 cm. */
const short = (value: number, decimals = 7): string =>
  String(Number(value.toFixed(decimals)) || 0);

/** Writes positions the way KML wants them, longitude first. */
const tuples = (part: readonly Vertex[]): string =>
  part
    .map(({ latitude, longitude, height }) =>
      [
        short(longitude),
        short(latitude),
        ...(height === undefined ? [] : [short(height, 2)]),
      ].join(","),
    )
    .join(" ");

/** Writes the shape of one place in KML. */
const kmlShape = ({ kind, parts }: Place): string => {
  if (kind === "point")
    return `<Point><coordinates>${tuples(parts[0])}</coordinates></Point>`;
  if (kind === "area") {
    const rings = parts.map((ring, index) => {
      const edge = index ? "innerBoundaryIs" : "outerBoundaryIs";
      return `<${edge}><LinearRing><coordinates>${tuples(closeRing(ring))}</coordinates></LinearRing></${edge}>`;
    });
    return `<Polygon><tessellate>1</tessellate>${rings.join("")}</Polygon>`;
  }
  const lines = parts.map(
    (part) =>
      `<LineString><tessellate>1</tessellate><coordinates>${tuples(part)}</coordinates></LineString>`,
  );
  return lines.length > 1
    ? `<MultiGeometry>${lines.join("")}</MultiGeometry>`
    : lines[0];
};

/** Writes KML for Google Earth. Lines are orange and areas half clear, so the picture below stays visible. */
export const writeKml = (
  places: readonly Place[],
  title = "Places",
  /** Paths of pictures inside a KMZ, in the order of the places. */
  pictures: readonly (string | undefined)[] = [],
): string => {
  const marks = places.map((place, index) => {
    const picture = pictures[index];
    // Google Earth reads a description as HTML once it is unescaped.
    const description =
      (picture ? `<img src="${safe(picture)}" width="480"/><br/>` : "") +
      place.description;
    const data = Object.entries(place.data)
      .filter(([, value]) => value)
      .map(
        ([name, value]) =>
          `<Data name="${safe(name)}"><value>${safe(value)}</value></Data>`,
      );
    return [
      "<Placemark>",
      `<name>${safe(place.name)}</name>`,
      description && `<description>${safe(description)}</description>`,
      place.kind !== "point" && "<styleUrl>#shape</styleUrl>",
      data.length > 0 && `<ExtendedData>${data.join("")}</ExtendedData>`,
      kmlShape(place),
      "</Placemark>",
    ]
      .filter(Boolean)
      .join("");
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document>
<name>${safe(title)}</name>
<Style id="shape"><LineStyle><color>ff0a6cf0</color><width>3</width></LineStyle><PolyStyle><color>400a6cf0</color></PolyStyle></Style>
${marks.join("\n")}
</Document></kml>
`;
};

/** Writes one point of a GPX file. */
const gpxPoint = (
  tag: string,
  { latitude, longitude, height }: Vertex,
  inside = "",
): string =>
  `<${tag} lat="${short(latitude)}" lon="${short(longitude)}">${height === undefined ? "" : `<ele>${short(height, 2)}</ele>`}${inside}</${tag}>`;

/** Writes GPX 1.1. Points become waypoints; lines and outlines become tracks, as GPX has no areas. */
export const writeGpx = (places: readonly Place[]): string => {
  /** Names a place inside its element. */
  const label = ({ name, description }: Place): string =>
    `${name ? `<name>${safe(name)}</name>` : ""}${description ? `<desc>${safe(description)}</desc>` : ""}`;
  const waypoints = places
    .filter(({ kind }) => kind === "point")
    .map((place) => gpxPoint("wpt", place.parts[0][0], label(place)));
  const tracks = places
    .filter(({ kind }) => kind !== "point")
    .map((place) => {
      const segments = place.parts.map(
        (part) =>
          `<trkseg>${(place.kind === "area" ? closeRing(part) : part).map((point) => gpxPoint("trkpt", point)).join("")}</trkseg>`,
      );
      return `<trk>${label(place)}${segments.join("")}</trk>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="ToolRoom" xmlns="http://www.topografix.com/GPX/1/1">
${[...waypoints, ...tracks].join("\n")}
</gpx>
`;
};

/** Writes GeoJSON as RFC 7946 describes it, with outlines running anticlockwise and holes clockwise. */
export const writeGeoJson = (places: readonly Place[]): string => {
  /** Writes a position, longitude first. */
  const position = ({ latitude, longitude, height }: Vertex): number[] => [
    Number(short(longitude)),
    Number(short(latitude)),
    ...(height === undefined ? [] : [Number(short(height, 2))]),
  ];
  /** Tells whether a ring runs anticlockwise. */
  const isAnticlockwise = (ring: readonly Vertex[]): boolean =>
    ring.reduce((sum, { latitude, longitude }, index) => {
      const next = ring[(index + 1) % ring.length];
      return sum + longitude * next.latitude - next.longitude * latitude;
    }, 0) > 0;
  /** Writes the shape of one place. */
  const geometry = ({ kind, parts }: Place) => {
    if (kind === "point")
      return { type: "Point", coordinates: position(parts[0][0]) };
    if (kind === "area")
      return {
        type: "Polygon",
        coordinates: parts.map((ring, index) =>
          closeRing(
            isAnticlockwise(ring) === (index === 0)
              ? ring
              : [...ring].reverse(),
          ).map(position),
        ),
      };
    const lines = parts.map((part) => part.map(position));
    return lines.length > 1
      ? { type: "MultiLineString", coordinates: lines }
      : { type: "LineString", coordinates: lines[0] };
  };
  return `${JSON.stringify(
    {
      type: "FeatureCollection",
      features: places.map((place) => ({
        type: "Feature",
        properties: {
          name: place.name,
          ...(place.description && { description: place.description }),
          ...place.data,
        },
        geometry: geometry(place),
      })),
    },
    null,
    2,
  )}\n`;
};

const KINDS = { point: "Point", line: "Line", area: "Area" } as const;

/** Lists places as rows for a sheet: one row for a point, and one for each corner of a line or area. */
export const writeRows = (places: readonly Place[]): string[][] => {
  const hasShapes = places.some(({ kind }) => kind !== "point");
  const hasHeights = places.some(({ parts }) =>
    parts.some((part) => part.some(({ height }) => height !== undefined)),
  );
  const hasText = places.some(({ description }) => description);
  const extra = [...new Set(places.flatMap(({ data }) => Object.keys(data)))];
  const rows = [
    [
      "Name",
      ...(hasShapes ? ["Type", "Part", "Point no."] : []),
      "Latitude",
      "Longitude",
      ...(hasHeights ? ["Height (m)"] : []),
      ...(hasText ? ["Description"] : []),
      ...extra,
    ],
  ];
  for (const place of places)
    place.parts.forEach((part, partIndex) =>
      part.forEach((point, index) => {
        const [latitude, longitude] = writeDecimal(point, 7).split(", ");
        rows.push([
          place.name,
          ...(hasShapes
            ? [KINDS[place.kind], String(partIndex + 1), String(index + 1)]
            : []),
          latitude,
          longitude,
          ...(hasHeights
            ? [point.height === undefined ? "" : short(point.height, 2)]
            : []),
          ...(hasText ? [place.description] : []),
          ...extra.map((name) => place.data[name] ?? ""),
        ]);
      }),
    );
  return rows;
};
