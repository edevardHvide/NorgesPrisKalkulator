import { SimulationResult, Scenario } from '../types';

export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;
  
  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle values that might contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');
  
  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportResultsToCSV = (result: SimulationResult) => {
  const timestamp = new Date().toISOString().split('T')[0];
  
  // Export period-by-period data
  const periodData = result.periods.map(period => ({
    period: period.period + 1,
    equilibrium_price_nok_kwh: period.equilibriumPrice.toFixed(6),
    total_load_mwh: period.totalLoad.toFixed(3),
    fixed_load_mwh: period.fixedLoad.toFixed(3),
    spot_load_mwh: period.spotLoad.toFixed(3),
    supply_intercept: period.supplyIntercept.toFixed(6),
    supply_slope: period.supplySlope.toFixed(8)
  }));
  
  exportToCSV(periodData, `norges-pris-periods-${timestamp}.csv`);
  
  // Export system summary
  const systemData = [{
    adoption_share_percent: (result.parameters.adoptionShare * 100).toFixed(2),
    fixed_price_nok_kwh: result.parameters.fixedPrice.toFixed(3),
    average_price_nok_kwh: result.system.averagePrice.toFixed(6),
    peak_price_nok_kwh: result.system.peakPrice.toFixed(6),
    peak_load_mwh: result.system.peakLoad.toFixed(3),
    total_system_cost_nok: result.system.totalSystemCost.toFixed(2),
    fixed_household_consumption_mwh: result.system.fixedHousehold.consumption.toFixed(3),
    fixed_household_bill_nok: result.system.fixedHousehold.bill.toFixed(2),
    spot_household_consumption_mwh: result.system.spotHousehold.consumption.toFixed(3),
    spot_household_bill_nok: result.system.spotHousehold.bill.toFixed(2),
    cost_difference_nok: result.system.costDifference.toFixed(2),
    demand_baseline_mwh: result.parameters.demandBaseline.toFixed(0),
    demand_elasticity: result.parameters.demandElasticity.toFixed(0),
    supply_intercept_alpha: result.parameters.supplyIntercept.toFixed(6),
    supply_slope_beta: result.parameters.supplySlope.toFixed(8),
    time_horizon_hours: result.parameters.timeHorizon
  }];
  
  exportToCSV(systemData, `norges-pris-summary-${timestamp}.csv`);
};

export const exportAdoptionSweepToCSV = (sweepData: Array<{ adoptionShare: number; result: SimulationResult }>) => {
  const timestamp = new Date().toISOString().split('T')[0];
  
  const data = sweepData.map(item => ({
    adoption_share_percent: (item.adoptionShare * 100).toFixed(1),
    average_price_nok_kwh: item.result.system.averagePrice.toFixed(6),
    peak_price_nok_kwh: item.result.system.peakPrice.toFixed(6),
    peak_load_mwh: item.result.system.peakLoad.toFixed(3),
    total_system_cost_nok: item.result.system.totalSystemCost.toFixed(2),
    fixed_household_bill_nok: item.result.system.fixedHousehold.bill.toFixed(2),
    spot_household_bill_nok: item.result.system.spotHousehold.bill.toFixed(2),
    cost_difference_nok: item.result.system.costDifference.toFixed(2),
    fixed_household_consumption_mwh: item.result.system.fixedHousehold.consumption.toFixed(3),
    spot_household_consumption_mwh: item.result.system.spotHousehold.consumption.toFixed(3),
    average_load_mwh: (item.result.periods.reduce((sum, p) => sum + p.totalLoad, 0) / item.result.periods.length).toFixed(3)
  }));
  
  exportToCSV(data, `norges-pris-adoption-sweep-${timestamp}.csv`);
};

export const exportScenariosToJSON = (scenarios: Scenario[]) => {
  const timestamp = new Date().toISOString().split('T')[0];
  
  const exportData = {
    scenarios,
    metadata: {
      exported: Date.now(),
      version: '1.0.0',
      description: 'NorgesPrisKalkulator scenario export',
      total_scenarios: scenarios.length
    }
  };
  
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `norges-pris-scenarios-${timestamp}.json`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const generateShareableURL = (parameters: any): string => {
  const baseUrl = window.location.origin + window.location.pathname;
  const paramString = encodeURIComponent(JSON.stringify(parameters));
  return `${baseUrl}?params=${paramString}`;
};

export const parseURLParameters = (): any | null => {
  const urlParams = new URLSearchParams(window.location.search);
  const paramString = urlParams.get('params');
  
  if (paramString) {
    try {
      return JSON.parse(decodeURIComponent(paramString));
    } catch (error) {
      console.error('Failed to parse URL parameters:', error);
      return null;
    }
  }
  
  return null;
};

// PNG export for charts (would require html2canvas or similar library)
export const exportChartToPNG = async (elementId: string, filename: string) => {
  // This is a placeholder - would need html2canvas library for actual implementation
  console.log(`Export chart ${elementId} to ${filename} - feature requires html2canvas library`);
  
  // For MVP, we'll just show an alert
  alert('PNG export feature requires additional library (html2canvas) - coming in next version');
};
