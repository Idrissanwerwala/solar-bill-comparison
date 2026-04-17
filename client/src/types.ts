export interface ElectricityPriceInfo {
  currency: string;
  pricePerUnit: number;
  annualIncreaseRate: number;
}

export interface ProjectionPoint {
  monthIndex: number;
  label: string;
  gridOnlyCost: number;
  withSolarCost: number;
  savings: number;
}

export interface SolarInfo {
  monthlySolarUnits: number;
  coveragePercentage: number;
  gridUnitsAfterSolar: number;
  monthlyBillWithSolar: number;
  yearlyBillWithSolar: number;
  threeYearBillWithSolar: number;
  monthlySavings: number;
  yearlySavings: number;
  threeYearSavings: number;
  solarInstallationCost: number;
  paybackYears: number | null;
  co2SavedPerYearKg: number;
}

export interface GridOnlyInfo {
  monthlyBill: number;
  yearlyBill: number;
  threeYearBill: number;
}

export interface CalculationResult {
  currency: string;
  basePricePerUnit: number;
  annualIncreaseRate: number;
  input: {
    unitsPerMonth: number;
    panelKW: number;
  };
  gridOnly: GridOnlyInfo;
  solar: SolarInfo;
  projection: ProjectionPoint[];
}

/* ===============================
   COMMON TYPES
================================ */

export type RetroStatus = 'true' | 'false';

/* ===============================
   PLANET CORE DATA
================================ */

export interface PlanetCore {
  current_sign: number;
  fullDegree: number;
  normDegree: number;
  isRetro: RetroStatus;
  house_number?: number;
}

/* ===============================
   RAW / INDEXED PLANET ITEM
   (First response object)
================================ */

export interface IndexedPlanetItem {
  name: string;
  fullDegree: number;
  normDegree: number;
  isRetro: RetroStatus;
  current_sign: number;
  house_number?: number;
}

/* ===============================
   AYANAMSA INFO
================================ */

export interface AyanamsaInfo {
  name: 'ayanamsa';
  value: number;
}

/* ===============================
   DEBUG INFO
================================ */

export interface DebugInfo {
  observation_point: string;
  ayanamsa: string;
}

/* ===============================
   RAW PLANET RESPONSE OBJECT
================================ */

export interface RawPlanetResponse {
  [key: number]: IndexedPlanetItem | AyanamsaInfo;
  debug: DebugInfo;
}

/* ===============================
   CLEAN PLANET MAP
   (Second response object)
================================ */

export interface PlanetMap {
  Ascendant: PlanetCore;
  Sun: PlanetCore;
  Moon: PlanetCore;
  Mars: PlanetCore;
  Mercury: PlanetCore;
  Jupiter: PlanetCore;
  Venus: PlanetCore;
  Saturn: PlanetCore;
  Rahu: PlanetCore;
  Ketu: PlanetCore;
  Uranus: PlanetCore;
  Neptune: PlanetCore;
  Pluto: PlanetCore;
}

/* ===============================
   FINAL API RESPONSE
================================ */

export type PlanetApiResponse = [
  RawPlanetResponse,
  PlanetMap
];
