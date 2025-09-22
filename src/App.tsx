import React, { useState, useCallback, useMemo } from 'react';
import { MarketParameters, SimulationResult, Scenario } from './types';
import { MarketModel } from './models/MarketModel';
import { GameTheoryModel } from './models/GameTheoryModel';
import { ParameterPanel } from './components/ParameterPanel';
import { OverviewTab } from './components/OverviewTab';
import { ChartsTab } from './components/ChartsTab';
import { GameTheoryTab } from './components/GameTheoryTab';
import { AssumptionsTab } from './components/AssumptionsTab';
import { ScenarioPanel } from './components/ScenarioPanel';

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

type TabType = 'overview' | 'charts' | 'game-theory' | 'assumptions';

function App() {
  const [parameters, setParameters] = useState<MarketParameters>(DEFAULT_PARAMETERS);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  const marketModel = useMemo(() => new MarketModel(), []);
  const gameTheoryModel = useMemo(() => new GameTheoryModel(), []);

  // Simulate current parameters
  const currentResult = useMemo(() => {
    try {
      return marketModel.simulate(parameters);
    } catch (error) {
      console.error('Simulation error:', error);
      return null;
    }
  }, [marketModel, parameters]);

  // Adoption sweep for charts
  const adoptionSweep = useMemo(() => {
    try {
      return marketModel.sweepAdoptionShare(parameters, 21);
    } catch (error) {
      console.error('Adoption sweep error:', error);
      return [];
    }
  }, [marketModel, parameters]);

  // Game theory analysis
  const gameTheoryResult = useMemo(() => {
    try {
      return gameTheoryModel.analyzeGameTheory(parameters);
    } catch (error) {
      console.error('Game theory analysis error:', error);
      return null;
    }
  }, [gameTheoryModel, parameters]);

  const handleParameterChange = useCallback((newParams: Partial<MarketParameters>) => {
    setParameters(prev => ({ ...prev, ...newParams }));
  }, []);

  const handleSaveScenario = useCallback((name: string, description?: string) => {
    const scenario: Scenario = {
      id: Date.now().toString(),
      name,
      description,
      parameters: { ...parameters },
      result: currentResult || undefined,
      created: Date.now()
    };
    setScenarios(prev => [...prev, scenario]);
  }, [parameters, currentResult]);

  const handleLoadScenario = useCallback((scenario: Scenario) => {
    setParameters(scenario.parameters);
    setActiveScenarioId(scenario.id);
  }, []);

  const handleDeleteScenario = useCallback((scenarioId: string) => {
    setScenarios(prev => prev.filter(s => s.id !== scenarioId));
    if (activeScenarioId === scenarioId) {
      setActiveScenarioId(null);
    }
  }, [activeScenarioId]);

  const validationErrors = useMemo(() => {
    return marketModel.validateParameters(parameters);
  }, [marketModel, parameters]);

  return (
    <div className="app-container">
      {/* Left Panel - Parameters */}
      <div className="left-panel">
        <ParameterPanel
          parameters={parameters}
          onChange={handleParameterChange}
          validationErrors={validationErrors}
        />
      </div>

      {/* Main Area */}
      <div className="main-area">
        {/* Header */}
        <div className="app-header">
          <div>
            <h1 className="app-title">NorgesPrisKalkulator</h1>
            <p className="app-subtitle">
              Analyze how fixed-price adoption affects electricity markets
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {validationErrors.length > 0 && (
              <span style={{ color: '#dc2626', fontSize: '12px' }}>
                {validationErrors.length} validation error(s)
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-container">
          <div className="tab-list">
            <button
              className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`tab-button ${activeTab === 'charts' ? 'active' : ''}`}
              onClick={() => setActiveTab('charts')}
            >
              Charts
            </button>
            <button
              className={`tab-button ${activeTab === 'game-theory' ? 'active' : ''}`}
              onClick={() => setActiveTab('game-theory')}
            >
              Game Theory
            </button>
            <button
              className={`tab-button ${activeTab === 'assumptions' ? 'active' : ''}`}
              onClick={() => setActiveTab('assumptions')}
            >
              Assumptions
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'overview' && (
            <OverviewTab
              result={currentResult}
              parameters={parameters}
              validationErrors={validationErrors}
            />
          )}
          {activeTab === 'charts' && (
            <ChartsTab
              result={currentResult}
              adoptionSweep={adoptionSweep}
              parameters={parameters}
            />
          )}
          {activeTab === 'game-theory' && (
            <GameTheoryTab
              result={gameTheoryResult}
              parameters={parameters}
            />
          )}
          {activeTab === 'assumptions' && (
            <AssumptionsTab
              parameters={parameters}
              validationErrors={validationErrors}
            />
          )}
        </div>
      </div>

      {/* Right Panel - Scenarios */}
      <div className="right-panel">
        <ScenarioPanel
          scenarios={scenarios}
          activeScenarioId={activeScenarioId}
          onSave={handleSaveScenario}
          onLoad={handleLoadScenario}
          onDelete={handleDeleteScenario}
          currentParameters={parameters}
        />
      </div>
    </div>
  );
}

export default App;
