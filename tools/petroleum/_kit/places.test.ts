import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { writeCsv } from "@/tools/data/_table/csv";

import { openPlaces, writeWorkbook } from "./place-files";
import { countKinds, type Place } from "./places";
import {
  joinPoints,
  plainText,
  readGeoJson,
  readGpx,
  readKml,
  readPlaceText,
  readRows,
} from "./read-places";
import { writeGeoJson, writeGpx, writeKml, writeRows } from "./write-places";

const KML = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2" xmlns:gx="http://www.google.com/kml/ext/2.2"><Document>
<Folder><name>Site</name>
<Placemark id="1"><name>Gate &amp; road</name><description><![CDATA[<b>Open</b><br>all day]]></description>
<ExtendedData><Data name="Owner"><value>Village</value></Data></ExtendedData>
<Point><coordinates>79.1,21.1,310</coordinates></Point></Placemark>
<Placemark><name>Road</name><LineString><coordinates>
 79.1,21.1,0 79.2,21.2,0
 79.3, 21.3, 0
</coordinates></LineString></Placemark>
<Placemark><name>Plot</name><Polygon>
<outerBoundaryIs><LinearRing><coordinates>79,21 79.01,21 79.01,21.01 79,21.01 79,21</coordinates></LinearRing></outerBoundaryIs>
<innerBoundaryIs><LinearRing><coordinates>79.004,21.004 79.006,21.004 79.006,21.006 79.004,21.004</coordinates></LinearRing></innerBoundaryIs>
</Polygon></Placemark>
<Placemark><name>Walk</name><gx:Track><when>2026-01-01T00:00:00Z</when><gx:coord>79.1 21.1 300</gx:coord><gx:coord>79.2 21.1 301</gx:coord></gx:Track></Placemark>
<Placemark><name>Short</name><LineString><coordinates>79,21</coordinates></LineString></Placemark>
</Folder></Document></kml>`;

describe("reading KML", () => {
  const { places, notes } = readKml(KML);

  it("finds points, lines, areas and tracks at any depth", () => {
    expect(countKinds(places)).toBe("1 point, 2 lines and 1 area");
    expect(places[0]).toEqual({
      name: "Gate & road",
      description: "Open\nall day",
      kind: "point",
      parts: [[{ latitude: 21.1, longitude: 79.1, height: 310 }]],
      data: { Owner: "Village" },
    });
    expect(places[1].parts[0]).toHaveLength(3);
    // The repeated first corner is dropped.
    expect(places[2].parts.map((part) => part.length)).toEqual([4, 3]);
    expect(places[3].parts[0][1].height).toBe(301);
  });

  it("says what it left out", () =>
    expect(notes).toEqual([
      "1 item has too few points to draw and was left out.",
    ]));

  it("refuses files that are cut off", () =>
    expect(() => readKml(KML.slice(0, 900))).toThrow(/damaged/));
});

describe("reading other formats", () => {
  it("reads GPX waypoints, routes and tracks", () => {
    const { places } = readGpx(
      `<gpx version="1.1"><wpt lat="21.1" lon="79.1"><ele>300.5</ele><time>2026-01-01T05:00:00Z</time><name>Well</name></wpt><rte><rtept lat="21" lon="79"/><rtept lat="21.1" lon="79"/></rte><trk><name>T</name><trkseg><trkpt lat="21" lon="79"/><trkpt lat="21.1" lon="79"/></trkseg><trkseg><trkpt lat="22" lon="79"/><trkpt lat="22.1" lon="79"/></trkseg></trk></gpx>`,
    );
    expect(countKinds(places)).toBe("1 point and 2 lines");
    expect(places[0].parts[0][0].height).toBe(300.5);
    expect(places[0].data.Time).toBe("2026-01-01T05:00:00Z");
    expect(places[2].parts).toHaveLength(2);
  });

  it("reads GeoJSON collections and bare shapes", () => {
    const { places } = readGeoJson(
      JSON.stringify({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "A", count: 3, gone: null },
            geometry: {
              type: "MultiPoint",
              coordinates: [
                [79, 21],
                [79, 22],
              ],
            },
          },
          { type: "Feature", properties: null, geometry: null },
        ],
      }),
    );
    expect(places).toHaveLength(2);
    expect(places[0]).toMatchObject({
      name: "A",
      data: { count: "3", gone: "" },
    });
    expect(
      readGeoJson('{"type":"Point","coordinates":[79,21]}').places,
    ).toHaveLength(1);
    expect(() => readGeoJson('{"a":1}')).toThrow(/GeoJSON/);
  });

  it("reads sheets with and without column names", () => {
    const named = readRows([
      ["Sr. No.", "Village", "Latitude (N)", "Longitude (E)", "Remarks"],
      ["1", "Mohgaon", "21°06'00\"", "79 06 00", "ok"],
      ["2", "Lost", "none", "", ""],
      ["", "", "", "", ""],
    ]);
    expect(named.places).toHaveLength(1);
    expect(named.places[0].parts[0][0].latitude).toBeCloseTo(21.1, 9);
    expect(named.places[0]).toMatchObject({
      name: "1",
      description: "ok",
      data: { Village: "Mohgaon" },
    });
    expect(named.notes[0]).toContain("Row 3");
    const bare = readRows([
      ["Gate", "21.1", "79.1"],
      ["Well", "21.2", "79.2"],
    ]);
    expect(bare.places.map(({ name }) => name)).toEqual(["Gate", "Well"]);
    expect(bare.notes[0]).toContain("columns 2 and 3");
    const one = readRows([
      ["Name", "Coordinates"],
      ["Gate", "21.1, 79.1"],
    ]);
    expect(one.places).toHaveLength(1);
    expect(() =>
      readRows([
        ["a", "b"],
        ["c", "d"],
      ]),
    ).toThrow(/Latitude/);
  });

  it("tells formats apart by content", () => {
    expect(readPlaceText(`\uFEFF${KML}`)?.places).toHaveLength(4);
    expect(readPlaceText("lat,lon\n21,79")).toBeUndefined();
    expect(() => readPlaceText("<html></html>")).toThrow(/neither/);
  });

  it("cleans HTML without running it", () =>
    expect(
      plainText("<style>x{}</style><p>A&amp;B</p><img src=x onerror=y>5 < 6"),
    ).toBe("A&B\n5 < 6"));
});

describe("writing", () => {
  const { places } = readKml(KML);
  /** Leaves out what a format can't hold. */
  const shapes = (list: readonly Place[]) =>
    list.map(({ name, kind, parts }) => ({ name, kind, parts }));

  it("gives KML and GeoJSON that read back the same", () => {
    expect(readKml(writeKml(places)).places).toEqual(places);
    const back = readGeoJson(writeGeoJson(places)).places;
    expect(shapes(back).map(({ name, kind }) => [name, kind])).toEqual(
      shapes(places).map(({ name, kind }) => [name, kind]),
    );
    expect(back[0]).toEqual(places[0]);
  });

  it("turns GeoJSON outlines anticlockwise and holes clockwise", () => {
    const { features } = JSON.parse(writeGeoJson([places[2]])) as {
      features: { geometry: { coordinates: number[][][] } }[];
    };
    const turn = features[0].geometry.coordinates.map((ring) =>
      Math.sign(
        ring
          .slice(1)
          .reduce((sum, [x, y], i) => sum + ring[i][0] * y - x * ring[i][1], 0),
      ),
    );
    expect(turn).toEqual([1, -1]);
  });

  it("writes areas as closed tracks in GPX", () => {
    const back = readGpx(writeGpx(places)).places;
    expect(countKinds(back)).toBe("1 point and 3 lines");
    expect(back.find(({ name }) => name === "Plot")!.parts[0]).toHaveLength(5);
  });

  it("lists every corner for a sheet", () => {
    const rows = writeRows(places);
    expect(rows[0]).toEqual([
      "Name",
      "Type",
      "Part",
      "Point no.",
      "Latitude",
      "Longitude",
      "Height (m)",
      "Description",
      "Owner",
    ]);
    expect(rows).toHaveLength(1 + 1 + 3 + 7 + 2);
    expect(writeRows([{ ...places[0], description: "", data: {} }])[0]).toEqual(
      ["Name", "Latitude", "Longitude", "Height (m)"],
    );
  });

  it("keeps odd characters from breaking the file", () => {
    const [place] = readKml(
      writeKml([{ ...places[0], name: 'A<b> & "c" \u0001 हिन्दी' }]),
    ).places;
    expect(place.name).toBe('A<b> & "c"  हिन्दी');
  });

  it("joins points into a line", () => {
    const [line] = joinPoints([places[0], places[0]]);
    expect(line).toMatchObject({ kind: "line" });
    expect(line.parts[0]).toHaveLength(2);
    expect(joinPoints([places[0]])).toEqual([places[0]]);
  });
});

describe("opening files", () => {
  it("unpacks KMZ, whatever the map inside is called", () => {
    for (const name of ["doc.kml", "files/route.KML"])
      expect(
        openPlaces("a.kmz", zipSync({ [name]: strToU8(KML) })).places,
      ).toHaveLength(4);
    expect(() =>
      openPlaces("a.kmz", zipSync({ "a.png": strToU8("x") })),
    ).toThrow(/no KML/);
    expect(() =>
      openPlaces("a.kmz", new Uint8Array([0x50, 0x4b, 3, 4, 0])),
    ).toThrow(/damaged/);
  });

  it("reads its own Excel file again", () => {
    const { places } = readKml(KML);
    const bytes = writeWorkbook(writeCsv(writeRows([places[0]])));
    const back = openPlaces("a.xlsx", bytes);
    expect(back.places[0].parts).toEqual(places[0].parts);
    expect(back.places[0].data).toEqual({ Owner: "Village" });
  });

  it("reads CSV", () =>
    expect(
      openPlaces("a.csv", strToU8("name;lat;lon\nA;21,5;79,5")).places,
    ).toHaveLength(0));
});
