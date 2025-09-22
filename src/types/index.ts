// Core types for the power market model

export interface MarketParameters {
  // Adoption share
  adoptionShare: number; // s ∈ [0,1]
  
  // Fixed price contract
  fixedPrice: number; // Pf (NOK/kWh)
  fixedFee?: number; // Optional fixed fee
  
  // Spot demand parameters
  demandBaseline: number; // At (baseline demand level)
  demandElasticity: number; // Bt (price elasticity)
  
  // Fixed group behavior
  fixedBaselineShare: number; // Share of baseline load for fixed group
  fixedPriceResponsiveness: number; // Reduced price responsiveness (0-1)
  reboundThreshold?: number; // τ - price threshold for rebound
  reboundFactor?: number; // γ - rebound multiplier
  
  // Supply curve parameters
  supplyIntercept: number; // αt
  supplySlope: number; // βt
  
  // Time parameters
  timeHorizon: number; // Number of periods to simulate
}

export interface PeriodResult {
  period: number;
  equilibriumPrice: number; // Pt
  totalLoad: number; // Qt
  fixedLoad: number; // Qf,t
  spotLoad: number; // Qs,t
  supplyIntercept: number; // αt
  supplySlope: number; // βt
}

export interface HouseholdResult {
  type: 'fixed' | 'spot';
  consumption: number;
  bill: number;
  averagePrice: number;
}

export interface SystemResult {
  averagePrice: number;
  peakPrice: number;
  peakLoad: number;
  totalSystemCost: number;
  fixedHousehold: HouseholdResult;
  spotHousehold: HouseholdResult;
  costDifference: number; // fixed - spot
}

export interface SimulationResult {
  parameters: MarketParameters;
  periods: PeriodResult[];
  system: SystemResult;
  timestamp: number;
}

export interface Scenario {
  id: string;
  name: string;
  description?: string;
  parameters: MarketParameters;
  result?: SimulationResult;
  created: number;
}

export interface GameTheoryResult {
  payoffMatrix: {
    spotSpot: { spot: number; fixed: number };
    spotFixed: { spot: number; fixed: number };
    fixedSpot: { spot: number; fixed: number };
    fixedFixed: { spot: number; fixed: number };
  };
  nashEquilibrium?: { adoptionShare: number; stable: boolean };
  bestResponseCurve: Array<{ adoptionShare: number; bestResponse: number }>;
}

// Preset configurations
export interface PresetConfig {
  id: string;
  name: string;
  description: string;
  parameters: Partial<MarketParameters>;
  area?: 'NO1' | 'NO2' | 'NO3' | 'NO4' | 'NO5';
}

// Export data formats
export interface ExportData {
  scenarios: Scenario[];
  results: SimulationResult[];
  metadata: {
    exported: number;
    version: string;
    description?: string;
  };
}
