/**
 * Liquid water after the IAPWS Industrial Formulation 1997, region 1 (0 to 350 °C, up to 1,000 bar).
 * Each row is I, J and n of its equation 7. Tested against the release's own check values.
 */
const TERMS: readonly (readonly [number, number, number])[] = [
  [0, -2, 0.14632971213167],
  [0, -1, -0.84548187169114],
  [0, 0, -3.756360367204],
  [0, 1, 3.3855169168385],
  [0, 2, -0.95791963387872],
  [0, 3, 0.15772038513228],
  [0, 4, -0.016616417199501],
  [0, 5, 0.00081214629983568],
  [1, -9, 0.00028319080123804],
  [1, -7, -0.00060706301565874],
  [1, -1, -0.018990068218419],
  [1, 0, -0.032529748770505],
  [1, 1, -0.021841717175414],
  [1, 3, -5.283835796993e-5],
  [2, -3, -0.00047184321073267],
  [2, 0, -0.00030001780793026],
  [2, 1, 4.7661393906987e-5],
  [2, 3, -4.4141845330846e-6],
  [2, 17, -7.2694996297594e-16],
  [3, -4, -3.1679644845054e-5],
  [3, 0, -2.8270797985312e-6],
  [3, 6, -8.5205128120103e-10],
  [4, -5, -2.2425281908e-6],
  [4, -2, -6.5171222895601e-7],
  [4, 10, -1.4341729937924e-13],
  [5, -8, -4.0516996860117e-7],
  [8, -11, -1.2734301741641e-9],
  [8, -6, -1.7424871230634e-10],
  [21, -29, -6.8762131295531e-19],
  [23, -31, 1.4478307828521e-20],
  [29, -38, 2.6335781662795e-23],
  [30, -39, -1.1947622640071e-23],
  [31, -40, 1.8228094581404e-24],
  [32, -41, -9.3537087292458e-26],
];

const GAS_CONSTANT = 461.526;

/** Returns the volume of 1 kg of water in m³ at an absolute pressure in bar and a temperature in °C. */
export const waterVolume = (bar: number, celsius: number): number => {
  const kelvin = celsius + 273.15;
  const pressure = bar / 165.3;
  const inverse = 1386 / kelvin;
  const slope = TERMS.reduce(
    (sum, [i, j, n]) =>
      sum - n * i * (7.1 - pressure) ** (i - 1) * (inverse - 1.222) ** j,
    0,
  );
  return (GAS_CONSTANT * kelvin * slope) / 16.53e6;
};

/** Returns the density of water in kg/m³. */
export const waterDensity = (bar: number, celsius: number): number =>
  1 / waterVolume(bar, celsius);

/** Returns how much water shrinks under pressure, per bar at a steady temperature. */
export const waterCompressibility = (bar: number, celsius: number): number =>
  (waterVolume(bar - 0.5, celsius) - waterVolume(bar + 0.5, celsius)) /
  waterVolume(bar, celsius);

/** Returns how much water swells when it warms, per °C at a steady pressure. */
export const waterExpansion = (bar: number, celsius: number): number =>
  (waterVolume(bar, celsius + 0.05) - waterVolume(bar, celsius - 0.05)) /
  0.1 /
  waterVolume(bar, celsius);
