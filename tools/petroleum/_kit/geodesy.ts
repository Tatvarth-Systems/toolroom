/** A place on the WGS 84 ellipsoid, the one GPS uses, in degrees. */
export type Position = { latitude: number; longitude: number };

/** WGS 84, from NIMA TR8350.2: half the width at the equator in metres, and the flattening. */
const A = 6_378_137;
const F = 1 / 298.257223563;
const B = A * (1 - F);
const E2 = F * (2 - F);
const E = Math.sqrt(E2);

const RADIANS = Math.PI / 180;

/** Brings a longitude, or a difference of two, between -180 and 180. */
export const wrapLongitude = (degrees: number): number =>
  degrees >= -180 && degrees <= 180
    ? degrees
    : ((((degrees + 180) % 360) + 360) % 360) - 180;

/** Finds the great-circle distance on a ball, for the rare pairs that the exact method can't solve. */
const roundDistance = (from: Position, to: Position): number => {
  const halfLatitude = ((to.latitude - from.latitude) * RADIANS) / 2;
  const halfLongitude =
    (wrapLongitude(to.longitude - from.longitude) * RADIANS) / 2;
  const h =
    Math.sin(halfLatitude) ** 2 +
    Math.cos(from.latitude * RADIANS) *
      Math.cos(to.latitude * RADIANS) *
      Math.sin(halfLongitude) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
};

/** Measures the shortest way between two places in metres, by Vincenty's inverse formula of 1975. */
export const distance = (from: Position, to: Position): number => {
  const L = wrapLongitude(to.longitude - from.longitude) * RADIANS;
  const u1 = Math.atan((1 - F) * Math.tan(from.latitude * RADIANS));
  const u2 = Math.atan((1 - F) * Math.tan(to.latitude * RADIANS));
  const [sinU1, cosU1] = [Math.sin(u1), Math.cos(u1)];
  const [sinU2, cosU2] = [Math.sin(u2), Math.cos(u2)];
  let lambda = L;
  for (let round = 0; round < 1000; round += 1) {
    const sinLambda = Math.sin(lambda);
    const cosLambda = Math.cos(lambda);
    const sinSigma = Math.hypot(
      cosU2 * sinLambda,
      cosU1 * sinU2 - sinU1 * cosU2 * cosLambda,
    );
    if (sinSigma === 0) return 0;
    const cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
    const sigma = Math.atan2(sinSigma, cosSigma);
    const sinAlpha = (cosU1 * cosU2 * sinLambda) / sinSigma;
    const cos2Alpha = 1 - sinAlpha ** 2;
    // Along the equator there is no middle to measure from.
    const cosMiddle =
      cos2Alpha === 0 ? 0 : cosSigma - (2 * sinU1 * sinU2) / cos2Alpha;
    const C = (F / 16) * cos2Alpha * (4 + F * (4 - 3 * cos2Alpha));
    const before = lambda;
    lambda =
      L +
      (1 - C) *
        F *
        sinAlpha *
        (sigma +
          C *
            sinSigma *
            (cosMiddle + C * cosSigma * (-1 + 2 * cosMiddle ** 2)));
    if (Math.abs(lambda - before) > 1e-12) continue;
    const uu = (cos2Alpha * (A ** 2 - B ** 2)) / B ** 2;
    const bigA =
      1 + (uu / 16384) * (4096 + uu * (-768 + uu * (320 - 175 * uu)));
    const bigB = (uu / 1024) * (256 + uu * (-128 + uu * (74 - 47 * uu)));
    const change =
      bigB *
      sinSigma *
      (cosMiddle +
        (bigB / 4) *
          (cosSigma * (-1 + 2 * cosMiddle ** 2) -
            (bigB / 6) *
              cosMiddle *
              (-3 + 4 * sinSigma ** 2) *
              (-3 + 4 * cosMiddle ** 2)));
    return B * bigA * (sigma - change);
  }
  return roundDistance(from, to);
};

/** Adds up the length of a line in metres. */
export const lineLength = (line: readonly Position[]): number =>
  line.reduce(
    (sum, position, index) =>
      index ? sum + distance(line[index - 1], position) : 0,
    0,
  );

/** The part of the authalic latitude formula that belongs to one latitude (Snyder 1987, equation 3-12). */
const authalic = (latitude: number): number => {
  const sin = Math.sin(latitude * RADIANS);
  return (
    (1 - E2) *
    (sin / (1 - E2 * sin ** 2) -
      (1 / (2 * E)) * Math.log((1 - E * sin) / (1 + E * sin)))
  );
};

/**
 * Finds the area inside a closed line in square metres, on a projection that keeps areas true. Sides
 * count as straight on that map, which makes no difference for plots and fields.
 */
export const ringArea = (ring: readonly Position[]): number => {
  if (ring.length < 3) return 0;
  // Counted from the first corner, so that small plots lose no digits.
  const base = authalic(ring[0].latitude);
  let sum = 0;
  let x = 0;
  let y = 0;
  for (let index = 1; index <= ring.length; index += 1) {
    const next = ring[index % ring.length];
    const nextX =
      x + wrapLongitude(next.longitude - ring[index - 1].longitude) * RADIANS;
    const nextY = authalic(next.latitude) - base;
    sum += x * nextY - nextX * y;
    [x, y] = [nextX, nextY];
  }
  return Math.abs((sum * A ** 2) / 4);
};

/** Turns a place into a direction from the middle of a ball. */
const toVector = ({ latitude, longitude }: Position) => {
  const cos = Math.cos(latitude * RADIANS);
  return [
    cos * Math.cos(longitude * RADIANS),
    cos * Math.sin(longitude * RADIANS),
    Math.sin(latitude * RADIANS),
  ] as const;
};

/** Finds the place a share of the way from one place to another, 0 being the first and 1 the second. */
export const between = (
  from: Position,
  to: Position,
  share: number,
): Position => {
  const [a, b] = [toVector(from), toVector(to)];
  const angle =
    2 *
    Math.asin(
      Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2),
    );
  if (angle < 1e-12) return from;
  const [p, q] = [
    Math.sin((1 - share) * angle) / Math.sin(angle),
    Math.sin(share * angle) / Math.sin(angle),
  ];
  const [x, y, z] = [0, 1, 2].map((axis) => p * a[axis] + q * b[axis]);
  return {
    latitude: Math.atan2(z, Math.hypot(x, y)) / RADIANS,
    longitude: Math.atan2(y, x) / RADIANS,
  };
};

/** Metres in a degree of latitude and of longitude at a latitude. */
export const metresPerDegree = (latitude: number) => {
  const sin = Math.sin(latitude * RADIANS);
  const bend = 1 - E2 * sin ** 2;
  return {
    north: (RADIANS * A * (1 - E2)) / bend ** 1.5,
    east: (RADIANS * A * Math.cos(latitude * RADIANS)) / Math.sqrt(bend),
  };
};

/**
 * Places a point against the straight line between two others: how far along it, as a share, and how far
 * to its side in metres, to the right being positive. Uses a flat map around the point, so it is for
 * lines of up to some tens of kilometres.
 */
export const project = (
  point: Position,
  from: Position,
  to: Position,
): { share: number; side: number; away: number } => {
  const { north, east } = metresPerDegree(point.latitude);
  /** Metres east and north of the first end. */
  const flat = (place: Position) => [
    wrapLongitude(place.longitude - from.longitude) * east,
    (place.latitude - from.latitude) * north,
  ];
  const [dx, dy] = flat(to);
  const [px, py] = flat(point);
  const length = dx * dx + dy * dy;
  const share = length
    ? Math.min(1, Math.max(0, (px * dx + py * dy) / length))
    : 0;
  return {
    share,
    side: length ? (px * dy - py * dx) / Math.sqrt(length) : 0,
    away: Math.hypot(px - share * dx, py - share * dy),
  };
};

/** A place on the UTM grid, in metres. */
export type Utm = {
  zone: number;
  north: boolean;
  easting: number;
  northing: number;
};

const K0 = 0.9996;
const N = F / (2 - F);
const RECTIFYING = (A / (1 + N)) * (1 + N ** 2 / 4 + N ** 4 / 64);

// Krüger's series to the fourth order, as in Karney, "Transverse Mercator with an accuracy of a few
// nanometers" (2011), equations 35 and 36.
const FORWARD = [
  N / 2 - (2 / 3) * N ** 2 + (5 / 16) * N ** 3 + (41 / 180) * N ** 4,
  (13 / 48) * N ** 2 - (3 / 5) * N ** 3 + (557 / 1440) * N ** 4,
  (61 / 240) * N ** 3 - (103 / 140) * N ** 4,
  (49561 / 161280) * N ** 4,
];
const BACK = [
  N / 2 - (2 / 3) * N ** 2 + (37 / 96) * N ** 3 - (1 / 360) * N ** 4,
  (1 / 48) * N ** 2 + (1 / 15) * N ** 3 - (437 / 1440) * N ** 4,
  (17 / 480) * N ** 3 - (37 / 840) * N ** 4,
  (4397 / 161280) * N ** 4,
];

/** Finds the UTM zone of a place, with the exceptions for Norway and Svalbard. */
export const utmZone = ({ latitude, longitude }: Position): number => {
  const place = wrapLongitude(longitude);
  if (latitude >= 56 && latitude < 64 && place >= 3 && place < 12) return 32;
  if (latitude >= 72 && place >= 0 && place < 42)
    return place < 9 ? 31 : place < 21 ? 33 : place < 33 ? 35 : 37;
  return Math.min(60, Math.floor((place + 180) / 6) + 1);
};

const BANDS = "CDEFGHJKLMNPQRSTUVWX";

/** Finds the letter of the 8° band that a latitude lies in; UTM ends at 80° south and 84° north. */
export const utmBand = (latitude: number): string | undefined =>
  latitude < -80 || latitude > 84
    ? undefined
    : BANDS[Math.min(19, Math.floor((latitude + 80) / 8))];

/** Turns a place into UTM; undefined near the poles, where UTM isn't used. */
export const toUtm = (
  place: Position,
  zone = utmZone(place),
): Utm | undefined => {
  if (!utmBand(place.latitude)) return undefined;
  const latitude = place.latitude * RADIANS;
  const longitude = wrapLongitude(place.longitude - (zone * 6 - 183)) * RADIANS;
  const sin = Math.sin(latitude);
  const t = Math.sinh(Math.atanh(sin) - E * Math.atanh(E * sin));
  const xi = Math.atan2(t, Math.cos(longitude));
  const eta = Math.asinh(
    Math.sin(longitude) / Math.hypot(t, Math.cos(longitude)),
  );
  let [x, y] = [eta, xi];
  FORWARD.forEach((factor, index) => {
    const turn = 2 * (index + 1);
    y += factor * Math.sin(turn * xi) * Math.cosh(turn * eta);
    x += factor * Math.cos(turn * xi) * Math.sinh(turn * eta);
  });
  const north = place.latitude >= 0;
  return {
    zone,
    north,
    easting: 500_000 + K0 * RECTIFYING * x,
    northing: K0 * RECTIFYING * y + (north ? 0 : 10_000_000),
  };
};

/** Turns UTM back into latitude and longitude. */
export const fromUtm = ({ zone, north, easting, northing }: Utm): Position => {
  const xi = (northing - (north ? 0 : 10_000_000)) / (K0 * RECTIFYING);
  const eta = (easting - 500_000) / (K0 * RECTIFYING);
  let [x, y] = [eta, xi];
  BACK.forEach((factor, index) => {
    const turn = 2 * (index + 1);
    y -= factor * Math.sin(turn * xi) * Math.cosh(turn * eta);
    x -= factor * Math.cos(turn * xi) * Math.sinh(turn * eta);
  });
  const target = Math.sin(y) / Math.hypot(Math.sinh(x), Math.cos(y));
  let t = target;
  // Newton's method; two or three rounds are enough.
  for (let round = 0; round < 6; round += 1) {
    const root = Math.hypot(1, t);
    const s = Math.sinh(E * Math.atanh((E * t) / root));
    const found = t * Math.hypot(1, s) - s * root;
    t +=
      ((target - found) / Math.hypot(1, found)) *
      ((1 + (1 - E2) * t ** 2) / ((1 - E2) * root));
  }
  return {
    latitude: Math.atan(t) / RADIANS,
    longitude: wrapLongitude(
      zone * 6 - 183 + Math.atan2(Math.sinh(x), Math.cos(y)) / RADIANS,
    ),
  };
};
