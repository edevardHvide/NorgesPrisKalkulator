import React from 'react';
import { MarketParameters } from '../types';

interface ParameterPanelProps {
  parameters: MarketParameters;
  onChange: (params: Partial<MarketParameters>) => void;
  validationErrors: string[];
}

export const ParameterPanel: React.FC<ParameterPanelProps> = ({
  parameters,
  onChange,
  validationErrors
}) => {
  const handleInputChange = (key: keyof MarketParameters, value: number) => {
    onChange({ [key]: value });
  };

  const handleCheckboxChange = (key: keyof MarketParameters, checked: boolean, trueValue: number, falseValue: number) => {
    onChange({ [key]: checked ? trueValue : falseValue });
  };

  return (
    <div>
      <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#1e293b' }}>
        Parameters
      </h2>

      {validationErrors.length > 0 && (
        <div style={{ 
          background: '#fef2f2', 
          border: '1px solid #fecaca', 
          borderRadius: '6px', 
          padding: '12px', 
          marginBottom: '20px' 
        }}>
          <h4 style={{ color: '#dc2626', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
            Validation Errors:
          </h4>
          <ul style={{ color: '#dc2626', fontSize: '12px', paddingLeft: '16px' }}>
            {validationErrors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Market Structure */}
      <div className="card">
        <h3 className="card-title">Market Structure</h3>
        
        <div className="form-group">
          <label className="form-label">
            Adoption Share (s)
            <span style={{ color: '#6b7280', fontWeight: 'normal' }}> - {(parameters.adoptionShare * 100).toFixed(1)}%</span>
          </label>
          <input
            type="range"
            className="form-range"
            min="0"
            max="1"
            step="0.01"
            value={parameters.adoptionShare}
            onChange={(e) => handleInputChange('adoptionShare', parseFloat(e.target.value))}
          />
          <div className="range-labels">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Fixed Price (NOK/kWh)</label>
          <input
            type="number"
            className="form-input"
            value={parameters.fixedPrice}
            onChange={(e) => handleInputChange('fixedPrice', parseFloat(e.target.value) || 0)}
            step="0.1"
            min="0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Time Horizon (hours)</label>
          <input
            type="number"
            className="form-input"
            value={parameters.timeHorizon}
            onChange={(e) => handleInputChange('timeHorizon', parseInt(e.target.value) || 1)}
            min="1"
            max="168"
          />
        </div>
      </div>

      {/* Demand Parameters */}
      <div className="card">
        <h3 className="card-title">Demand Parameters</h3>
        
        <div className="form-group">
          <label className="form-label">Baseline Demand (MWh)</label>
          <input
            type="number"
            className="form-input"
            value={parameters.demandBaseline}
            onChange={(e) => handleInputChange('demandBaseline', parseFloat(e.target.value) || 0)}
            step="100"
            min="0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Price Elasticity
            <span style={{ color: '#6b7280', fontWeight: 'normal' }}> - {parameters.demandElasticity}</span>
          </label>
          <input
            type="range"
            className="form-range"
            min="0"
            max="500"
            step="10"
            value={parameters.demandElasticity}
            onChange={(e) => handleInputChange('demandElasticity', parseFloat(e.target.value))}
          />
          <div className="range-labels">
            <span>Inelastic</span>
            <span>Moderate</span>
            <span>Elastic</span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Fixed Group Baseline Share
            <span style={{ color: '#6b7280', fontWeight: 'normal' }}> - {parameters.fixedBaselineShare.toFixed(2)}</span>
          </label>
          <input
            type="range"
            className="form-range"
            min="0.5"
            max="1.5"
            step="0.05"
            value={parameters.fixedBaselineShare}
            onChange={(e) => handleInputChange('fixedBaselineShare', parseFloat(e.target.value))}
          />
          <div className="range-labels">
            <span>0.5</span>
            <span>1.0</span>
            <span>1.5</span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Fixed Price Responsiveness
            <span style={{ color: '#6b7280', fontWeight: 'normal' }}> - {(parameters.fixedPriceResponsiveness * 100).toFixed(1)}%</span>
          </label>
          <input
            type="range"
            className="form-range"
            min="0"
            max="0.5"
            step="0.01"
            value={parameters.fixedPriceResponsiveness}
            onChange={(e) => handleInputChange('fixedPriceResponsiveness', parseFloat(e.target.value))}
          />
          <div className="range-labels">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
          </div>
        </div>
      </div>

      {/* Rebound Effect */}
      <div className="card">
        <h3 className="card-title">Rebound Effect</h3>
        
        <div className="form-group">
          <label className="form-label">Rebound Threshold (NOK/kWh)</label>
          <input
            type="number"
            className="form-input"
            value={parameters.reboundThreshold || 2.0}
            onChange={(e) => handleInputChange('reboundThreshold', parseFloat(e.target.value) || 0)}
            step="0.1"
            min="0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Rebound Factor
            <span style={{ color: '#6b7280', fontWeight: 'normal' }}> - {((parameters.reboundFactor || 0) * 100).toFixed(1)}%</span>
          </label>
          <input
            type="range"
            className="form-range"
            min="0"
            max="0.5"
            step="0.01"
            value={parameters.reboundFactor || 0}
            onChange={(e) => handleInputChange('reboundFactor', parseFloat(e.target.value))}
          />
          <div className="range-labels">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
          </div>
        </div>
      </div>

      {/* Supply Parameters */}
      <div className="card">
        <h3 className="card-title">Supply Parameters</h3>
        
        <div className="form-group">
          <label className="form-label">Supply Intercept (α, NOK/kWh)</label>
          <input
            type="number"
            className="form-input"
            value={parameters.supplyIntercept}
            onChange={(e) => handleInputChange('supplyIntercept', parseFloat(e.target.value) || 0)}
            step="0.1"
            min="0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Supply Slope (β)
            <span style={{ color: '#6b7280', fontWeight: 'normal' }}> - {parameters.supplySlope.toFixed(4)}</span>
          </label>
          <input
            type="range"
            className="form-range"
            min="0.0001"
            max="0.01"
            step="0.0001"
            value={parameters.supplySlope}
            onChange={(e) => handleInputChange('supplySlope', parseFloat(e.target.value))}
          />
          <div className="range-labels">
            <span>Flat</span>
            <span>Moderate</span>
            <span>Steep</span>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="card">
        <h3 className="card-title">Presets</h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onChange({
              demandElasticity: 50,
              supplySlope: 0.002,
              reboundFactor: 0.1
            })}
          >
            Conservative Elasticity
          </button>
          
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onChange({
              supplySlope: 0.005,
              supplyIntercept: 0.8,
              demandElasticity: 200
            })}
          >
            Tight Supply
          </button>
          
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onChange({
              supplyIntercept: 0.2,
              supplySlope: 0.0005,
              demandBaseline: 1200
            })}
          >
            High Hydro
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onChange(DEFAULT_PARAMETERS)}
          >
            Reset to Default
          </button>
        </div>
      </div>
    </div>
  );
};

const DEFAULT_PARAMETERS: MarketParameters = {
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
