import { MarketParameters, PeriodResult, SystemResult, HouseholdResult, SimulationResult } from '../types';

export class MarketModel {
  /**
   * Compute spot demand for a given price
   * Qs,t(Pt) = At - Bt * Pt (linear demand)
   */
  private computeSpotDemand(price: number, baseline: number, elasticity: number): number {
    return Math.max(0, baseline - elasticity * price);
  }

  /**
   * Compute fixed group demand
   * Qf,t = baselineShare * baseline * (1 + γ * I{Pt > τ})
   */
  private computeFixedDemand(
    price: number,
    baseline: number,
    baselineShare: number,
    reboundThreshold?: number,
    reboundFactor?: number
  ): number {
    let demand = baselineShare * baseline;
    
    // Apply rebound effect if price exceeds threshold
    if (reboundThreshold && reboundFactor && price > reboundThreshold) {
      demand *= (1 + reboundFactor);
    }
    
    return Math.max(0, demand);
  }

  /**
   * Solve for equilibrium price in a single period
   * Supply: P = α + β * Q
   * Demand: Q = Qf + Qs = Qf + (A - B*P)
   * Equilibrium: α + β*Q = P and Q = Qf + A - B*P
   */
  private solveEquilibrium(
    params: MarketParameters,
    period: number,
    supplyIntercept: number,
    supplySlope: number
  ): PeriodResult {
    const { adoptionShare, demandBaseline, demandElasticity, fixedBaselineShare, 
            reboundThreshold, reboundFactor } = params;

    // For linear supply and demand, we can solve analytically
    // P = α + β*(Qf + A - B*P)
    // P = α + β*Qf + β*A - β*B*P
    // P + β*B*P = α + β*Qf + β*A
    // P(1 + β*B) = α + β*Qf + β*A
    
    // Initial estimate for fixed demand (without rebound)
    let fixedDemand = this.computeFixedDemand(
      0, // Initial price estimate
      demandBaseline,
      fixedBaselineShare * adoptionShare
    );

    // Iterative solution to handle rebound effect
    let price = 0;
    let iterations = 0;
    const maxIterations = 50;
    const tolerance = 1e-6;

    do {
      const oldPrice = price;
      
      // Update fixed demand based on current price
      fixedDemand = this.computeFixedDemand(
        price,
        demandBaseline,
        fixedBaselineShare * adoptionShare,
        reboundThreshold,
        reboundFactor
      );

      // Solve for new equilibrium price
      const denominator = 1 + supplySlope * demandElasticity * (1 - adoptionShare);
      price = (supplyIntercept + supplySlope * (fixedDemand + demandBaseline * (1 - adoptionShare))) / denominator;
      
      // Check convergence
      if (Math.abs(price - oldPrice) < tolerance) break;
      iterations++;
    } while (iterations < maxIterations);

    // Calculate final demands
    const spotDemand = this.computeSpotDemand(price, demandBaseline * (1 - adoptionShare), demandElasticity * (1 - adoptionShare));
    const totalLoad = fixedDemand + spotDemand;

    return {
      period,
      equilibriumPrice: price,
      totalLoad,
      fixedLoad: fixedDemand,
      spotLoad: spotDemand,
      supplyIntercept,
      supplySlope
    };
  }

  /**
   * Run full market simulation
   */
  simulate(params: MarketParameters): SimulationResult {
    const periods: PeriodResult[] = [];
    
    // For MVP, we'll use constant supply parameters
    // In future versions, these could vary by time period
    for (let t = 0; t < params.timeHorizon; t++) {
      const result = this.solveEquilibrium(
        params,
        t,
        params.supplyIntercept,
        params.supplySlope
      );
      periods.push(result);
    }

    // Calculate system-wide results
    const systemResult = this.calculateSystemResults(params, periods);

    return {
      parameters: params,
      periods,
      system: systemResult,
      timestamp: Date.now()
    };
  }

  /**
   * Calculate system-wide metrics and household results
   */
  private calculateSystemResults(params: MarketParameters, periods: PeriodResult[]): SystemResult {
    const prices = periods.map(p => p.equilibriumPrice);
    const loads = periods.map(p => p.totalLoad);
    const fixedLoads = periods.map(p => p.fixedLoad);
    const spotLoads = periods.map(p => p.spotLoad);

    // System metrics
    const averagePrice = prices.reduce((sum, p) => sum + p, 0) / prices.length;
    const peakPrice = Math.max(...prices);
    const peakLoad = Math.max(...loads);
    const totalSystemCost = periods.reduce((sum, p) => sum + p.equilibriumPrice * p.totalLoad, 0);

    // Representative household results
    const totalFixedConsumption = fixedLoads.reduce((sum, q) => sum + q, 0);
    const totalSpotConsumption = spotLoads.reduce((sum, q) => sum + q, 0);

    // Fixed household (pays fixed price)
    const fixedHousehold: HouseholdResult = {
      type: 'fixed',
      consumption: totalFixedConsumption / Math.max(params.adoptionShare, 0.001), // Per household
      bill: (totalFixedConsumption / Math.max(params.adoptionShare, 0.001)) * params.fixedPrice,
      averagePrice: params.fixedPrice
    };

    // Spot household (pays spot prices)
    const spotHousehold: HouseholdResult = {
      type: 'spot',
      consumption: totalSpotConsumption / Math.max(1 - params.adoptionShare, 0.001), // Per household
      bill: periods.reduce((sum, p) => sum + p.equilibriumPrice * (p.spotLoad / Math.max(1 - params.adoptionShare, 0.001)), 0),
      averagePrice: averagePrice
    };

    const costDifference = fixedHousehold.bill - spotHousehold.bill;

    return {
      averagePrice,
      peakPrice,
      peakLoad,
      totalSystemCost,
      fixedHousehold,
      spotHousehold,
      costDifference
    };
  }

  /**
   * Run adoption share sweep from 0 to 1
   */
  sweepAdoptionShare(baseParams: MarketParameters, steps: number = 21): Array<{ adoptionShare: number; result: SimulationResult }> {
    const results: Array<{ adoptionShare: number; result: SimulationResult }> = [];
    
    for (let i = 0; i < steps; i++) {
      const adoptionShare = i / (steps - 1);
      const params = { ...baseParams, adoptionShare };
      const result = this.simulate(params);
      results.push({ adoptionShare, result });
    }
    
    return results;
  }

  /**
   * Validate model parameters
   */
  validateParameters(params: MarketParameters): string[] {
    const errors: string[] = [];

    if (params.adoptionShare < 0 || params.adoptionShare > 1) {
      errors.push('Adoption share must be between 0 and 1');
    }

    if (params.fixedPrice <= 0) {
      errors.push('Fixed price must be positive');
    }

    if (params.demandBaseline <= 0) {
      errors.push('Demand baseline must be positive');
    }

    if (params.demandElasticity < 0) {
      errors.push('Demand elasticity must be non-negative');
    }

    if (params.supplySlope < 0) {
      errors.push('Supply slope must be non-negative');
    }

    if (params.timeHorizon <= 0) {
      errors.push('Time horizon must be positive');
    }

    if (params.fixedBaselineShare < 0 || params.fixedBaselineShare > 2) {
      errors.push('Fixed baseline share should typically be between 0 and 2');
    }

    return errors;
  }
}
