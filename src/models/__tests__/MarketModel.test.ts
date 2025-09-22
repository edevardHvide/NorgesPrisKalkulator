import { MarketModel } from '../MarketModel';
import { MarketParameters } from '../../types';

describe('MarketModel', () => {
  let model: MarketModel;
  let defaultParams: MarketParameters;

  beforeEach(() => {
    model = new MarketModel();
    defaultParams = {
      adoptionShare: 0.3,
      fixedPrice: 1.2,
      demandBaseline: 1000,
      demandElasticity: 100,
      fixedBaselineShare: 1.0,
      fixedPriceResponsiveness: 0.1,
      reboundThreshold: 2.0,
      reboundFactor: 0.2,
      supplyIntercept: 0.5,
      supplySlope: 0.001,
      timeHorizon: 24
    };
  });

  describe('Parameter Validation', () => {
    test('should validate correct parameters', () => {
      const errors = model.validateParameters(defaultParams);
      expect(errors).toHaveLength(0);
    });

    test('should reject negative adoption share', () => {
      const params = { ...defaultParams, adoptionShare: -0.1 };
      const errors = model.validateParameters(params);
      expect(errors).toContain('Adoption share must be between 0 and 1');
    });

    test('should reject adoption share > 1', () => {
      const params = { ...defaultParams, adoptionShare: 1.1 };
      const errors = model.validateParameters(params);
      expect(errors).toContain('Adoption share must be between 0 and 1');
    });

    test('should reject negative fixed price', () => {
      const params = { ...defaultParams, fixedPrice: -1 };
      const errors = model.validateParameters(params);
      expect(errors).toContain('Fixed price must be positive');
    });

    test('should reject negative demand baseline', () => {
      const params = { ...defaultParams, demandBaseline: -100 };
      const errors = model.validateParameters(params);
      expect(errors).toContain('Demand baseline must be positive');
    });

    test('should reject negative elasticity', () => {
      const params = { ...defaultParams, demandElasticity: -50 };
      const errors = model.validateParameters(params);
      expect(errors).toContain('Demand elasticity must be non-negative');
    });

    test('should reject negative supply slope', () => {
      const params = { ...defaultParams, supplySlope: -0.001 };
      const errors = model.validateParameters(params);
      expect(errors).toContain('Supply slope must be non-negative');
    });
  });

  describe('Market Simulation', () => {
    test('should simulate basic market scenario', () => {
      const result = model.simulate(defaultParams);
      
      expect(result).toBeDefined();
      expect(result.periods).toHaveLength(defaultParams.timeHorizon);
      expect(result.system.averagePrice).toBeGreaterThan(0);
      expect(result.system.peakPrice).toBeGreaterThanOrEqual(result.system.averagePrice);
      expect(result.system.totalSystemCost).toBeGreaterThan(0);
    });

    test('should handle zero adoption share', () => {
      const params = { ...defaultParams, adoptionShare: 0 };
      const result = model.simulate(params);
      
      expect(result.periods.every(p => p.fixedLoad === 0)).toBe(true);
      expect(result.system.fixedHousehold.consumption).toBe(0);
    });

    test('should handle full adoption', () => {
      const params = { ...defaultParams, adoptionShare: 1 };
      const result = model.simulate(params);
      
      expect(result.periods.every(p => p.spotLoad === 0)).toBe(true);
      expect(result.system.spotHousehold.consumption).toBe(0);
    });

    test('should show price increase with higher adoption', () => {
      const lowAdoption = model.simulate({ ...defaultParams, adoptionShare: 0.1 });
      const highAdoption = model.simulate({ ...defaultParams, adoptionShare: 0.9 });
      
      expect(highAdoption.system.averagePrice).toBeGreaterThan(lowAdoption.system.averagePrice);
    });
  });

  describe('Adoption Sweep', () => {
    test('should generate adoption sweep data', () => {
      const sweep = model.sweepAdoptionShare(defaultParams, 11);
      
      expect(sweep).toHaveLength(11);
      expect(sweep[0].adoptionShare).toBe(0);
      expect(sweep[10].adoptionShare).toBe(1);
      
      // Prices should generally increase with adoption
      const prices = sweep.map(s => s.result.system.averagePrice);
      expect(prices[10]).toBeGreaterThan(prices[0]);
    });
  });

  describe('Rebound Effect', () => {
    test('should apply rebound when price exceeds threshold', () => {
      const paramsWithRebound = {
        ...defaultParams,
        reboundThreshold: 0.8, // Low threshold to trigger rebound
        reboundFactor: 0.5
      };
      
      const result = model.simulate(paramsWithRebound);
      
      // Should have some periods with rebound effect
      expect(result.periods.some(p => p.equilibriumPrice > paramsWithRebound.reboundThreshold!)).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    test('should handle zero elasticity (perfectly inelastic demand)', () => {
      const params = { ...defaultParams, demandElasticity: 0 };
      const result = model.simulate(params);
      
      expect(result.periods.every(p => p.spotLoad === defaultParams.demandBaseline * (1 - params.adoptionShare))).toBe(true);
    });

    test('should handle zero supply slope (perfectly elastic supply)', () => {
      const params = { ...defaultParams, supplySlope: 0 };
      const result = model.simulate(params);
      
      expect(result.periods.every(p => p.equilibriumPrice === params.supplyIntercept)).toBe(true);
    });

    test('should handle single time period', () => {
      const params = { ...defaultParams, timeHorizon: 1 };
      const result = model.simulate(params);
      
      expect(result.periods).toHaveLength(1);
      expect(result.system.averagePrice).toBe(result.system.peakPrice);
    });
  });

  describe('Mathematical Consistency', () => {
    test('should satisfy supply equals demand', () => {
      const result = model.simulate(defaultParams);
      
      result.periods.forEach(period => {
        const totalDemand = period.fixedLoad + period.spotLoad;
        const supplyPrice = period.supplyIntercept + period.supplySlope * totalDemand;
        
        expect(Math.abs(period.equilibriumPrice - supplyPrice)).toBeLessThan(1e-6);
        expect(Math.abs(period.totalLoad - totalDemand)).toBeLessThan(1e-6);
      });
    });

    test('should maintain conservation of mass', () => {
      const result = model.simulate(defaultParams);
      
      const totalFixedConsumption = result.periods.reduce((sum, p) => sum + p.fixedLoad, 0);
      const totalSpotConsumption = result.periods.reduce((sum, p) => sum + p.spotLoad, 0);
      const totalSystemConsumption = result.periods.reduce((sum, p) => sum + p.totalLoad, 0);
      
      expect(Math.abs(totalSystemConsumption - (totalFixedConsumption + totalSpotConsumption))).toBeLessThan(1e-6);
    });
  });
});

// Mock Jest globals for environments without Jest
if (typeof describe === 'undefined') {
  global.describe = (name: string, fn: Function) => {
    console.log(`\n=== ${name} ===`);
    fn();
  };
  
  global.test = (name: string, fn: Function) => {
    try {
      fn();
      console.log(`✓ ${name}`);
    } catch (error) {
      console.log(`✗ ${name}: ${error.message}`);
    }
  };
  
  global.expect = (actual: any) => ({
    toBe: (expected: any) => {
      if (actual !== expected) throw new Error(`Expected ${expected}, got ${actual}`);
    },
    toBeGreaterThan: (expected: any) => {
      if (actual <= expected) throw new Error(`Expected ${actual} > ${expected}`);
    },
    toBeGreaterThanOrEqual: (expected: any) => {
      if (actual < expected) throw new Error(`Expected ${actual} >= ${expected}`);
    },
    toBeLessThan: (expected: any) => {
      if (actual >= expected) throw new Error(`Expected ${actual} < ${expected}`);
    },
    toHaveLength: (expected: any) => {
      if (actual.length !== expected) throw new Error(`Expected length ${expected}, got ${actual.length}`);
    },
    toContain: (expected: any) => {
      if (!actual.includes(expected)) throw new Error(`Expected array to contain ${expected}`);
    },
    toBeDefined: () => {
      if (actual === undefined) throw new Error('Expected value to be defined');
    }
  });
  
  global.beforeEach = (fn: Function) => fn();
}
