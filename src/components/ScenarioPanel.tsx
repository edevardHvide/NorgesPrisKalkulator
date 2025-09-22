import React, { useState } from 'react';
import { Scenario, MarketParameters } from '../types';

interface ScenarioPanelProps {
  scenarios: Scenario[];
  activeScenarioId: string | null;
  onSave: (name: string, description?: string) => void;
  onLoad: (scenario: Scenario) => void;
  onDelete: (scenarioId: string) => void;
  currentParameters: MarketParameters;
}

export const ScenarioPanel: React.FC<ScenarioPanelProps> = ({
  scenarios,
  activeScenarioId,
  onSave,
  onLoad,
  onDelete,
  currentParameters
}) => {
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [scenarioName, setScenarioName] = useState('');
  const [scenarioDescription, setScenarioDescription] = useState('');
  const [showExportOptions, setShowExportOptions] = useState(false);

  const handleSave = () => {
    if (scenarioName.trim()) {
      onSave(scenarioName.trim(), scenarioDescription.trim() || undefined);
      setScenarioName('');
      setScenarioDescription('');
      setShowSaveForm(false);
    }
  };

  const handleExportScenarios = () => {
    const exportData = {
      scenarios,
      metadata: {
        exported: Date.now(),
        version: '1.0.0',
        description: 'NorgesPrisKalkulator scenario export'
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `norges-pris-scenarios-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCurrentScenario = () => {
    const currentScenario = {
      name: 'Current Parameters',
      parameters: currentParameters,
      exported: Date.now()
    };
    
    const blob = new Blob([JSON.stringify(currentScenario, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `current-scenario-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('nb-NO', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScenarioSummary = (params: MarketParameters) => {
    return `s=${(params.adoptionShare * 100).toFixed(0)}%, Pf=${params.fixedPrice.toFixed(2)}`;
  };

  return (
    <div>
      <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#1e293b' }}>
        Scenarios
      </h2>

      {/* Save Current Scenario */}
      <div style={{ marginBottom: '20px' }}>
        {!showSaveForm ? (
          <button
            className="btn btn-primary"
            onClick={() => setShowSaveForm(true)}
            style={{ width: '100%' }}
          >
            Save Current Scenario
          </button>
        ) : (
          <div style={{ 
            padding: '16px', 
            backgroundColor: '#f8fafc', 
            borderRadius: '6px', 
            border: '1px solid #e2e8f0' 
          }}>
            <div className="form-group">
              <label className="form-label">Scenario Name</label>
              <input
                type="text"
                className="form-input"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="e.g., High Adoption Scenario"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Description (optional)</label>
              <textarea
                className="form-input"
                value={scenarioDescription}
                onChange={(e) => setScenarioDescription(e.target.value)}
                placeholder="Brief description of this scenario..."
                rows={2}
                style={{ resize: 'vertical' }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSave}
                disabled={!scenarioName.trim()}
              >
                Save
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setShowSaveForm(false);
                  setScenarioName('');
                  setScenarioDescription('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Scenario List */}
      <div className="scenario-list">
        <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#6b7280', textTransform: 'uppercase' }}>
          Saved Scenarios ({scenarios.length})
        </h3>
        
        {scenarios.length === 0 ? (
          <div style={{ 
            padding: '20px', 
            textAlign: 'center', 
            color: '#6b7280', 
            fontSize: '14px',
            backgroundColor: '#f8fafc',
            borderRadius: '6px',
            border: '1px solid #e2e8f0'
          }}>
            No saved scenarios yet.
            <br />
            Save your current parameters to compare different configurations.
          </div>
        ) : (
          scenarios.map((scenario) => (
            <div
              key={scenario.id}
              className={`scenario-item ${activeScenarioId === scenario.id ? 'active' : ''}`}
              onClick={() => onLoad(scenario)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div className="scenario-name">{scenario.name}</div>
                  {scenario.description && (
                    <div className="scenario-description">{scenario.description}</div>
                  )}
                  <div style={{ 
                    fontSize: '11px', 
                    color: '#6b7280', 
                    marginTop: '4px',
                    fontFamily: 'monospace'
                  }}>
                    {getScenarioSummary(scenario.parameters)}
                  </div>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '2px' }}>
                    {formatDate(scenario.created)}
                  </div>
                </div>
                
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(scenario.id);
                  }}
                  style={{ 
                    padding: '4px 8px', 
                    fontSize: '11px',
                    color: '#dc2626',
                    backgroundColor: 'transparent',
                    border: '1px solid #dc2626'
                  }}
                >
                  ×
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Export Options */}
      <div style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#6b7280', textTransform: 'uppercase' }}>
          Export & Share
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleExportCurrentScenario}
          >
            Export Current Parameters
          </button>
          
          {scenarios.length > 0 && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleExportScenarios}
            >
              Export All Scenarios ({scenarios.length})
            </button>
          )}
          
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowExportOptions(!showExportOptions)}
          >
            Share Scenario URL
          </button>
        </div>
        
        {showExportOptions && (
          <div style={{ 
            marginTop: '12px',
            padding: '12px',
            backgroundColor: '#f8fafc',
            borderRadius: '6px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>
              Copy this URL to share current parameters:
            </div>
            <div style={{ 
              fontSize: '11px', 
              fontFamily: 'monospace',
              backgroundColor: 'white',
              padding: '8px',
              borderRadius: '4px',
              border: '1px solid #d1d5db',
              wordBreak: 'break-all'
            }}>
              {window.location.origin}?params={encodeURIComponent(JSON.stringify(currentParameters))}
            </div>
            <div style={{ fontSize: '10px', color: '#6b7280', marginTop: '4px' }}>
              Note: URL sharing is a placeholder feature for the MVP
            </div>
          </div>
        )}
      </div>

      {/* Comparison Tools */}
      {scenarios.length > 1 && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#6b7280', textTransform: 'uppercase' }}>
            Comparison Tools
          </h3>
          
          <div style={{ 
            padding: '12px',
            backgroundColor: '#fef3c7',
            borderRadius: '6px',
            border: '1px solid #fcd34d'
          }}>
            <div style={{ fontSize: '12px', color: '#92400e', marginBottom: '4px', fontWeight: '600' }}>
              Coming Soon
            </div>
            <div style={{ fontSize: '11px', color: '#92400e' }}>
              Side-by-side scenario comparison, batch analysis, and scenario optimization tools.
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {scenarios.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#6b7280', textTransform: 'uppercase' }}>
            Quick Stats
          </h3>
          
          <div style={{ fontSize: '12px', color: '#6b7280' }}>
            <div style={{ marginBottom: '4px' }}>
              Adoption range: {(Math.min(...scenarios.map(s => s.parameters.adoptionShare)) * 100).toFixed(0)}% - {(Math.max(...scenarios.map(s => s.parameters.adoptionShare)) * 100).toFixed(0)}%
            </div>
            <div style={{ marginBottom: '4px' }}>
              Fixed price range: {Math.min(...scenarios.map(s => s.parameters.fixedPrice)).toFixed(2)} - {Math.max(...scenarios.map(s => s.parameters.fixedPrice)).toFixed(2)} NOK/kWh
            </div>
            <div>
              Most recent: {formatDate(Math.max(...scenarios.map(s => s.created)))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
