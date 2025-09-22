import React from 'react';
import { SimulationResult, MarketParameters } from '../types';
import { exportResultsToCSV } from '../utils/exportUtils';

interface OverviewTabProps {
  result: SimulationResult | null;
  parameters: MarketParameters;
  validationErrors: string[];
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  result,
  parameters,
  validationErrors
}) => {
  if (validationErrors.length > 0) {
    return (
      <div className="card">
        <h3 style={{ color: '#dc2626', marginBottom: '16px' }}>Cannot Run Simulation</h3>
        <p style={{ color: '#6b7280', marginBottom: '16px' }}>
          Please fix the following validation errors in the parameter panel:
        </p>
        <ul style={{ color: '#dc2626', paddingLeft: '20px' }}>
          {validationErrors.map((error, index) => (
            <li key={index} style={{ marginBottom: '8px' }}>{error}</li>
          ))}
        </ul>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="card">
        <h3>Loading...</h3>
        <p>Running simulation with current parameters...</p>
      </div>
    );
  }

  const formatCurrency = (value: number) => `${value.toFixed(2)} NOK`;
  const formatEnergy = (value: number) => `${value.toFixed(1)} MWh`;
  const formatPrice = (value: number) => `${value.toFixed(3)} NOK/kWh`;
  const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;

  // Calculate comparison metrics (vs baseline scenario with s=0)
  const baselineAdoption = 0;
  const currentAdoption = parameters.adoptionShare;
  
  return (
    <div>
      {/* Key Performance Indicators */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-value">{formatPrice(result.system.averagePrice)}</div>
          <div className="kpi-label">Average Price</div>
        </div>
        
        <div className="kpi-card">
          <div className="kpi-value">{formatPrice(result.system.peakPrice)}</div>
          <div className="kpi-label">Peak Price</div>
        </div>
        
        <div className="kpi-card">
          <div className="kpi-value">{formatEnergy(result.system.peakLoad)}</div>
          <div className="kpi-label">Peak Load</div>
        </div>
        
        <div className="kpi-card">
          <div className="kpi-value">{formatCurrency(result.system.totalSystemCost)}</div>
          <div className="kpi-label">Total System Cost</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Household Comparison */}
        <div className="card">
          <h3 className="card-title">Representative Household Costs</h3>
          
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#3b82f6', marginBottom: '8px' }}>
              Fixed-Price Household
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
              <div>
                <span style={{ color: '#6b7280' }}>Consumption:</span>
                <div style={{ fontWeight: '600' }}>{formatEnergy(result.system.fixedHousehold.consumption)}</div>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>Total Bill:</span>
                <div style={{ fontWeight: '600' }}>{formatCurrency(result.system.fixedHousehold.bill)}</div>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>Avg Price:</span>
                <div style={{ fontWeight: '600' }}>{formatPrice(result.system.fixedHousehold.averagePrice)}</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#059669', marginBottom: '8px' }}>
              Spot-Price Household
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px' }}>
              <div>
                <span style={{ color: '#6b7280' }}>Consumption:</span>
                <div style={{ fontWeight: '600' }}>{formatEnergy(result.system.spotHousehold.consumption)}</div>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>Total Bill:</span>
                <div style={{ fontWeight: '600' }}>{formatCurrency(result.system.spotHousehold.bill)}</div>
              </div>
              <div>
                <span style={{ color: '#6b7280' }}>Avg Price:</span>
                <div style={{ fontWeight: '600' }}>{formatPrice(result.system.spotHousehold.averagePrice)}</div>
              </div>
            </div>
          </div>

          <div style={{ 
            padding: '12px', 
            backgroundColor: result.system.costDifference > 0 ? '#fef2f2' : '#f0fdf4',
            borderRadius: '6px',
            border: `1px solid ${result.system.costDifference > 0 ? '#fecaca' : '#bbf7d0'}`
          }}>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
              Cost Difference (Fixed - Spot):
            </div>
            <div style={{ 
              fontSize: '16px', 
              fontWeight: '700',
              color: result.system.costDifference > 0 ? '#dc2626' : '#059669'
            }}>
              {result.system.costDifference > 0 ? '+' : ''}{formatCurrency(result.system.costDifference)}
            </div>
            <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
              {result.system.costDifference > 0 
                ? 'Fixed-price households pay more'
                : 'Fixed-price households pay less'
              }
            </div>
          </div>
        </div>

        {/* Market Summary */}
        <div className="card">
          <h3 className="card-title">Market Summary</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
                Fixed-Price Adoption
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
                {formatPercent(parameters.adoptionShare)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
                Total Periods Simulated
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
                {result.periods.length} hours
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
                Average Load per Period
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
                {formatEnergy(result.periods.reduce((sum, p) => sum + p.totalLoad, 0) / result.periods.length)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
                Price Volatility (Peak/Avg)
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
                {(result.system.peakPrice / result.system.averagePrice).toFixed(2)}x
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Period-by-Period Summary */}
      <div className="card">
        <h3 className="card-title">Period Details</h3>
        
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          <table style={{ width: '100%', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <th style={{ padding: '8px', textAlign: 'left', color: '#6b7280' }}>Period</th>
                <th style={{ padding: '8px', textAlign: 'right', color: '#6b7280' }}>Price</th>
                <th style={{ padding: '8px', textAlign: 'right', color: '#6b7280' }}>Total Load</th>
                <th style={{ padding: '8px', textAlign: 'right', color: '#6b7280' }}>Fixed Load</th>
                <th style={{ padding: '8px', textAlign: 'right', color: '#6b7280' }}>Spot Load</th>
              </tr>
            </thead>
            <tbody>
              {result.periods.map((period) => (
                <tr key={period.period} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '8px' }}>{period.period + 1}</td>
                  <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace' }}>
                    {formatPrice(period.equilibriumPrice)}
                  </td>
                  <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace' }}>
                    {formatEnergy(period.totalLoad)}
                  </td>
                  <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace' }}>
                    {formatEnergy(period.fixedLoad)}
                  </td>
                  <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'monospace' }}>
                    {formatEnergy(period.spotLoad)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Options */}
      <div className="card">
        <h3 className="card-title">Export Results</h3>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => exportResultsToCSV(result)}
          >
            Export to CSV
          </button>
          
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `norges-pris-results-${new Date().toISOString().split('T')[0]}.json`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
          >
            Export to JSON
          </button>
        </div>
      </div>

      {/* Model Assumptions Summary */}
      <div className="card">
        <h3 className="card-title">Current Model Assumptions</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
          <div>
            <h4 style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase' }}>
              Demand
            </h4>
            <div>Baseline: {formatEnergy(parameters.demandBaseline)}</div>
            <div>Elasticity: {parameters.demandElasticity}</div>
            <div>Fixed group baseline: {formatPercent(parameters.fixedBaselineShare)}</div>
          </div>
          
          <div>
            <h4 style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase' }}>
              Supply
            </h4>
            <div>Intercept (α): {formatPrice(parameters.supplyIntercept)}</div>
            <div>Slope (β): {parameters.supplySlope.toFixed(4)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
