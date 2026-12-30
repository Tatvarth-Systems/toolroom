import {
  parseXml,
  readAttribute,
  textOf as readText,
  type XmlNode,
} from "@/tools/files/_kit/xml";

import { readPosition } from "./coordinates";
import {
  isPosition,
  openRing,
  PlaceProblem,
  usable,
  vertex,
  type Place,
  type PlaceFile,
  type Vertex,
} from "./places";

/** Finds the elements directly below one, by name. */
const childrenOf = (node: XmlNode | undefined, name: string): XmlNode[] =>
  (node?.children ?? []).filter(
    (child): child is XmlNode =>
      typeof child !== "string" && child.name === name,
  );

/** Reads the text of the first element with a name below another. */
const textOf = (node: XmlNode | undefined, name: string): string => {
  const [child] = childrenOf(node, name);
  return child ? readText(child).trim() : "";
};

/** Turns the HTML that Google Earth keeps in descriptions into plain lines. */
export const plainText = (html: string): string =>
  html
    .replace(/<(style|script)\b[^]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/(?:p|div|tr|li|h\d)>/gi, "\n")
    .replace(/<\/t[dh]>/gi, " ")
    .replace(/<[a-z!/][^>]*>/gi, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n\s*/g, "\n")
    .trim();

/** Reads "longitude,latitude,height" groups, forgiving a space after a comma. */
const readTuples = (text: string): Vertex[] =>
  text
    .trim()
    .replace(/\s*,\s*/g, ",")
    .split(/\s+/)
    .flatMap((tuple) => {
      const [longitude, latitude, height] = tuple.split(",").map(Number);
      return tuple && isPosition(latitude, longitude)
        ? [vertex(latitude, longitude, height)]
        : [];
    });

type Shape = Pick<Place, "kind" | "parts">;

/** Collects the shapes of a placemark. A group of lines stays one line with parts. */
const readKmlShapes = (node: XmlNode): Shape[] => {
  const shapes: Shape[] = [];
  /** Adds the shapes directly below an element. */
  const visit = (parent: XmlNode) => {
    const lines: Vertex[][] = [];
    for (const child of parent.children) {
      if (typeof child === "string") continue;
      const points = () => readTuples(textOf(child, "coordinates"));
      if (child.name === "Point")
        shapes.push({ kind: "point", parts: [points().slice(0, 1)] });
      else if (child.name === "LineString") lines.push(points());
      else if (child.name === "LinearRing")
        shapes.push({ kind: "area", parts: [openRing(points())] });
      else if (child.name === "Polygon") {
        const rings = [
          ...childrenOf(child, "outerBoundaryIs"),
          ...childrenOf(child, "innerBoundaryIs"),
        ].flatMap((edge) => childrenOf(edge, "LinearRing"));
        shapes.push({
          kind: "area",
          parts: rings.map((ring) =>
            openRing(readTuples(textOf(ring, "coordinates"))),
          ),
        });
      } else if (child.name === "Track")
        lines.push(
          childrenOf(child, "coord").flatMap((coord) =>
            readTuples(readText(coord).trim().replace(/\s+/g, ",")),
          ),
        );
      else if (child.name === "MultiGeometry" || child.name === "MultiTrack")
        visit(child);
    }
    if (lines.length) shapes.push({ kind: "line", parts: lines });
  };
  visit(node);
  return shapes;
};

/** Reads the extra columns of a placemark. */
const readKmlData = (placemark: XmlNode): Record<string, string> => {
  const data: Record<string, string> = {};
  for (const extended of childrenOf(placemark, "ExtendedData")) {
    for (const item of childrenOf(extended, "Data")) {
      const name = readAttribute(item, "name");
      if (name) data[name] = textOf(item, "value");
    }
    for (const schema of childrenOf(extended, "SchemaData"))
      for (const item of childrenOf(schema, "SimpleData")) {
        const name = readAttribute(item, "name");
        if (name) data[name] = readText(item).trim();
      }
  }
  return data;
};

/** Parses XML, with a message that fits a map file. */
const openXml = (text: string): XmlNode => {
  try {
    return parseXml(text);
  } catch {
    throw new PlaceProblem(
      "The file is damaged or cut off, so it can't be read.",
    );
  }
};

/** Finds elements by name at any depth. Doesn't recurse, so a deeply nested file can't break it. */
const findAll = (root: XmlNode, names: readonly string[]): XmlNode[] => {
  const found: XmlNode[] = [];
  const left: XmlNode[] = [root];
  while (left.length) {
    const node = left.pop()!;
    if (names.includes(node.name)) found.push(node);
    else
      for (let index = node.children.length - 1; index >= 0; index -= 1) {
        const child = node.children[index];
        if (typeof child !== "string") left.push(child);
      }
  }
  return found;
};

/** Reads a KML file. */
export const readKml = (text: string): PlaceFile => {
  const root = openXml(text);
  const notes: string[] = [];
  if (findAll(root, ["NetworkLink"]).length)
    notes.push(
      "The file links to more data on the internet, which isn't loaded here.",
    );
  if (findAll(root, ["GroundOverlay", "ScreenOverlay", "PhotoOverlay"]).length)
    notes.push("Pictures laid over the map were left out.");
  const places = findAll(root, ["Placemark"]).flatMap((placemark) => {
    const base = {
      name: textOf(placemark, "name"),
      description: plainText(textOf(placemark, "description")),
      data: readKmlData(placemark),
    };
    return readKmlShapes(placemark).map((shape) => ({ ...base, ...shape }));
  });
  return usable(places, notes);
};

/** Reads a waypoint, route point or track point of a GPX file. */
const readGpxPoint = (node: XmlNode): Vertex[] => {
  const latitude = Number(readAttribute(node, "lat") ?? NaN);
  const longitude = Number(readAttribute(node, "lon") ?? NaN);
  const height = textOf(node, "ele");
  return isPosition(latitude, longitude)
    ? [vertex(latitude, longitude, height ? Number(height) : undefined)]
    : [];
};

/** Reads a GPX file: waypoints, routes and tracks. */
export const readGpx = (text: string): PlaceFile => {
  const places = findAll(openXml(text), ["wpt", "rte", "trk"]).map(
    (node): Place => {
      const time = textOf(node, "time");
      return {
        name: textOf(node, "name"),
        description: plainText(textOf(node, "desc") || textOf(node, "cmt")),
        kind: node.name === "wpt" ? "point" : "line",
        parts:
          node.name === "wpt"
            ? [readGpxPoint(node)]
            : node.name === "rte"
              ? [childrenOf(node, "rtept").flatMap(readGpxPoint)]
              : childrenOf(node, "trkseg").map((segment) =>
                  childrenOf(segment, "trkpt").flatMap(readGpxPoint),
                ),
        data: time ? { Time: time } : {},
      };
    },
  );
  return usable(places);
};

type Json = { [key: string]: unknown };

/** Whether a value is an object with named fields. */
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Reads a list of GeoJSON positions, which start with the longitude. */
const readJsonLine = (value: unknown): Vertex[] =>
  (Array.isArray(value) ? value : []).flatMap((item) => {
    if (!Array.isArray(item)) return [];
    const [longitude, latitude, height] = item as unknown[];
    return typeof latitude === "number" &&
      typeof longitude === "number" &&
      isPosition(latitude, longitude)
      ? [
          vertex(
            latitude,
            longitude,
            typeof height === "number" ? height : undefined,
          ),
        ]
      : [];
  });

/** Turns a GeoJSON geometry into shapes. */
const readJsonShapes = (geometry: unknown, depth = 0): Shape[] => {
  if (!isObject(geometry)) return [];
  const { type, coordinates } = geometry;
  const list = Array.isArray(coordinates) ? (coordinates as unknown[]) : [];
  /** Reads the rings of one polygon. */
  const area = (rings: unknown): Shape => ({
    kind: "area",
    parts: (Array.isArray(rings) ? rings : []).map((ring) =>
      openRing(readJsonLine(ring)),
    ),
  });
  switch (type) {
    case "Point":
      return [{ kind: "point", parts: [readJsonLine([list])] }];
    case "MultiPoint":
      return readJsonLine(list).map((point) => ({
        kind: "point",
        parts: [[point]],
      }));
    case "LineString":
      return [{ kind: "line", parts: [readJsonLine(list)] }];
    case "MultiLineString":
      return [{ kind: "line", parts: list.map(readJsonLine) }];
    case "Polygon":
      return [area(list)];
    case "MultiPolygon":
      return list.map(area);
    case "GeometryCollection":
      return depth < 10 && Array.isArray(geometry.geometries)
        ? geometry.geometries.flatMap((item) => readJsonShapes(item, depth + 1))
        : [];
    default:
      return [];
  }
};

/** Writes a value of a GeoJSON property as text. */
const cellText = (value: unknown): string =>
  value === null || value === undefined
    ? ""
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value);

/** Reads GeoJSON: a collection, one feature or a bare shape. */
export const readGeoJson = (text: string): PlaceFile => {
  let root: unknown;
  try {
    root = JSON.parse(text);
  } catch {
    throw new PlaceProblem("This isn't valid JSON, so it can't be read.");
  }
  if (!isObject(root) || typeof root.type !== "string")
    throw new PlaceProblem("This JSON file isn't GeoJSON.");
  const features =
    root.type === "FeatureCollection" && Array.isArray(root.features)
      ? (root.features as unknown[])
      : [root.type === "Feature" ? root : { geometry: root }];
  const notes = isObject(root.crs)
    ? [
        "The file names its own coordinate system. It was read as latitude and longitude, so check one point.",
      ]
    : [];
  const places = features.flatMap((feature) => {
    if (!isObject(feature)) return [];
    const properties = isObject(feature.properties) ? feature.properties : {};
    const data = Object.fromEntries(
      Object.entries(properties).map(([key, value]) => [key, cellText(value)]),
    );
    const nameKey = Object.keys(data).find((key) =>
      /^(name|title)$/i.test(key),
    );
    const textKey = Object.keys(data).find((key) =>
      /^(description|desc)$/i.test(key),
    );
    const name = nameKey ? data[nameKey] : "";
    const description = textKey ? plainText(data[textKey]) : "";
    if (nameKey) delete data[nameKey];
    if (textKey) delete data[textKey];
    return readJsonShapes(feature.geometry).map((shape) => ({
      name,
      description,
      data,
      ...shape,
    }));
  });
  return usable(places, notes);
};

/** Header names by meaning, compared without capitals, spaces and units in brackets. */
const HEADERS = {
  latitude: /^(lat|latitude|y|gpslatitude)$/,
  longitude: /^(lon|long|lng|longitude|x|gpslongitude)$/,
  both: /^(coordinates?|coords?|position|location|latlong|latlng|latlon|gps|gpscoordinates?|gpslocation|utm|dms)$/,
  height: /^(ele|elevation|alt|altitude|height|z)$/,
  name: /^(name|title|label|placemark|point|pointname|id|no|sno|srno|station)$/,
  description: /^(description|desc|remarks?|notes?|comments?)$/,
} as const;

type Field = keyof typeof HEADERS;

/** Finds which column holds what, from the names in the first row. */
const findColumns = (
  head: readonly string[],
): Partial<Record<Field, number>> => {
  const columns: Partial<Record<Field, number>> = {};
  head.forEach((cell, index) => {
    const key = cell
      .toLowerCase()
      .replace(/\(.*?\)|\[.*?\]/g, "")
      .replace(/[^a-z]/g, "");
    const field = (Object.keys(HEADERS) as Field[]).find(
      (one) => columns[one] === undefined && HEADERS[one].test(key),
    );
    if (field) columns[field] = index;
  });
  return columns;
};

/** Names the columns of a sheet without a header row, if its rows start with a position or a name and one. */
const guessHead = (row: readonly string[]): string[] | undefined => {
  const at = [0, 1].find(
    (start) =>
      readPosition(row.slice(start, start + 2).join("; ")).error === undefined,
  );
  return at === undefined
    ? undefined
    : row.map((_, index) =>
        index === at
          ? "Latitude"
          : index === at + 1
            ? "Longitude"
            : index < at
              ? "Name"
              : `Column ${index + 1}`,
      );
};

/** Reads rows of a sheet as points. */
export const readRows = (rows: readonly (readonly string[])[]): PlaceFile => {
  const first = rows[0] ?? [];
  let head: readonly string[] = first;
  let columns = findColumns(head);
  const isNamed = () =>
    columns.both !== undefined ||
    (columns.latitude !== undefined && columns.longitude !== undefined);
  const notes: string[] = [];
  const hasHead = isNamed();
  if (!hasHead) {
    head = guessHead(first) ?? [];
    columns = findColumns(head);
    if (!isNamed())
      throw new PlaceProblem(
        "No columns with latitude and longitude were found. Name them Latitude and Longitude in the first row.",
      );
    notes.push(
      `The first row has no column names, so columns ${columns.latitude! + 1} and ${columns.longitude! + 1} were read as latitude and longitude.`,
    );
  }
  const hasPair =
    columns.latitude !== undefined && columns.longitude !== undefined;
  const body = hasHead ? rows.slice(1) : rows;
  const used = new Set(Object.values(columns));
  const bad: number[] = [];
  const places = body.flatMap((row, line): Place[] => {
    if (row.every((cell) => !cell.trim())) return [];
    /** Reads a cell by its meaning. */
    const cell = (field: Field): string =>
      columns[field] === undefined ? "" : (row[columns[field]] ?? "").trim();
    const reading = readPosition(
      hasPair ? `${cell("latitude")}; ${cell("longitude")}` : cell("both"),
    );
    if (reading.error !== undefined) {
      bad.push(line + (hasHead ? 2 : 1));
      return [];
    }
    const height = cell("height").replace(/[^\d.-]/g, "");
    return [
      {
        name: cell("name"),
        description: cell("description"),
        kind: "point",
        parts: [
          [
            vertex(
              reading.position.latitude,
              reading.position.longitude,
              height ? Number(height) : undefined,
            ),
          ],
        ],
        data: Object.fromEntries(
          head.flatMap((title, index) =>
            used.has(index) || !title.trim()
              ? []
              : [[title.trim(), (row[index] ?? "").trim()]],
          ),
        ),
      },
    ];
  });
  if (bad.length)
    notes.push(
      `${bad.length === 1 ? "Row" : "Rows"} ${bad.slice(0, 8).join(", ")}${bad.length > 8 ? ` and ${bad.length - 8} more` : ""} had no readable position and ${bad.length === 1 ? "was" : "were"} left out.`,
    );
  return usable(places, notes);
};

/** Joins all points, in their order, into one line. */
export const joinPoints = (places: readonly Place[]): Place[] => {
  const points = places.filter(({ kind }) => kind === "point");
  return points.length < 2
    ? [...places]
    : [
        ...places.filter(({ kind }) => kind !== "point"),
        {
          name: "Joined points",
          description: "",
          kind: "line",
          parts: [points.map(({ parts }) => parts[0][0])],
          data: {},
        },
      ];
};

/** Tells KML, GPX and GeoJSON apart by their content, whatever the file is called. */
export const readPlaceText = (text: string): PlaceFile | undefined => {
  const start = text.replace(/^\uFEFF/, "").trimStart();
  if (/^[{[]/.test(start)) return readGeoJson(start);
  if (!start.startsWith("<")) return undefined;
  if (/<(?:\w+:)?gpx[\s>]/i.test(start)) return readGpx(start);
  if (/<(?:\w+:)?(?:kml|Placemark)[\s>]/i.test(start)) return readKml(start);
  throw new PlaceProblem("This XML file is neither KML nor GPX.");
};
