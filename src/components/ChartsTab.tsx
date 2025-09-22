import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, ScatterChart, Scatter } from 'recharts';
import { SimulationResult, MarketParameters } from '../types';
import { exportAdoptionSweepToCSV, exportChartToPNG } from '../utils/exportUtils';

interface ChartsTabProps {
  result: SimulationResult | null;
  adoptionSweep: Array<{ adoptionShare: number; result: SimulationResult }>;
  parameters: MarketParameters;
}

export const ChartsTab: React.FC<ChartsTabProps> = ({
  result,
  adoptionSweep,
  parameters
}) => {
  // Prepare data for adoption sweep charts
  const adoptionSweepData = adoptionSweep.map(item => ({
    adoptionShare: item.adoptionShare * 100, // Convert to percentage
    averagePrice: item.result.system.averagePrice,
    peakPrice: item.result.system.peakPrice,
    fixedBill: item.result.system.fixedHousehold.bill,
    spotBill: item.result.system.spotHousehold.bill,
    costDifference: item.result.system.costDifference,
    totalLoad: item.result.periods.reduce((sum, p) => sum + p.totalLoad, 0) / item.result.periods.length
  }));

  // Prepare time series data
  const timeSeriesData = result ? result.periods.map(period => ({
    period: period.period + 1,
    price: period.equilibriumPrice,
    totalLoad: period.totalLoad,
    fixedLoad: period.fixedLoad,
    spotLoad: period.spotLoad
  })) : [];

  // Load duration curve data (sorted by price descending)
  const loadDurationData = result ? 
    [...result.periods]
      .sort((a, b) => b.equilibriumPrice - a.equilibriumPrice)
      .map((period, index) => ({
        hour: index + 1,
        price: period.equilibriumPrice,
        load: period.totalLoad
      })) : [];

  const formatCurrency = (value: number) => `${value.toFixed(2)} NOK`;
  const formatPrice = (value: number) => `${value.toFixed(3)} NOK/kWh`;
  const formatEnergy = (value: number) => `${value.toFixed(1)} MWh`;

  return (
    <div>
      {/* Price vs Adoption Share */}
      <div className="chart-container">
        <h3 className="chart-title">Price vs Fixed-Price Adoption Share</h3>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={adoptionSweepData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="adoptionShare" 
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Fixed-Price Adoption (%)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Price (NOK/kWh)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              formatter={(value: number, name: string) => [
                name === 'averagePrice' ? formatPrice(value) : formatPrice(value),
                name === 'averagePrice' ? 'Average Price' : 'Peak Price'
              ]}
              labelFormatter={(label: number) => `Adoption: ${label}%`}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px' }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="averagePrice" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
              name="Average Price"
            />
            <Line 
              type="monotone" 
              dataKey="peakPrice" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={{ fill: '#ef4444', strokeWidth: 0, r: 3 }}
              name="Peak Price"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Cost Difference vs Adoption */}
      <div className="chart-container">
        <h3 className="chart-title">Household Cost Difference vs Adoption Share</h3>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={adoptionSweepData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="adoptionShare" 
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Fixed-Price Adoption (%)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Cost Difference (NOK)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              formatter={(value: number) => [formatCurrency(value), 'Fixed - Spot Bill']}
              labelFormatter={(label: number) => `Adoption: ${label}%`}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px' }}
            />
            <Line 
              type="monotone" 
              dataKey="costDifference" 
              stroke="#059669" 
              strokeWidth={2}
              dot={{ fill: '#059669', strokeWidth: 0, r: 3 }}
            />
            {/* Add reference line at y=0 */}
            <Line 
              type="monotone" 
              dataKey={() => 0} 
              stroke="#6b7280" 
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
        <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', marginTop: '8px' }}>
          Positive values: Fixed-price households pay more | Negative values: Fixed-price households pay less
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Time Series - Current Scenario */}
        <div className="chart-container">
          <h3 className="chart-title">
            Time Series - Current Scenario
            <div style={{ fontSize: '12px', fontWeight: 'normal', color: '#6b7280' }}>
              Adoption: {(parameters.adoptionShare * 100).toFixed(1)}%
            </div>
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="period" 
                stroke="#6b7280"
                fontSize={11}
                label={{ value: 'Hour', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={11}
                label={{ value: 'Price (NOK/kWh)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                formatter={(value: number) => [formatPrice(value), 'Price']}
                labelFormatter={(label: number) => `Hour ${label}`}
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px' }}
              />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Load Breakdown */}
        <div className="chart-container">
          <h3 className="chart-title">Load Breakdown by Hour</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="period" 
                stroke="#6b7280"
                fontSize={11}
                label={{ value: 'Hour', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={11}
                label={{ value: 'Load (MWh)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  formatEnergy(value), 
                  name === 'fixedLoad' ? 'Fixed Load' : 'Spot Load'
                ]}
                labelFormatter={(label: number) => `Hour ${label}`}
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px' }}
              />
              <Legend />
              <Bar dataKey="fixedLoad" stackId="a" fill="#3b82f6" name="Fixed Load" />
              <Bar dataKey="spotLoad" stackId="a" fill="#059669" name="Spot Load" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Load Duration Curve */}
      <div className="chart-container">
        <h3 className="chart-title">Load Duration Curve - Current Scenario</h3>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={loadDurationData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="hour" 
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Hours (sorted by price)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              yAxisId="price"
              orientation="left"
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Price (NOK/kWh)', angle: -90, position: 'insideLeft' }}
            />
            <YAxis 
              yAxisId="load"
              orientation="right"
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Load (MWh)', angle: 90, position: 'insideRight' }}
            />
            <Tooltip 
              formatter={(value: number, name: string) => [
                name === 'price' ? formatPrice(value) : formatEnergy(value),
                name === 'price' ? 'Price' : 'Load'
              ]}
              labelFormatter={(label: number) => `Hour ${label}`}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px' }}
            />
            <Legend />
            <Line 
              yAxisId="price"
              type="monotone" 
              dataKey="price" 
              stroke="#ef4444" 
              strokeWidth={2}
              dot={false}
              name="Price"
            />
            <Line 
              yAxisId="load"
              type="monotone" 
              dataKey="load" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={false}
              name="Load"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Export Options */}
      <div className="card">
        <h3 className="card-title">Export Charts & Data</h3>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => exportAdoptionSweepToCSV(adoptionSweep)}
            disabled={adoptionSweep.length === 0}
          >
            Export Adoption Sweep (CSV)
          </button>
          
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => exportChartToPNG('price-adoption-chart', 'price-vs-adoption.png')}
          >
            Export Charts (PNG)
          </button>
          
          {result && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const timeSeriesData = result.periods.map(p => ({
                  period: p.period + 1,
                  price: p.equilibriumPrice,
                  totalLoad: p.totalLoad,
                  fixedLoad: p.fixedLoad,
                  spotLoad: p.spotLoad
                }));
                
                const csvContent = [
                  'period,price_nok_kwh,total_load_mwh,fixed_load_mwh,spot_load_mwh',
                  ...timeSeriesData.map(row => 
                    `${row.period},${row.price.toFixed(6)},${row.totalLoad.toFixed(3)},${row.fixedLoad.toFixed(3)},${row.spotLoad.toFixed(3)}`
                  )
                ].join('\n');
                
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `time-series-${new Date().toISOString().split('T')[0]}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
            >
              Export Time Series (CSV)
            </button>
          )}
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="card">
        <h3 className="card-title">Chart Summary Statistics</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <h4 style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Price Range</h4>
            <div style={{ fontSize: '12px' }}>
              <div>Min: {result ? formatPrice(Math.min(...result.periods.map(p => p.equilibriumPrice))) : 'N/A'}</div>
              <div>Max: {result ? formatPrice(Math.max(...result.periods.map(p => p.equilibriumPrice))) : 'N/A'}</div>
              <div>Avg: {result ? formatPrice(result.system.averagePrice) : 'N/A'}</div>
            </div>
          </div>
          
          <div>
            <h4 style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Load Range</h4>
            <div style={{ fontSize: '12px' }}>
              <div>Min: {result ? formatEnergy(Math.min(...result.periods.map(p => p.totalLoad))) : 'N/A'}</div>
              <div>Max: {result ? formatEnergy(Math.max(...result.periods.map(p => p.totalLoad))) : 'N/A'}</div>
              <div>Avg: {result ? formatEnergy(result.periods.reduce((sum, p) => sum + p.totalLoad, 0) / result.periods.length) : 'N/A'}</div>
            </div>
          </div>
          
          <div>
            <h4 style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Adoption Impact</h4>
            <div style={{ fontSize: '12px' }}>
              {adoptionSweep.length > 0 && (
                <>
                  <div>Price change: {((adoptionSweep[adoptionSweep.length-1].result.system.averagePrice / adoptionSweep[0].result.system.averagePrice - 1) * 100).toFixed(1)}%</div>
                  <div>Cost difference range: {formatCurrency(Math.min(...adoptionSweepData.map(d => d.costDifference)))} to {formatCurrency(Math.max(...adoptionSweepData.map(d => d.costDifference)))}</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
