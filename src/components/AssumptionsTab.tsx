import React from 'react';
import { MarketParameters } from '../types';

interface AssumptionsTabProps {
  parameters: MarketParameters;
  validationErrors: string[];
}

export const AssumptionsTab: React.FC<AssumptionsTabProps> = ({
  parameters,
  validationErrors
}) => {
  const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;
  const formatCurrency = (value: number) => `${value.toFixed(3)} NOK/kWh`;
  const formatNumber = (value: number, decimals: number = 2) => value.toFixed(decimals);

  return (
    <div>
      {/* Model Overview */}
      <div className="card">
        <h3 className="card-title">Model Overview</h3>
        
        <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
          <p style={{ marginBottom: '12px' }}>
            This model simulates a two-group electricity market with households choosing between 
            fixed-price and spot-price contracts. The model solves for market equilibrium in each 
            time period and analyzes the strategic interactions between consumer groups.
          </p>
          
          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
            Key Features
          </h4>
          <ul style={{ fontSize: '13px', color: '#6b7280', paddingLeft: '16px' }}>
            <li style={{ marginBottom: '4px' }}>Two consumer groups: fixed-price and spot-price households</li>
            <li style={{ marginBottom: '4px' }}>Linear supply curve with configurable slope and intercept</li>
            <li style={{ marginBottom: '4px' }}>Price-responsive demand with different elasticities by group</li>
            <li style={{ marginBottom: '4px' }}>Optional rebound effect for fixed-price households</li>
            <li style={{ marginBottom: '4px' }}>Game-theoretic analysis of contract choice</li>
          </ul>
        </div>
      </div>

      {/* Current Parameters */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card">
          <h3 className="card-title">Market Structure Parameters</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Adoption Share (s)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatPercent(parameters.adoptionShare)}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Fixed Price (Pf)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatCurrency(parameters.fixedPrice)}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Time Horizon</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{parameters.timeHorizon} hours</span>
            </div>
            
            {parameters.fixedFee && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '14px', color: '#374151' }}>Fixed Fee</span>
                <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatNumber(parameters.fixedFee)} NOK</span>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Demand Parameters</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Baseline Demand (A)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatNumber(parameters.demandBaseline, 0)} MWh</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Price Elasticity (B)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatNumber(parameters.demandElasticity, 0)}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Fixed Group Baseline Share</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatNumber(parameters.fixedBaselineShare)}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Fixed Price Responsiveness</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatPercent(parameters.fixedPriceResponsiveness)}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card">
          <h3 className="card-title">Supply Parameters</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Supply Intercept (α)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatCurrency(parameters.supplyIntercept)}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Supply Slope (β)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>{formatNumber(parameters.supplySlope, 6)}</span>
            </div>
          </div>
          
          <div style={{ marginTop: '16px', fontSize: '12px', color: '#6b7280' }}>
            <strong>Supply Function:</strong> P = α + β × Q
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Rebound Effect</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Rebound Threshold (τ)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>
                {parameters.reboundThreshold ? formatCurrency(parameters.reboundThreshold) : 'Not set'}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontSize: '14px', color: '#374151' }}>Rebound Factor (γ)</span>
              <span style={{ fontSize: '14px', fontWeight: '600', fontFamily: 'monospace' }}>
                {parameters.reboundFactor ? formatPercent(parameters.reboundFactor) : 'Not set'}
              </span>
            </div>
          </div>
          
          <div style={{ marginTop: '16px', fontSize: '12px', color: '#6b7280' }}>
            <strong>Rebound Effect:</strong> Fixed-group demand increases by γ when spot price exceeds τ
          </div>
        </div>
      </div>

      {/* Mathematical Formulation */}
      <div className="card">
        <h3 className="card-title">Mathematical Formulation</h3>
        
        <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
            Demand Functions
          </h4>
          
          <div style={{ 
            backgroundColor: '#f8fafc', 
            padding: '16px', 
            borderRadius: '6px', 
            marginBottom: '16px',
            fontFamily: 'monospace',
            fontSize: '13px'
          }}>
            <div style={{ marginBottom: '8px' }}>
              <strong>Spot Group:</strong> Q<sub>s,t</sub>(P<sub>t</sub>) = (1-s) × [A<sub>t</sub> - B<sub>t</sub> × P<sub>t</sub>]
            </div>
            <div style={{ marginBottom: '8px' }}>
              <strong>Fixed Group:</strong> Q<sub>f,t</sub> = s × baseline_share × A<sub>t</sub> × (1 + γ × 𝟙{'{P_t > τ}'})
            </div>
            <div>
              <strong>Total Demand:</strong> Q<sub>t</sub> = Q<sub>s,t</sub> + Q<sub>f,t</sub>
            </div>
          </div>

          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
            Supply Function
          </h4>
          
          <div style={{ 
            backgroundColor: '#f8fafc', 
            padding: '16px', 
            borderRadius: '6px', 
            marginBottom: '16px',
            fontFamily: 'monospace',
            fontSize: '13px'
          }}>
            <div>
              <strong>Linear Supply:</strong> P<sub>t</sub> = α<sub>t</sub> + β<sub>t</sub> × Q<sub>t</sub>
            </div>
          </div>

          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#1e293b' }}>
            Market Equilibrium
          </h4>
          
          <div style={{ 
            backgroundColor: '#f8fafc', 
            padding: '16px', 
            borderRadius: '6px',
            fontFamily: 'monospace',
            fontSize: '13px'
          }}>
            <div style={{ marginBottom: '8px' }}>
              <strong>Equilibrium Condition:</strong> Supply = Demand
            </div>
            <div style={{ marginBottom: '8px' }}>
              α<sub>t</sub> + β<sub>t</sub> × Q<sub>t</sub> = P<sub>t</sub>
            </div>
            <div>
              Q<sub>t</sub> = Q<sub>s,t</sub>(P<sub>t</sub>) + Q<sub>f,t</sub>
            </div>
          </div>
        </div>
      </div>

      {/* Model Limitations and Assumptions */}
      <div className="card">
        <h3 className="card-title">Model Limitations and Assumptions</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Assumptions
            </h4>
            <ul style={{ fontSize: '13px', color: '#6b7280', paddingLeft: '16px' }}>
              <li style={{ marginBottom: '4px' }}>Linear supply and demand functions</li>
              <li style={{ marginBottom: '4px' }}>Perfect competition in electricity markets</li>
              <li style={{ marginBottom: '4px' }}>No transmission constraints or losses</li>
              <li style={{ marginBottom: '4px' }}>Homogeneous households within each group</li>
              <li style={{ marginBottom: '4px' }}>Static analysis (no inter-temporal effects)</li>
              <li style={{ marginBottom: '4px' }}>No storage or demand shifting</li>
            </ul>
          </div>
          
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Limitations
            </h4>
            <ul style={{ fontSize: '13px', color: '#6b7280', paddingLeft: '16px' }}>
              <li style={{ marginBottom: '4px' }}>Simplified representation of real market complexity</li>
              <li style={{ marginBottom: '4px' }}>No consideration of renewable intermittency</li>
              <li style={{ marginBottom: '4px' }}>Fixed contract terms (no dynamic pricing)</li>
              <li style={{ marginBottom: '4px' }}>No network effects or regional differences</li>
              <li style={{ marginBottom: '4px' }}>Limited behavioral modeling</li>
              <li style={{ marginBottom: '4px' }}>No regulatory or policy constraints</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Validation Status */}
      {validationErrors.length > 0 && (
        <div className="card">
          <h3 style={{ color: '#dc2626', marginBottom: '16px' }}>Parameter Validation Issues</h3>
          <div style={{ 
            backgroundColor: '#fef2f2', 
            border: '1px solid #fecaca', 
            borderRadius: '6px', 
            padding: '16px' 
          }}>
            <ul style={{ color: '#dc2626', fontSize: '14px', paddingLeft: '20px' }}>
              {validationErrors.map((error, index) => (
                <li key={index} style={{ marginBottom: '8px' }}>{error}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Units and Conventions */}
      <div className="card">
        <h3 className="card-title">Units and Conventions</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Energy Units
            </h4>
            <ul style={{ fontSize: '13px', color: '#6b7280', paddingLeft: '16px' }}>
              <li>Demand: MWh per period</li>
              <li>Load: MWh per period</li>
              <li>Consumption: MWh per household</li>
            </ul>
          </div>
          
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Price Units
            </h4>
            <ul style={{ fontSize: '13px', color: '#6b7280', paddingLeft: '16px' }}>
              <li>Electricity prices: NOK/kWh</li>
              <li>Bills: NOK per household</li>
              <li>System costs: NOK total</li>
            </ul>
          </div>
          
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Time Units
            </h4>
            <ul style={{ fontSize: '13px', color: '#6b7280', paddingLeft: '16px' }}>
              <li>Periods: Hours</li>
              <li>Time horizon: Total hours simulated</li>
              <li>Analysis: Per-period and aggregate</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
