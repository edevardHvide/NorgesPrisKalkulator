import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { GameTheoryResult, MarketParameters } from '../types';

interface GameTheoryTabProps {
  result: GameTheoryResult | null;
  parameters: MarketParameters;
}

export const GameTheoryTab: React.FC<GameTheoryTabProps> = ({
  result,
  parameters
}) => {
  if (!result) {
    return (
      <div className="card">
        <h3>Loading Game Theory Analysis...</h3>
        <p>Computing payoff matrices and best response curves...</p>
      </div>
    );
  }

  const formatCurrency = (value: number) => `${value.toFixed(2)} NOK`;

  // Prepare best response curve data
  const bestResponseData = result.bestResponseCurve.map(point => ({
    adoptionShare: point.adoptionShare * 100,
    bestResponse: point.bestResponse * 100,
    equilibrium: point.adoptionShare * 100 // 45-degree line for equilibrium
  }));

  return (
    <div>
      {/* Payoff Matrix */}
      <div className="card">
        <h3 className="card-title">2×2 Payoff Matrix</h3>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '20px' }}>
          Strategic interaction between two representative households choosing between fixed-price and spot contracts.
        </p>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            fontSize: '14px',
            backgroundColor: 'white'
          }}>
            <thead>
              <tr>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '12px', 
                  backgroundColor: '#f8fafc',
                  textAlign: 'center'
                }} rowSpan={2} colSpan={2}>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Player 1 \ Player 2</div>
                </th>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '12px', 
                  backgroundColor: '#dbeafe',
                  textAlign: 'center',
                  color: '#1e40af',
                  fontWeight: '600'
                }} colSpan={2}>
                  Player 2: Spot
                </th>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '12px', 
                  backgroundColor: '#dcfce7',
                  textAlign: 'center',
                  color: '#166534',
                  fontWeight: '600'
                }} colSpan={2}>
                  Player 2: Fixed
                </th>
              </tr>
              <tr>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '8px', 
                  backgroundColor: '#dbeafe',
                  fontSize: '12px',
                  color: '#1e40af'
                }}>P1 Payoff</th>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '8px', 
                  backgroundColor: '#dbeafe',
                  fontSize: '12px',
                  color: '#1e40af'
                }}>P2 Payoff</th>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '8px', 
                  backgroundColor: '#dcfce7',
                  fontSize: '12px',
                  color: '#166534'
                }}>P1 Payoff</th>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '8px', 
                  backgroundColor: '#dcfce7',
                  fontSize: '12px',
                  color: '#166534'
                }}>P2 Payoff</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '12px', 
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  fontWeight: '600'
                }} rowSpan={1}>
                  Player 1: Spot
                </th>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.spotSpot.spot)}
                </td>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.spotSpot.spot)}
                </td>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.spotFixed.spot)}
                </td>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.spotFixed.fixed)}
                </td>
              </tr>
              <tr>
                <th style={{ 
                  border: '1px solid #e2e8f0', 
                  padding: '12px', 
                  backgroundColor: '#dcfce7',
                  color: '#166534',
                  fontWeight: '600'
                }} rowSpan={1}>
                  Player 1: Fixed
                </th>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.fixedSpot.fixed)}
                </td>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.fixedSpot.spot)}
                </td>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.fixedFixed.fixed)}
                </td>
                <td style={{ border: '1px solid #e2e8f0', padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>
                  {formatCurrency(-result.payoffMatrix.fixedFixed.fixed)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '12px' }}>
          <strong>Note:</strong> Payoffs shown as negative costs (higher values are better). 
          Matrix shows what each player pays in each scenario combination.
        </div>
      </div>

      {/* Nash Equilibrium Analysis */}
      {result.nashEquilibrium && (
        <div className="card">
          <h3 className="card-title">Nash Equilibrium</h3>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'auto 1fr', 
            gap: '16px', 
            alignItems: 'center' 
          }}>
            <div style={{ 
              padding: '20px', 
              backgroundColor: '#f0fdf4', 
              borderRadius: '8px',
              border: '1px solid #bbf7d0',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#166534' }}>
                {(result.nashEquilibrium.adoptionShare * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '12px', color: '#166534', marginTop: '4px' }}>
                Equilibrium Adoption
              </div>
            </div>
            
            <div>
              <p style={{ fontSize: '14px', marginBottom: '8px' }}>
                <strong>Interpretation:</strong> In the Nash equilibrium, approximately{' '}
                <strong>{(result.nashEquilibrium.adoptionShare * 100).toFixed(1)}%</strong> of households 
                choose fixed-price contracts.
              </p>
              <p style={{ fontSize: '14px', color: '#6b7280' }}>
                At this point, no individual household has an incentive to unilaterally change 
                their contract choice, given the choices of all other households.
              </p>
              {result.nashEquilibrium.stable && (
                <div style={{ 
                  fontSize: '12px', 
                  color: '#059669', 
                  marginTop: '8px',
                  padding: '6px 10px',
                  backgroundColor: '#ecfdf5',
                  borderRadius: '4px',
                  display: 'inline-block'
                }}>
                  ✓ Stable Equilibrium
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Best Response Curve */}
      <div className="chart-container">
        <h3 className="chart-title">Best Response Analysis</h3>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={bestResponseData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="adoptionShare" 
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Current Adoption Share (%)', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              label={{ value: 'Best Response (%)', angle: -90, position: 'insideLeft' }}
              domain={[0, 100]}
            />
            <Tooltip 
              formatter={(value: number, name: string) => [
                `${value.toFixed(1)}%`,
                name === 'bestResponse' ? 'Best Response' : '45° Line'
              ]}
              labelFormatter={(label: number) => `Current Adoption: ${label}%`}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px' }}
            />
            <Line 
              type="monotone" 
              dataKey="bestResponse" 
              stroke="#3b82f6" 
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
              name="Best Response"
            />
            <Line 
              type="monotone" 
              dataKey="equilibrium" 
              stroke="#6b7280" 
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
              name="45° Line (Equilibrium)"
            />
          </LineChart>
        </ResponsiveContainer>
        <div style={{ fontSize: '12px', color: '#6b7280', textAlign: 'center', marginTop: '8px' }}>
          Intersection of best response curve with 45° line indicates Nash equilibrium
        </div>
      </div>

      {/* Strategic Analysis */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card">
          <h3 className="card-title">Strategic Insights</h3>
          
          <div style={{ fontSize: '14px', lineHeight: '1.5' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Dominant Strategies
            </h4>
            
            {/* Simple dominance analysis */}
            <div style={{ marginBottom: '16px' }}>
              {(() => {
                const spotSpotPayoff = -result.payoffMatrix.spotSpot.spot;
                const spotFixedPayoff = -result.payoffMatrix.spotFixed.spot;
                const fixedSpotPayoff = -result.payoffMatrix.fixedSpot.fixed;
                const fixedFixedPayoff = -result.payoffMatrix.fixedFixed.fixed;
                
                const spotDominatesFixed = (spotSpotPayoff > fixedSpotPayoff) && (spotFixedPayoff > fixedFixedPayoff);
                const fixedDominatesSpot = (fixedSpotPayoff > spotSpotPayoff) && (fixedFixedPayoff > spotFixedPayoff);
                
                if (spotDominatesFixed) {
                  return (
                    <div style={{ color: '#1e40af', backgroundColor: '#dbeafe', padding: '8px', borderRadius: '4px' }}>
                      <strong>Spot pricing</strong> is a dominant strategy - always better regardless of what others choose.
                    </div>
                  );
                } else if (fixedDominatesSpot) {
                  return (
                    <div style={{ color: '#166534', backgroundColor: '#dcfce7', padding: '8px', borderRadius: '4px' }}>
                      <strong>Fixed pricing</strong> is a dominant strategy - always better regardless of what others choose.
                    </div>
                  );
                } else {
                  return (
                    <div style={{ color: '#6b7280', backgroundColor: '#f8fafc', padding: '8px', borderRadius: '4px' }}>
                      <strong>No dominant strategy</strong> - optimal choice depends on what others do.
                    </div>
                  );
                }
              })()}
            </div>

            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Market Dynamics
            </h4>
            <ul style={{ fontSize: '12px', color: '#6b7280', paddingLeft: '16px' }}>
              <li style={{ marginBottom: '4px' }}>
                When more households choose fixed pricing, spot prices tend to increase
              </li>
              <li style={{ marginBottom: '4px' }}>
                Fixed-price households reduce price responsiveness, making demand less elastic
              </li>
              <li style={{ marginBottom: '4px' }}>
                This creates externalities - individual choices affect others' costs
              </li>
            </ul>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Policy Implications</h3>
          
          <div style={{ fontSize: '14px', lineHeight: '1.5' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Market Efficiency
            </h4>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '12px' }}>
              The Nash equilibrium may not be socially optimal due to externalities in contract choice.
            </p>

            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>
              Regulatory Considerations
            </h4>
            <ul style={{ fontSize: '12px', color: '#6b7280', paddingLeft: '16px' }}>
              <li style={{ marginBottom: '4px' }}>
                Fixed-price adoption affects system-wide price volatility
              </li>
              <li style={{ marginBottom: '4px' }}>
                May require demand response programs to maintain flexibility
              </li>
              <li style={{ marginBottom: '4px' }}>
                Consider capacity mechanisms or grid tariff reforms
              </li>
            </ul>

            <div style={{ 
              marginTop: '16px', 
              padding: '10px', 
              backgroundColor: '#fef3c7', 
              borderRadius: '6px',
              border: '1px solid #fcd34d'
            }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#92400e', marginBottom: '4px' }}>
                Current Scenario
              </div>
              <div style={{ fontSize: '11px', color: '#92400e' }}>
                {parameters.adoptionShare > (result.nashEquilibrium?.adoptionShare || 0.5) 
                  ? 'Above equilibrium - expect movement toward spot pricing'
                  : 'Below equilibrium - expect movement toward fixed pricing'
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mathematical Notes */}
      <div className="card">
        <h3 className="card-title">Mathematical Framework</h3>
        
        <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
          <p style={{ marginBottom: '12px' }}>
            The game theory analysis models strategic interaction between households choosing 
            between fixed-price and spot-price electricity contracts.
          </p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                Payoff Structure
              </h4>
              <ul style={{ fontSize: '12px', color: '#6b7280', paddingLeft: '16px' }}>
                <li>Payoffs = -(household electricity bill)</li>
                <li>Higher payoffs represent lower costs</li>
                <li>Bills depend on consumption and pricing</li>
                <li>Market equilibrium determines spot prices</li>
              </ul>
            </div>
            
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                Equilibrium Concept
              </h4>
              <ul style={{ fontSize: '12px', color: '#6b7280', paddingLeft: '16px' }}>
                <li>Nash equilibrium: no unilateral deviation incentive</li>
                <li>Mixed strategy: population-level adoption share</li>
                <li>Stability depends on strategic complementarity</li>
                <li>May require iterative convergence</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
