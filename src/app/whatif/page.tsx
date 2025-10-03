// app/ScenarioSimulation/page.tsx
'use client';

import { useState, useEffect } from 'react';

interface Wagon {
  id: string;
  number: string;
  type: string;
  capacity: number;
  currentLoad: number;
  loadingPoint: string;
  material: string;
  materialLoad: number;
  customer: string;
  status: 'loading' | 'loaded' | 'empty' | 'maintenance';
  assignedOrder: string;
  destination: string;
  priority: 'high' | 'medium' | 'low';
  estimatedLoadingTime: string;
}

interface Rake {
  id: string;
  name: string;
  wagons: Wagon[];
  status: 'forming' | 'ready' | 'dispatched';
  destination: string;
  totalLoad: number;
  customerSummary: { [key: string]: number };
  materialSummary: { [key: string]: number };
  formationTime: string;
  estimatedDeparture: string;
  estimatedArrival: string;
}

interface Scenario {
  id: string;
  name: string;
  description: string;
  type: 'delay' | 'breakdown' | 'blockage' | 'custom';
  severity: 'low' | 'medium' | 'high';
  affectedElements: string[];
  duration: number; // in hours
  impact: {
    efficiency: number;
    cost: number;
    delay: number;
  };
  originalRakes: Rake[];
  simulatedRakes: Rake[];
  timestamp: string;
}

interface SimulationResult {
  scenario: Scenario;
  metrics: {
    totalDelay: number;
    additionalCost: number;
    efficiencyLoss: number;
    affectedRakes: number;
    resolvedRakes: number;
  };
  recommendations: string[];
}

export default function ScenarioSimulationPage() {
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [showScenarioCreator, setShowScenarioCreator] = useState(false);
  const [comparisonView, setComparisonView] = useState(false);

  // Sample initial data
  const initialWagons: Wagon[] = [
    {
      id: 'w1-1',
      number: 'BCN-1234',
      type: 'BOXN',
      capacity: 60,
      currentLoad: 65.5,
      loadingPoint: 'Main Conveyor Line',
      material: 'Iron Ore',
      materialLoad: 65.5,
      customer: 'Steel Corp India',
      status: 'loaded',
      assignedOrder: 'ORD-2024001',
      destination: 'Mumbai Port',
      priority: 'high',
      estimatedLoadingTime: '08:00-10:00'
    },
    {
      id: 'w1-2',
      number: 'BCN-1235',
      type: 'BOST',
      capacity: 65,
      currentLoad: 58.2,
      loadingPoint: 'Tippler Platform 2B',
      material: 'Coal',
      materialLoad: 58.2,
      customer: 'PowerGen Ltd',
      status: 'loaded',
      assignedOrder: 'ORD-2024002',
      destination: 'Mumbai Port',
      priority: 'high',
      estimatedLoadingTime: '08:00-10:00'
    },
    {
      id: 'w1-3',
      number: 'BCN-1236',
      type: 'BOXN',
      capacity: 60,
      currentLoad: 62.8,
      loadingPoint: 'Main Conveyor Line',
      material: 'Limestone',
      materialLoad: 62.8,
      customer: 'CementCo',
      status: 'loading',
      assignedOrder: 'ORD-2024003',
      destination: 'Mumbai Port',
      priority: 'medium',
      estimatedLoadingTime: '10:00-12:00'
    },
    {
      id: 'w1-4',
      number: 'BCN-1237',
      type: 'BOBR',
      capacity: 52,
      currentLoad: 0,
      loadingPoint: 'Gantry Crane West',
      material: 'Structural Beams',
      materialLoad: 0,
      customer: 'Bridge Constructions',
      status: 'loading',
      assignedOrder: 'ORD-2024004',
      destination: 'Delhi Goods Yard',
      priority: 'medium',
      estimatedLoadingTime: '12:00-14:00'
    },
    {
      id: 'w1-5',
      number: 'BCN-1238',
      type: 'BCN',
      capacity: 55,
      currentLoad: 45.2,
      loadingPoint: 'Rapid Loader 4C',
      material: 'HR Steel Coils',
      materialLoad: 45.2,
      customer: 'Auto Manufacturers',
      status: 'loaded',
      assignedOrder: 'ORD-2024005',
      destination: 'Delhi Goods Yard',
      priority: 'high',
      estimatedLoadingTime: '08:00-09:00'
    }
  ];

  const initialRakes: Rake[] = [
    {
      id: 'rake-1',
      name: 'Rake 1 - Mumbai Port',
      wagons: initialWagons.filter(w => w.destination === 'Mumbai Port'),
      status: 'forming',
      destination: 'Mumbai Port',
      totalLoad: 186.5,
      customerSummary: { 'Steel Corp India': 1, 'PowerGen Ltd': 1, 'CementCo': 1 },
      materialSummary: { 'Iron Ore': 65.5, 'Coal': 58.2, 'Limestone': 62.8 },
      formationTime: new Date().toISOString(),
      estimatedDeparture: '14:00',
      estimatedArrival: '08:00'
    },
    {
      id: 'rake-2',
      name: 'Rake 2 - Delhi Goods Yard',
      wagons: initialWagons.filter(w => w.destination === 'Delhi Goods Yard'),
      status: 'forming',
      destination: 'Delhi Goods Yard',
      totalLoad: 45.2,
      customerSummary: { 'Bridge Constructions': 1, 'Auto Manufacturers': 1 },
      materialSummary: { 'Structural Beams': 0, 'HR Steel Coils': 45.2 },
      formationTime: new Date().toISOString(),
      estimatedDeparture: '16:00',
      estimatedArrival: '16:00'
    }
  ];

  // Initialize with sample scenarios
  useEffect(() => {
    const sampleScenarios: Scenario[] = [
      {
        id: 'scenario-1',
        name: 'Main Conveyor Breakdown',
        description: 'Simulate complete breakdown of main conveyor line for 8 hours',
        type: 'breakdown',
        severity: 'high',
        affectedElements: ['Main Conveyor Line'],
        duration: 8,
        impact: { efficiency: -65, cost: 125000, delay: 12 },
        originalRakes: initialRakes,
        simulatedRakes: [],
        timestamp: new Date().toISOString()
      },
      {
        id: 'scenario-2',
        name: 'Heavy Rain Delays',
        description: 'Simulate 6-hour loading delays due to heavy rainfall',
        type: 'delay',
        severity: 'medium',
        affectedElements: ['All Loading Points'],
        duration: 6,
        impact: { efficiency: -40, cost: 75000, delay: 8 },
        originalRakes: initialRakes,
        simulatedRakes: [],
        timestamp: new Date().toISOString()
      },
      {
        id: 'scenario-3',
        name: 'Wagon Maintenance',
        description: '5 BOST wagons require urgent maintenance',
        type: 'breakdown',
        severity: 'medium',
        affectedElements: ['BOST Wagons'],
        duration: 24,
        impact: { efficiency: -25, cost: 45000, delay: 6 },
        originalRakes: initialRakes,
        simulatedRakes: [],
        timestamp: new Date().toISOString()
      }
    ];
    setScenarios(sampleScenarios);
  }, []);

  const runSimulation = async (scenario: Scenario) => {
    setIsSimulating(true);
    setSimulationProgress(0);
    setActiveScenario(scenario);
    setSimulationResult(null);

    // Simulate AI processing
    for (let i = 0; i <= 100; i += 10) {
      setSimulationProgress(i);
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    // Generate simulated results
    const simulatedRakes = simulateScenario(scenario, scenario.originalRakes);
    const result = calculateSimulationResults(scenario, simulatedRakes);

    setSimulationResult(result);
    
    // Update scenario with simulated rakes
    const updatedScenarios = scenarios.map(s => 
      s.id === scenario.id ? { ...s, simulatedRakes } : s
    );
    setScenarios(updatedScenarios);
    
    setIsSimulating(false);
  };

  const simulateScenario = (scenario: Scenario, originalRakes: Rake[]): Rake[] => {
    // Deep clone the original rakes
    const simulatedRakes = JSON.parse(JSON.stringify(originalRakes)) as Rake[];
    
    switch (scenario.type) {
      case 'breakdown':
        if (scenario.affectedElements.includes('Main Conveyor Line')) {
          // Remove wagons from main conveyor line and adjust schedules
          simulatedRakes.forEach(rake => {
            rake.wagons = rake.wagons.filter(wagon => 
              !scenario.affectedElements.includes(wagon.loadingPoint)
            );
            // Delay departure
            const [hours, minutes] = rake.estimatedDeparture.split(':').map(Number);
            const newHours = (hours + scenario.duration) % 24;
            rake.estimatedDeparture = `${newHours}:${minutes.toString().padStart(2, '0')}`;
            rake.status = 'forming';
          });
        }
        break;

      case 'delay':
        // Add delays to all loading operations
        simulatedRakes.forEach(rake => {
          rake.wagons.forEach(wagon => {
            if (wagon.status === 'loading') {
              // Simulate loading delay
              const [start, end] = wagon.estimatedLoadingTime.split('-');
              const newStart = (parseInt(start) + scenario.duration) % 24;
              const newEnd = (parseInt(end) + scenario.duration) % 24;
              wagon.estimatedLoadingTime = `${newStart}-${newEnd}`;
            }
          });
          // Delay rake departure
          const [hours, minutes] = rake.estimatedDeparture.split(':').map(Number);
          const newHours = (hours + scenario.duration) % 24;
          rake.estimatedDeparture = `${newHours}:${minutes.toString().padStart(2, '0')}`;
        });
        break;

      case 'blockage':
        // Simulate loading point blockage
        simulatedRakes.forEach(rake => {
          rake.wagons = rake.wagons.filter(wagon => 
            !scenario.affectedElements.includes(wagon.loadingPoint)
          );
          rake.status = 'forming';
        });
        break;
    }

    // Recalculate summaries
    simulatedRakes.forEach(rake => {
      rake.totalLoad = rake.wagons.reduce((sum, wagon) => sum + wagon.materialLoad, 0);
      rake.customerSummary = rake.wagons.reduce((acc, wagon) => {
        acc[wagon.customer] = (acc[wagon.customer] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });
      rake.materialSummary = rake.wagons.reduce((acc, wagon) => {
        acc[wagon.material] = (acc[wagon.material] || 0) + wagon.materialLoad;
        return acc;
      }, {} as { [key: string]: number });
    });

    return simulatedRakes;
  };

  const calculateSimulationResults = (scenario: Scenario, simulatedRakes: Rake[]): SimulationResult => {
    const originalRakes = scenario.originalRakes;
    
    // Calculate delays
    const totalDelay = simulatedRakes.reduce((delay, rake, index) => {
      const originalDeparture = parseInt(originalRakes[index].estimatedDeparture.split(':')[0]);
      const simulatedDeparture = parseInt(rake.estimatedDeparture.split(':')[0]);
      return delay + Math.max(0, simulatedDeparture - originalDeparture);
    }, 0);

    // Calculate affected rakes
    const affectedRakes = simulatedRakes.filter((rake, index) => 
      rake.wagons.length !== originalRakes[index].wagons.length ||
      rake.estimatedDeparture !== originalRakes[index].estimatedDeparture
    ).length;

    const recommendations = [
      'Consider redistributing wagons to alternative loading points',
      'Prioritize high-priority customer orders',
      'Activate backup loading facilities',
      'Communicate delays to affected customers proactively'
    ];

    return {
      scenario,
      metrics: {
        totalDelay,
        additionalCost: scenario.impact.cost,
        efficiencyLoss: scenario.impact.efficiency,
        affectedRakes,
        resolvedRakes: simulatedRakes.filter(rake => rake.status === 'ready').length
      },
      recommendations
    };
  };

  const createNewScenario = (scenarioData: Partial<Scenario>) => {
    const newScenario: Scenario = {
      id: `scenario-${Date.now()}`,
      name: scenarioData.name || 'New Scenario',
      description: scenarioData.description || '',
      type: scenarioData.type || 'custom',
      severity: scenarioData.severity || 'medium',
      affectedElements: scenarioData.affectedElements || [],
      duration: scenarioData.duration || 4,
      impact: scenarioData.impact || { efficiency: -20, cost: 50000, delay: 4 },
      originalRakes: initialRakes,
      simulatedRakes: [],
      timestamp: new Date().toISOString()
    };

    setScenarios(prev => [newScenario, ...prev]);
    setShowScenarioCreator(false);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getScenarioTypeIcon = (type: string) => {
    switch (type) {
      case 'delay': return '⏰';
      case 'breakdown': return '⚡';
      case 'blockage': return '🚧';
      case 'custom': return '🎯';
      default: return '❓';
    }
  };

  return (
    <div className="scenario-simulation-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-main">
          <h1>🎯 What-If Scenario Simulation</h1>
          <p>Simulate disruptions and optimize rake formations dynamically</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <div className="stat-value">{scenarios.length}</div>
            <div className="stat-label">Scenarios</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {scenarios.filter(s => s.simulatedRakes.length > 0).length}
            </div>
            <div className="stat-label">Simulated</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{color: '#f59e0b'}}>
              {scenarios.filter(s => s.severity === 'high').length}
            </div>
            <div className="stat-label">High Risk</div>
          </div>
        </div>
      </div>

      {/* Simulation Overlay */}
      {isSimulating && (
        <div className="simulation-overlay">
          <div className="simulation-modal">
            <div className="ai-loader">
              <div className="ai-spinner"></div>
              <div className="ai-pulse"></div>
            </div>
            <h3>AI Simulation Running</h3>
            <p>Analyzing impact and optimizing formations...</p>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${simulationProgress}%` }}
              ></div>
            </div>
            <div className="simulation-details">
              <div className="simulation-stat">
                <span>Scenario:</span>
                <span>{activeScenario?.name}</span>
              </div>
              <div className="simulation-stat">
                <span>Elements Affected:</span>
                <span>{activeScenario?.affectedElements.length}</span>
              </div>
              <div className="simulation-stat">
                <span>Duration:</span>
                <span>{activeScenario?.duration}h</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="controls-bar">
  <div className="control-group">
    <button 
      className="btn btn-primary"
      onClick={() => setShowScenarioCreator(true)}
    >
      <span className="btn-icon">➕</span>
      Create New Scenario
    </button>
    <button 
      className="btn btn-outline"
      onClick={() => setComparisonView(!comparisonView)}
    >
      <span className="btn-icon">📊</span>
      {comparisonView ? 'Hide Comparison' : 'Show Comparison'}
    </button>
    <button 
      className="btn btn-primary"
      onClick={() => window.location.href = '/analysis'}
    >
      <span className="btn-icon">📈</span>
      Performance Analysis
    </button>
  </div>
  <div className="control-actions">
    <span className="control-hint">
      Simulate delays, breakdowns, and blockages to optimize operations
    </span>
  </div>
</div>

      <div className="layout-grid">
        {/* Left Sidebar - Scenarios List */}
        <div className="sidebar">
          <div className="sidebar-section">
            <h3>Saved Scenarios</h3>
            <div className="scenarios-list">
              {scenarios.map(scenario => (
                <div
                  key={scenario.id}
                  className={`scenario-item ${activeScenario?.id === scenario.id ? 'active' : ''}`}
                  onClick={() => setActiveScenario(scenario)}
                >
                  <div className="scenario-header">
                    <div className="scenario-type-icon">
                      {getScenarioTypeIcon(scenario.type)}
                    </div>
                    <div className="scenario-name">{scenario.name}</div>
                    <div 
                      className="severity-badge"
                      style={{ backgroundColor: getSeverityColor(scenario.severity) }}
                    >
                      {scenario.severity}
                    </div>
                  </div>
                  <div className="scenario-description">
                    {scenario.description}
                  </div>
                  <div className="scenario-meta">
                    <span>{scenario.duration}h</span>
                    <span>{scenario.affectedElements.length} elements</span>
                    <span>
                      {scenario.simulatedRakes.length > 0 ? 'Simulated' : 'Ready'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Scenario Templates */}
          <div className="sidebar-section">
            <h3>Quick Templates</h3>
            <div className="template-grid">
              <button 
                className="template-card"
                onClick={() => createNewScenario({
                  name: 'Loading Point Blockage',
                  type: 'blockage',
                  severity: 'medium',
                  affectedElements: ['Tippler Platform 2B'],
                  duration: 6,
                  impact: { efficiency: -35, cost: 60000, delay: 8 }
                })}
              >
                <div className="template-icon">🚧</div>
                <div className="template-name">Loading Point Blockage</div>
              </button>
              <button 
                className="template-card"
                onClick={() => createNewScenario({
                  name: 'Wagon Shortage',
                  type: 'breakdown',
                  severity: 'high',
                  affectedElements: ['BOXN Wagons'],
                  duration: 12,
                  impact: { efficiency: -50, cost: 90000, delay: 10 }
                })}
              >
                <div className="template-icon">🚚</div>
                <div className="template-name">Wagon Shortage</div>
              </button>
              <button 
                className="template-card"
                onClick={() => createNewScenario({
                  name: 'Weather Delays',
                  type: 'delay',
                  severity: 'medium',
                  affectedElements: ['All Outdoor Points'],
                  duration: 8,
                  impact: { efficiency: -45, cost: 75000, delay: 9 }
                })}
              >
                <div className="template-icon">🌧️</div>
                <div className="template-name">Weather Delays</div>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {activeScenario ? (
            <>
              {/* Scenario Header */}
              <div className="scenario-header-card">
                <div className="scenario-title">
                  <h2>{activeScenario.name}</h2>
                  <div className="scenario-tags">
                    <span className="scenario-type">{activeScenario.type}</span>
                    <span 
                      className="scenario-severity"
                      style={{ color: getSeverityColor(activeScenario.severity) }}
                    >
                      {activeScenario.severity} severity
                    </span>
                    <span className="scenario-duration">{activeScenario.duration}h duration</span>
                  </div>
                </div>
                <div className="scenario-actions">
                  <button 
                    className="btn btn-primary"
                    onClick={() => runSimulation(activeScenario)}
                    disabled={isSimulating}
                  >
                    <span className="btn-icon">🎯</span>
                    Run Simulation
                  </button>
                  <button className="btn btn-outline">
                    <span className="btn-icon">📝</span>
                    Edit Scenario
                  </button>
                </div>
              </div>

              {/* Scenario Details */}
              <div className="details-grid">
                <div className="detail-card">
                  <h4>Scenario Details</h4>
                  <div className="detail-list">
                    <div className="detail-item">
                      <label>Description</label>
                      <span>{activeScenario.description}</span>
                    </div>
                    <div className="detail-item">
                      <label>Affected Elements</label>
                      <div className="elements-list">
                        {activeScenario.affectedElements.map(element => (
                          <span key={element} className="element-tag">{element}</span>
                        ))}
                      </div>
                    </div>
                    <div className="detail-item">
                      <label>Expected Impact</label>
                      <div className="impact-metrics">
                        <div className="impact-metric">
                          <span className="metric-value" style={{color: '#ef4444'}}>
                            {activeScenario.impact.efficiency}%
                          </span>
                          <span className="metric-label">Efficiency</span>
                        </div>
                        <div className="impact-metric">
                          <span className="metric-value" style={{color: '#f59e0b'}}>
                            ₹{activeScenario.impact.cost.toLocaleString()}
                          </span>
                          <span className="metric-label">Cost</span>
                        </div>
                        <div className="impact-metric">
                          <span className="metric-value" style={{color: '#3b82f6'}}>
                            +{activeScenario.impact.delay}h
                          </span>
                          <span className="metric-label">Delay</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Simulation Results */}
                {simulationResult && (
                  <div className="results-card">
                    <h4>Simulation Results</h4>
                    <div className="results-metrics">
                      <div className="result-metric">
                        <div className="metric-value" style={{color: '#ef4444'}}>
                          +{simulationResult.metrics.totalDelay}h
                        </div>
                        <div className="metric-label">Total Delay</div>
                      </div>
                      <div className="result-metric">
                        <div className="metric-value" style={{color: '#f59e0b'}}>
                          ₹{simulationResult.metrics.additionalCost.toLocaleString()}
                        </div>
                        <div className="metric-label">Additional Cost</div>
                      </div>
                      <div className="result-metric">
                        <div className="metric-value" style={{color: '#3b82f6'}}>
                          {simulationResult.metrics.affectedRakes}
                        </div>
                        <div className="metric-label">Affected Rakes</div>
                      </div>
                      <div className="result-metric">
                        <div className="metric-value" style={{color: '#10b981'}}>
                          {simulationResult.metrics.resolvedRakes}
                        </div>
                        <div className="metric-label">Resolved Rakes</div>
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="recommendations-section">
                      <h5>AI Recommendations</h5>
                      <div className="recommendations-list">
                        {simulationResult.recommendations.map((rec, index) => (
                          <div key={index} className="recommendation-item">
                            <span className="rec-icon">💡</span>
                            <span className="rec-text">{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Rake Comparison */}
              {comparisonView && simulationResult && (
                <div className="comparison-section">
                  <h3>Rake Formation Comparison</h3>
                  <div className="comparison-grid">
                    {activeScenario.originalRakes.map((rake, index) => {
                      const simulatedRake = simulationResult.scenario.simulatedRakes[index];
                      return (
                        <div key={rake.id} className="rake-comparison">
                          <div className="comparison-header">
                            <h4>{rake.name}</h4>
                            <div className="comparison-status">
                              <span className="original-status">Original: {rake.wagons.length} wagons</span>
                              <span className="simulated-status">Simulated: {simulatedRake?.wagons.length || 0} wagons</span>
                            </div>
                          </div>
                          
                          <div className="comparison-metrics">
                            <div className="metric-comparison">
                              <label>Departure Time</label>
                              <div className="comparison-values">
                                <span className="original-value">{rake.estimatedDeparture}</span>
                                <span className="arrow">→</span>
                                <span className="simulated-value">{simulatedRake?.estimatedDeparture}</span>
                              </div>
                            </div>
                            <div className="metric-comparison">
                              <label>Total Load</label>
                              <div className="comparison-values">
                                <span className="original-value">{rake.totalLoad.toFixed(1)}t</span>
                                <span className="arrow">→</span>
                                <span className="simulated-value">{simulatedRake?.totalLoad.toFixed(1)}t</span>
                              </div>
                            </div>
                            <div className="metric-comparison">
                              <label>Status</label>
                              <div className="comparison-values">
                                <span className="original-value">{rake.status}</span>
                                <span className="arrow">→</span>
                                <span className="simulated-value">{simulatedRake?.status}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="actions-section">
                <button className="btn btn-primary">
                  <span className="btn-icon">💾</span>
                  Save Scenario Results
                </button>
                <button className="btn btn-outline">
                  <span className="btn-icon">📤</span>
                  Export Report
                </button>
                <button className="btn btn-outline">
                  <span className="btn-icon">🔄</span>
                  Compare with Baseline
                </button>
              </div>
            </>
          ) : (
            /* Empty State */
            <div className="empty-state">
              <div className="empty-icon">🎯</div>
              <h3>No Scenario Selected</h3>
              <p>Select a scenario from the sidebar or create a new one to start simulation</p>
              <button 
                className="btn btn-primary"
                onClick={() => setShowScenarioCreator(true)}
              >
                Create Your First Scenario
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scenario Creator Modal */}
      {showScenarioCreator && (
        <div className="modal-overlay" onClick={() => setShowScenarioCreator(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Scenario</h3>
              <button className="close-btn" onClick={() => setShowScenarioCreator(false)}>
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Scenario Name</label>
                  <input 
                    type="text" 
                    className="form-input"
                    placeholder="e.g., Main Conveyor Breakdown"
                  />
                </div>
                
                <div className="form-group">
                  <label>Scenario Type</label>
                  <select className="form-select">
                    <option value="delay">⏰ Loading Delays</option>
                    <option value="breakdown">⚡ Equipment Breakdown</option>
                    <option value="blockage">🚧 Loading Point Blockage</option>
                    <option value="custom">🎯 Custom Scenario</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Severity Level</label>
                  <select className="form-select">
                    <option value="low">Low Impact</option>
                    <option value="medium">Medium Impact</option>
                    <option value="high">High Impact</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Duration (hours)</label>
                  <input 
                    type="number" 
                    className="form-input"
                    min="1"
                    max="72"
                    defaultValue="4"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea 
                    className="form-textarea"
                    placeholder="Describe the scenario and expected impacts..."
                    rows={3}
                  ></textarea>
                </div>

                <div className="form-group full-width">
                  <label>Affected Elements</label>
                  <div className="elements-selector">
                    {['Main Conveyor Line', 'Tippler Platform 2B', 'Gantry Crane West', 'Rapid Loader 4C', 'BOXN Wagons', 'BOST Wagons', 'All Loading Points'].map(element => (
                      <label key={element} className="checkbox-label">
                        <input type="checkbox" />
                        <span className="checkmark"></span>
                        {element}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  className="btn btn-primary"
                  onClick={() => createNewScenario({
                    name: 'New Custom Scenario',
                    type: 'custom',
                    severity: 'medium',
                    affectedElements: ['Main Conveyor Line'],
                    duration: 4
                  })}
                >
                  Create Scenario
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => setShowScenarioCreator(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
  .scenario-simulation-page {
    min-height: 100vh;
    background: #1a1f2e;
    color: #ffffff;
    padding: 1rem;
  }

  /* Header */
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.5rem;
  }

  .header-main h1 {
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
    background: linear-gradient(135deg, #ff6b35, #ff8c42);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .header-main p {
    color: #9ca3af;
    font-size: 0.875rem;
  }

  .header-stats {
    display: flex;
    gap: 1rem;
  }

  .stat-card {
    text-align: center;
    padding: 0.75rem 1rem;
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
    min-width: 80px;
  }

  .stat-value {
    font-size: 1.25rem;
    font-weight: 700;
    color: #ff6b35;
    margin-bottom: 0.25rem;
  }

  .stat-label {
    font-size: 0.75rem;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  /* Simulation Overlay */
  .simulation-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(26, 31, 46, 0.95);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  }

  .simulation-modal {
    background: #1e2433;
    border: 1px solid #2d3748;
    border-radius: 1rem;
    padding: 2rem;
    text-align: center;
    max-width: 500px;
    width: 90%;
  }

  .ai-loader {
    position: relative;
    margin: 0 auto 1.5rem;
    width: 60px;
    height: 60px;
  }

  .ai-spinner {
    width: 60px;
    height: 60px;
    border: 3px solid #ff6b35;
    border-top: 3px solid transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  .ai-pulse {
    position: absolute;
    top: 0;
    left: 0;
    width: 60px;
    height: 60px;
    background: #ff6b35;
    border-radius: 50%;
    opacity: 0.3;
    animation: pulse 2s ease-in-out infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); opacity: 0.3; }
    50% { transform: scale(1.1); opacity: 0.1; }
  }

  .progress-bar {
    width: 100%;
    height: 8px;
    background: #374151;
    border-radius: 4px;
    margin: 1rem 0;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #ff6b35, #ff8c42);
    transition: width 0.3s ease;
    border-radius: 4px;
  }

  .simulation-details {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-top: 1rem;
  }

  .simulation-stat {
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
  }

  .simulation-stat span:first-child {
    color: #9ca3af;
  }

  /* Controls */
  .controls-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
    padding: 1rem;
    margin-bottom: 1.5rem;
  }

  .control-group {
    display: flex;
    gap: 0.75rem;
  }

  .btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 0.375rem;
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-primary {
    background: #ff6b35;
    color: white;
  }

  .btn-primary:hover {
    background: #e55a2b;
  }

  .btn-outline {
    background: transparent;
    color: #e5e7eb;
    border: 1px solid #4b5563;
  }

  .btn-outline:hover {
    background: #1e2433;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-icon {
    font-size: 0.875rem;
  }

  .control-hint {
    font-size: 0.875rem;
    color: #9ca3af;
  }

  /* Layout */
  .layout-grid {
    display: grid;
    grid-template-columns: 350px 1fr;
    gap: 1.5rem;
  }

  /* Sidebar */
  .sidebar {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .sidebar-section {
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
    padding: 1rem;
  }

  .sidebar-section h3 {
    font-size: 0.875rem;
    font-weight: 600;
    color: #e5e7eb;
    margin-bottom: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  /* Scenarios List */
  .scenarios-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .scenario-item {
    background: #1e2433;
    border: 1px solid #374151;
    border-radius: 0.5rem;
    padding: 1rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .scenario-item:hover {
    border-color: #4b5563;
  }

  .scenario-item.active {
    background: rgba(255, 107, 53, 0.1);
    border-color: #ff6b35;
  }

  .scenario-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .scenario-type-icon {
    font-size: 1rem;
  }

  .scenario-name {
    flex: 1;
    font-size: 0.875rem;
    font-weight: 600;
  }

  .severity-badge {
    padding: 0.25rem 0.5rem;
    border-radius: 0.25rem;
    color: white;
    font-size: 0.625rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .scenario-description {
    font-size: 0.75rem;
    color: #9ca3af;
    margin-bottom: 0.75rem;
    line-height: 1.4;
  }

  .scenario-meta {
    display: flex;
    justify-content: space-between;
    font-size: 0.625rem;
    color: #6b7280;
  }

  /* Template Grid */
  .template-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .template-card {
    background: #1e2433;
    border: 1px solid #374151;
    border-radius: 0.5rem;
    padding: 1rem;
    cursor: pointer;
    transition: all 0.2s;
    text-align: left;
    color: inherit;
  }

  .template-card:hover {
    border-color: #ff6b35;
    transform: translateY(-2px);
  }

  .template-icon {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
  }

  .template-name {
    font-size: 0.875rem;
    font-weight: 600;
  }

  /* Main Content */
  .main-content {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  /* Scenario Header Card */
  .scenario-header-card {
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
    padding: 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  .scenario-title h2 {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    color: #e5e7eb;
  }

  .scenario-tags {
    display: flex;
    gap: 0.75rem;
  }

  .scenario-tags span {
    padding: 0.25rem 0.75rem;
    background: #1e2433;
    border-radius: 1rem;
    font-size: 0.75rem;
    font-weight: 500;
  }

  .scenario-actions {
    display: flex;
    gap: 0.75rem;
  }

  /* Details Grid */
  .details-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
  }

  .detail-card,
  .results-card {
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
    padding: 1.5rem;
  }

  .detail-card h4,
  .results-card h4 {
    font-size: 1rem;
    font-weight: 600;
    color: #e5e7eb;
    margin-bottom: 1rem;
  }

  .detail-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .detail-item {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .detail-item label {
    font-size: 0.75rem;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .elements-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .element-tag {
    padding: 0.25rem 0.5rem;
    background: #1e2433;
    border-radius: 0.25rem;
    font-size: 0.75rem;
    color: #e5e7eb;
  }

  .impact-metrics {
    display: flex;
    gap: 1rem;
  }

  .impact-metric {
    text-align: center;
    flex: 1;
  }

  .metric-value {
    display: block;
    font-size: 1.125rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
  }

  .metric-label {
    font-size: 0.75rem;
    color: #9ca3af;
    text-transform: uppercase;
  }

  /* Results */
  .results-metrics {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .result-metric {
    text-align: center;
    padding: 1rem;
    background: #1e2433;
    border-radius: 0.5rem;
  }

  .result-metric .metric-value {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
  }

  .recommendations-section h5 {
    font-size: 0.875rem;
    color: #9ca3af;
    margin-bottom: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .recommendations-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .recommendation-item {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.75rem;
    background: rgba(255, 107, 53, 0.1);
    border-radius: 0.375rem;
  }

  .rec-icon {
    font-size: 0.875rem;
    margin-top: 0.125rem;
  }

  .rec-text {
    font-size: 0.875rem;
    line-height: 1.4;
  }

  /* Comparison Section */
  .comparison-section {
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
    padding: 1.5rem;
  }

  .comparison-section h3 {
    font-size: 1rem;
    font-weight: 600;
    color: #e5e7eb;
    margin-bottom: 1rem;
  }

  .comparison-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
  }

  .rake-comparison {
    background: #1e2433;
    border: 1px solid #374151;
    border-radius: 0.5rem;
    padding: 1rem;
  }

  .comparison-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .comparison-header h4 {
    font-size: 0.875rem;
    font-weight: 600;
  }

  .comparison-status {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.75rem;
  }

  .original-status {
    color: #9ca3af;
  }

  .simulated-status {
    color: #ff6b35;
  }

  .comparison-metrics {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .metric-comparison label {
    display: block;
    font-size: 0.75rem;
    color: #9ca3af;
    margin-bottom: 0.25rem;
  }

  .comparison-values {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .original-value {
    color: #9ca3af;
    font-size: 0.875rem;
  }

  .arrow {
    color: #ff6b35;
    font-weight: 600;
  }

  .simulated-value {
    color: #e5e7eb;
    font-size: 0.875rem;
    font-weight: 600;
  }

  /* Actions */
  .actions-section {
    display: flex;
    gap: 0.75rem;
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
    padding: 1rem 1.5rem;
  }

  /* Empty State */
  .empty-state {
    text-align: center;
    padding: 4rem 2rem;
    background: #0f1419;
    border: 1px solid #2d3748;
    border-radius: 0.5rem;
  }

  .empty-icon {
    font-size: 4rem;
    margin-bottom: 1rem;
  }

  .empty-state h3 {
    font-size: 1.25rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
    color: #e5e7eb;
  }

  .empty-state p {
    color: #9ca3af;
    margin-bottom: 2rem;
  }

  /* Modal */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 20, 25, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 1rem;
  }

  .modal-content {
    background: #1e2433;
    border: 1px solid #374151;
    border-radius: 0.5rem;
    max-width: 500px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
  }

  .modal-content.large {
    max-width: 800px;
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid #2d3748;
  }

  .modal-header h3 {
    margin: 0;
    color: #e5e7eb;
    font-size: 1.125rem;
  }

  .close-btn {
    background: none;
    border: none;
    color: #9ca3af;
    font-size: 1.5rem;
    cursor: pointer;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 0.25rem;
  }

  .close-btn:hover {
    background: #1e2433;
    color: #e5e7eb;
  }

  .modal-body {
    padding: 1.5rem;
  }

  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .form-group.full-width {
    grid-column: 1 / -1;
  }

  .form-group label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #e5e7eb;
  }

  .form-input,
  .form-select,
  .form-textarea {
    padding: 0.5rem 0.75rem;
    background: #1a1f2e;
    border: 1px solid #374151;
    border-radius: 0.375rem;
    color: #e5e7eb;
    font-size: 0.875rem;
  }

  .form-textarea {
    resize: vertical;
  }

  .elements-selector {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
    padding: 1rem;
    background: #1a1f2e;
    border: 1px solid #374151;
    border-radius: 0.375rem;
  }

  .checkbox-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    font-size: 0.875rem;
  }

  .checkbox-label input {
    display: none;
  }

  .checkmark {
    width: 16px;
    height: 16px;
    border: 2px solid #374151;
    border-radius: 0.25rem;
    position: relative;
  }

  .checkbox-label input:checked + .checkmark {
    background: #ff6b35;
    border-color: #ff6b35;
  }

  .checkbox-label input:checked + .checkmark::after {
    content: '✓';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: white;
    font-size: 0.75rem;
  }

  .modal-actions {
    display: flex;
    gap: 0.75rem;
    justify-content: flex-end;
  }

  /* Status Colors */
  .severity-badge[style*="high"] {
    background-color: #ff9500 !important;
  }

  .severity-badge[style*="medium"] {
    background-color: #ff9500 !important;
  }

  .severity-badge[style*="low"] {
    background-color: #00d9a3 !important;
  }

  /* Responsive */
  @media (max-width: 1024px) {
    .layout-grid {
      grid-template-columns: 1fr;
    }
    
    .details-grid {
      grid-template-columns: 1fr;
    }
    
    .form-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 768px) {
    .page-header {
      flex-direction: column;
      gap: 1rem;
    }
    
    .header-stats {
      width: 100%;
      justify-content: space-between;
    }
    
    .controls-bar {
      flex-direction: column;
      gap: 1rem;
    }
    
    .scenario-header-card {
      flex-direction: column;
      gap: 1rem;
    }
    
    .scenario-actions {
      width: 100%;
      justify-content: stretch;
    }
    
    .scenario-actions .btn {
      flex: 1;
      justify-content: center;
    }
    
    .actions-section {
      flex-direction: column;
    }
  }
`}</style>
    </div>
  );
}