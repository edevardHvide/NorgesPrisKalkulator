import { MarketParameters, GameTheoryResult } from '../types';
import { MarketModel } from './MarketModel';

export class GameTheoryModel {
  private marketModel: MarketModel;

  constructor() {
    this.marketModel = new MarketModel();
  }

  /**
   * Calculate game theory results including payoff matrix and best response curves
   */
  analyzeGameTheory(params: MarketParameters): GameTheoryResult {
    // Calculate payoff matrix for 2x2 game (fixed vs spot choice)
    const payoffMatrix = this.calculatePayoffMatrix(params);
    
    // Calculate best response curve
    const bestResponseCurve = this.calculateBestResponseCurve(params);
    
    // Find Nash equilibrium (simplified)
    const nashEquilibrium = this.findNashEquilibrium(bestResponseCurve);

    return {
      payoffMatrix,
      bestResponseCurve,
      nashEquilibrium
    };
  }

  /**
   * Calculate 2x2 payoff matrix
   * States: (Spot, Spot), (Spot, Fixed), (Fixed, Spot), (Fixed, Fixed)
   */
  private calculatePayoffMatrix(params: MarketParameters): GameTheoryResult['payoffMatrix'] {
    // Scenario 1: Both choose spot (s = 0)
    const spotSpotResult = this.marketModel.simulate({ ...params, adoptionShare: 0 });
    
    // Scenario 2: One spot, one fixed (s = 0.5)
    const mixedResult = this.marketModel.simulate({ ...params, adoptionShare: 0.5 });
    
    // Scenario 3: Both choose fixed (s = 1)
    const fixedFixedResult = this.marketModel.simulate({ ...params, adoptionShare: 1 });

    return {
      spotSpot: {
        spot: spotSpotResult.system.spotHousehold.bill,
        fixed: spotSpotResult.system.fixedHousehold.bill
      },
      spotFixed: {
        spot: mixedResult.system.spotHousehold.bill,
        fixed: mixedResult.system.fixedHousehold.bill
      },
      fixedSpot: {
        spot: mixedResult.system.spotHousehold.bill,
        fixed: mixedResult.system.fixedHousehold.bill
      },
      fixedFixed: {
        spot: fixedFixedResult.system.spotHousehold.bill,
        fixed: fixedFixedResult.system.fixedHousehold.bill
      }
    };
  }

  /**
   * Calculate best response curve
   * For each adoption share, determine if a household prefers fixed or spot
   */
  private calculateBestResponseCurve(params: MarketParameters): Array<{ adoptionShare: number; bestResponse: number }> {
    const curve: Array<{ adoptionShare: number; bestResponse: number }> = [];
    const steps = 21;

    for (let i = 0; i < steps; i++) {
      const adoptionShare = i / (steps - 1);
      
      // Calculate cost for marginal household choosing each option
      const spotResult = this.marketModel.simulate({ ...params, adoptionShare });
      const fixedResult = this.marketModel.simulate({ ...params, adoptionShare });

      // Best response is 1 if fixed is better, 0 if spot is better
      const bestResponse = fixedResult.system.fixedHousehold.bill < spotResult.system.spotHousehold.bill ? 1 : 0;
      
      curve.push({ adoptionShare, bestResponse });
    }

    return curve;
  }

  /**
   * Find Nash equilibrium (simplified approach)
   * Look for intersection of best response with 45-degree line
   */
  private findNashEquilibrium(bestResponseCurve: Array<{ adoptionShare: number; bestResponse: number }>): { adoptionShare: number; stable: boolean } | undefined {
    // Look for point where best response equals current adoption share
    for (let i = 0; i < bestResponseCurve.length - 1; i++) {
      const current = bestResponseCurve[i];
      const next = bestResponseCurve[i + 1];
      
      // Check if we cross the 45-degree line
      const currentDiff = current.bestResponse - current.adoptionShare;
      const nextDiff = next.bestResponse - next.adoptionShare;
      
      if (currentDiff * nextDiff <= 0) {
        // Found crossing point - interpolate
        const t = Math.abs(currentDiff) / (Math.abs(currentDiff) + Math.abs(nextDiff));
        const equilibriumShare = current.adoptionShare + t * (next.adoptionShare - current.adoptionShare);
        
        return {
          adoptionShare: equilibriumShare,
          stable: true // Simplified stability check
        };
      }
    }

    return undefined;
  }

  /**
   * Calculate welfare metrics (consumer surplus approximation)
   */
  calculateWelfare(params: MarketParameters, adoptionShare: number): {
    consumerSurplus: number;
    producerSurplus: number;
    totalWelfare: number;
  } {
    const result = this.marketModel.simulate({ ...params, adoptionShare });
    
    // Simplified welfare calculation
    // Consumer surplus ≈ 0.5 * (baseline_price - actual_price) * quantity
    const baselinePrice = params.supplyIntercept; // No-demand price
    const avgPrice = result.system.averagePrice;
    const totalQuantity = result.periods.reduce((sum, p) => sum + p.totalLoad, 0);
    
    const consumerSurplus = Math.max(0, 0.5 * (baselinePrice - avgPrice) * totalQuantity);
    const producerSurplus = result.system.totalSystemCost - params.supplyIntercept * totalQuantity;
    const totalWelfare = consumerSurplus + producerSurplus;

    return {
      consumerSurplus,
      producerSurplus,
      totalWelfare
    };
  }
}
