// app/RakeFormation/page.tsx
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
interface AISuggestion {
  id: string;
  wagonId: string;
  originalRake: string;
  suggestedRake: string;
  reason: string;
  confidence: number;
  basedOnOverrideId: string;
  timestamp: string;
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
  route: string[];
  aiConfidence: number;
}

interface LoadingPoint {
  id: string;
  name: string;
  assignedWagons: Wagon[];
  status: 'active' | 'idle' | 'maintenance';
  occupancy: number;
  efficiency: number;
}

interface Alert {
  id: string;
  type: 'delay' | 'capacity' | 'maintenance' | 'optimization';
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  resolved: boolean;
}

interface Override {
  id: string;
  wagonId: string;
  originalRake: string;
  newRake: string;
  reason: string;
  timestamp: string;
  planner: string;
}

export default function RakeFormationPage() {
  const [selectedWagon, setSelectedWagon] = useState<Wagon | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [selectedRake, setSelectedRake] = useState<string>('rake-1');
  const [loadingPoints, setLoadingPoints] = useState<LoadingPoint[]>([]);
  const [rakes, setRakes] = useState<Rake[]>([]);
  const [autoFormation, setAutoFormation] = useState(true);
  const [selectionMode, setSelectionMode] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [overrides, setOverrides] = useState<Override[]>([]);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'formation' | 'dispatch'>('formation');
  const [dispatchPlan, setDispatchPlan] = useState<any>(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [selectedNewRake, setSelectedNewRake] = useState('');

  // Initialize with data from wagon assignment
  useEffect(() => {
    const loadInitialData = () => {
      // Create 30 wagons (10 for each destination)
      const allWagons: Wagon[] = [
        // Mumbai Port Wagons (10 wagons)
        {
          id: 'w1-1', number: 'BOXN-1234', type: 'BOXN', capacity: 60, currentLoad: 65.5,
          loadingPoint: 'Main Conveyor Line', material: 'Iron Ore', materialLoad: 65.5,
          customer: 'Steel Corp India', status: 'loaded', assignedOrder: 'ORD-2024001',
          destination: 'Mumbai Port', priority: 'high', estimatedLoadingTime: '08:00-10:00'
        },
        {
          id: 'w1-2', number: 'BOST-5678', type: 'BOST', capacity: 65, currentLoad: 52.3,
          loadingPoint: 'Main Conveyor Line', material: 'Coal', materialLoad: 52.3,
          customer: 'PowerGen Ltd', status: 'loading', assignedOrder: 'ORD-2024002',
          destination: 'Mumbai Port', priority: 'medium', estimatedLoadingTime: '09:00-11:30'
        },
        {
          id: 'w1-3', number: 'BCN-9012', type: 'BCN', capacity: 55, currentLoad: 48.7,
          loadingPoint: 'Tippler Platform 2B', material: 'Finished Steel', materialLoad: 48.7,
          customer: 'Steel Corp India', status: 'loaded', assignedOrder: 'ORD-2024003',
          destination: 'Mumbai Port', priority: 'high', estimatedLoadingTime: '10:00-12:00'
        },
        {
          id: 'w1-4', number: 'BCNA-3456', type: 'BCNA', capacity: 58, currentLoad: 52.8,
          loadingPoint: 'Tippler Platform 2B', material: 'Coils', materialLoad: 52.8,
          customer: 'Auto Manufacturers', status: 'loaded', assignedOrder: 'ORD-2024004',
          destination: 'Mumbai Port', priority: 'medium', estimatedLoadingTime: '08:30-10:45'
        },
        {
          id: 'w1-5', number: 'BOXN-7890', type: 'BOXN', capacity: 60, currentLoad: 0,
          loadingPoint: 'Main Conveyor Line', material: 'Raw Materials', materialLoad: 0,
          customer: 'Steel Corp India', status: 'empty', assignedOrder: 'ORD-2024005',
          destination: 'Mumbai Port', priority: 'high', estimatedLoadingTime: '13:00-15:00'
        },
        {
          id: 'w1-6', number: 'BOST-1122', type: 'BOST', capacity: 65, currentLoad: 58.3,
          loadingPoint: 'Rapid Loader 4C', material: 'Pellets', materialLoad: 58.3,
          customer: 'PowerGen Ltd', status: 'loaded', assignedOrder: 'ORD-2024006',
          destination: 'Mumbai Port', priority: 'medium', estimatedLoadingTime: '12:00-14:30'
        },
        {
          id: 'w1-7', number: 'BRN-3344', type: 'BRN', capacity: 50, currentLoad: 42.1,
          loadingPoint: 'Gantry Crane West', material: 'Heavy Plates', materialLoad: 42.1,
          customer: 'Construction Corp', status: 'loaded', assignedOrder: 'ORD-2024007',
          destination: 'Mumbai Port', priority: 'high', estimatedLoadingTime: '09:15-11:00'
        },
        {
          id: 'w1-8', number: 'BOBR-5566', type: 'BOBR', capacity: 52, currentLoad: 45.2,
          loadingPoint: 'Tippler Platform 2B', material: 'Billets', materialLoad: 45.2,
          customer: 'Metal Works Inc', status: 'loading', assignedOrder: 'ORD-2024008',
          destination: 'Mumbai Port', priority: 'medium', estimatedLoadingTime: '11:00-13:30'
        },
        {
          id: 'w1-9', number: 'BOXN-7788', type: 'BOXN', capacity: 60, currentLoad: 55.8,
          loadingPoint: 'Main Conveyor Line', material: 'Iron Ore', materialLoad: 55.8,
          customer: 'Steel Corp India', status: 'loaded', assignedOrder: 'ORD-2024009',
          destination: 'Mumbai Port', priority: 'high', estimatedLoadingTime: '10:30-12:45'
        },
        {
          id: 'w1-10', number: 'BTPN-9900', type: 'BTPN', capacity: 45, currentLoad: 38.5,
          loadingPoint: 'Rapid Loader 4C', material: 'Chemicals', materialLoad: 38.5,
          customer: 'Chemical Industries', status: 'loading', assignedOrder: 'ORD-2024010',
          destination: 'Mumbai Port', priority: 'low', estimatedLoadingTime: '14:00-16:00'
        },

        // Delhi Goods Yard Wagons (10 wagons)
        {
          id: 'w2-1', number: 'BOXN-2234', type: 'BOXN', capacity: 60, currentLoad: 58.2,
          loadingPoint: 'Main Conveyor Line', material: 'Coal', materialLoad: 58.2,
          customer: 'PowerGen Ltd', status: 'loaded', assignedOrder: 'ORD-2024011',
          destination: 'Delhi Goods Yard', priority: 'medium', estimatedLoadingTime: '08:15-10:30'
        },
        {
          id: 'w2-2', number: 'BRN-6678', type: 'BRN', capacity: 50, currentLoad: 43.7,
          loadingPoint: 'Gantry Crane West', material: 'Structurals', materialLoad: 43.7,
          customer: 'Construction Corp', status: 'loaded', assignedOrder: 'ORD-2024012',
          destination: 'Delhi Goods Yard', priority: 'high', estimatedLoadingTime: '09:30-11:45'
        },
        {
          id: 'w2-3', number: 'BOST-8012', type: 'BOST', capacity: 65, currentLoad: 59.1,
          loadingPoint: 'Rapid Loader 4C', material: 'Bulk Materials', materialLoad: 59.1,
          customer: 'PowerGen Ltd', status: 'loading', assignedOrder: 'ORD-2024013',
          destination: 'Delhi Goods Yard', priority: 'medium', estimatedLoadingTime: '10:45-13:00'
        },
        {
          id: 'w2-4', number: 'BCN-4456', type: 'BCN', capacity: 55, currentLoad: 49.8,
          loadingPoint: 'Tippler Platform 2B', material: 'Hot Rolled', materialLoad: 49.8,
          customer: 'Auto Manufacturers', status: 'loaded', assignedOrder: 'ORD-2024014',
          destination: 'Delhi Goods Yard', priority: 'medium', estimatedLoadingTime: '08:45-11:00'
        },
        {
          id: 'w2-5', number: 'BOBR-2890', type: 'BOBR', capacity: 52, currentLoad: 0,
          loadingPoint: 'Tippler Platform 2B', material: 'Finished Steel', materialLoad: 0,
          customer: 'Metal Works Inc', status: 'empty', assignedOrder: 'ORD-2024015',
          destination: 'Delhi Goods Yard', priority: 'low', estimatedLoadingTime: '13:30-15:45'
        },
        {
          id: 'w2-6', number: 'BOXN-3122', type: 'BOXN', capacity: 60, currentLoad: 56.4,
          loadingPoint: 'Main Conveyor Line', material: 'Limestone', materialLoad: 56.4,
          customer: 'Steel Corp India', status: 'loaded', assignedOrder: 'ORD-2024016',
          destination: 'Delhi Goods Yard', priority: 'high', estimatedLoadingTime: '12:15-14:30'
        },
        {
          id: 'w2-7', number: 'BCNA-7344', type: 'BCNA', capacity: 58, currentLoad: 51.9,
          loadingPoint: 'Tippler Platform 2B', material: 'Billets', materialLoad: 51.9,
          customer: 'Auto Manufacturers', status: 'loading', assignedOrder: 'ORD-2024017',
          destination: 'Delhi Goods Yard', priority: 'medium', estimatedLoadingTime: '11:30-13:45'
        },
        {
          id: 'w2-8', number: 'BRN-8566', type: 'BRN', capacity: 50, currentLoad: 44.3,
          loadingPoint: 'Gantry Crane West', material: 'Special Alloys', materialLoad: 44.3,
          customer: 'Construction Corp', status: 'loaded', assignedOrder: 'ORD-2024018',
          destination: 'Delhi Goods Yard', priority: 'high', estimatedLoadingTime: '09:45-12:00'
        },
        {
          id: 'w2-9', number: 'BTPN-1788', type: 'BTPN', capacity: 45, currentLoad: 39.2,
          loadingPoint: 'Rapid Loader 4C', material: 'Liquids', materialLoad: 39.2,
          customer: 'Chemical Industries', status: 'loading', assignedOrder: 'ORD-2024019',
          destination: 'Delhi Goods Yard', priority: 'low', estimatedLoadingTime: '14:30-16:45'
        },
        {
          id: 'w2-10', number: 'BOXN-5900', type: 'BOXN', capacity: 60, currentLoad: 57.6,
          loadingPoint: 'Main Conveyor Line', material: 'Raw Materials', materialLoad: 57.6,
          customer: 'Steel Corp India', status: 'loaded', assignedOrder: 'ORD-2024020',
          destination: 'Delhi Goods Yard', priority: 'medium', estimatedLoadingTime: '10:00-12:15'
        },

        // Chennai Port Wagons (10 wagons)
        {
          id: 'w3-1', number: 'BCN-3234', type: 'BCN', capacity: 55, currentLoad: 48.9,
          loadingPoint: 'Tippler Platform 2B', material: 'Coils', materialLoad: 48.9,
          customer: 'Auto Manufacturers', status: 'loaded', assignedOrder: 'ORD-2024021',
          destination: 'Chennai Port', priority: 'medium', estimatedLoadingTime: '08:30-10:45'
        },
        {
          id: 'w3-2', number: 'BOBR-7678', type: 'BOBR', capacity: 52, currentLoad: 46.1,
          loadingPoint: 'Tippler Platform 2B', material: 'Finished Steel', materialLoad: 46.1,
          customer: 'Metal Works Inc', status: 'loading', assignedOrder: 'ORD-2024022',
          destination: 'Chennai Port', priority: 'medium', estimatedLoadingTime: '09:45-12:00'
        },
        {
          id: 'w3-3', number: 'BRN-1012', type: 'BRN', capacity: 50, currentLoad: 0,
          loadingPoint: 'Gantry Crane West', material: 'Oversized', materialLoad: 0,
          customer: 'Construction Corp', status: 'empty', assignedOrder: 'ORD-2024023',
          destination: 'Chennai Port', priority: 'low', estimatedLoadingTime: '13:00-15:15'
        },
        {
          id: 'w3-4', number: 'BTPN-5456', type: 'BTPN', capacity: 45, currentLoad: 40.3,
          loadingPoint: 'Rapid Loader 4C', material: 'Furnace Oil', materialLoad: 40.3,
          customer: 'Chemical Industries', status: 'loaded', assignedOrder: 'ORD-2024024',
          destination: 'Chennai Port', priority: 'low', estimatedLoadingTime: '11:15-13:30'
        },
        {
          id: 'w3-5', number: 'BOXN-3890', type: 'BOXN', capacity: 60, currentLoad: 56.7,
          loadingPoint: 'Main Conveyor Line', material: 'Iron Ore', materialLoad: 56.7,
          customer: 'Steel Corp India', status: 'loaded', assignedOrder: 'ORD-2024025',
          destination: 'Chennai Port', priority: 'high', estimatedLoadingTime: '10:30-12:45'
        },
        {
          id: 'w3-6', number: 'BCNA-4122', type: 'BCNA', capacity: 58, currentLoad: 52.4,
          loadingPoint: 'Tippler Platform 2B', material: 'Hot Rolled', materialLoad: 52.4,
          customer: 'Auto Manufacturers', status: 'loading', assignedOrder: 'ORD-2024026',
          destination: 'Chennai Port', priority: 'medium', estimatedLoadingTime: '12:45-15:00'
        },
        {
          id: 'w3-7', number: 'BOST-8344', type: 'BOST', capacity: 65, currentLoad: 60.2,
          loadingPoint: 'Rapid Loader 4C', material: 'Pellets', materialLoad: 60.2,
          customer: 'PowerGen Ltd', status: 'loaded', assignedOrder: 'ORD-2024027',
          destination: 'Chennai Port', priority: 'medium', estimatedLoadingTime: '09:00-11:15'
        },
        {
          id: 'w3-8', number: 'BOXN-9566', type: 'BOXN', capacity: 60, currentLoad: 0,
          loadingPoint: 'Main Conveyor Line', material: 'Bulk Materials', materialLoad: 0,
          customer: 'Steel Corp India', status: 'empty', assignedOrder: 'ORD-2024028',
          destination: 'Chennai Port', priority: 'low', estimatedLoadingTime: '14:15-16:30'
        },
        {
          id: 'w3-9', number: 'BRN-2788', type: 'BRN', capacity: 50, currentLoad: 45.8,
          loadingPoint: 'Gantry Crane West', material: 'Heavy Plates', materialLoad: 45.8,
          customer: 'Construction Corp', status: 'loaded', assignedOrder: 'ORD-2024029',
          destination: 'Chennai Port', priority: 'high', estimatedLoadingTime: '11:30-13:45'
        },
        {
          id: 'w3-10', number: 'BCN-6900', type: 'BCN', capacity: 55, currentLoad: 49.5,
          loadingPoint: 'Tippler Platform 2B', material: 'Billets', materialLoad: 49.5,
          customer: 'Auto Manufacturers', status: 'loading', assignedOrder: 'ORD-2024030',
          destination: 'Chennai Port', priority: 'medium', estimatedLoadingTime: '13:45-16:00'
        }
      ];

      // Group wagons by loading points
      const loadingPointsData: LoadingPoint[] = [
        {
          id: 'lp1',
          name: 'Main Conveyor Line',
          assignedWagons: allWagons.filter(w => w.loadingPoint === 'Main Conveyor Line'),
          status: 'active',
          occupancy: 85,
          efficiency: 92
        },
        {
          id: 'lp2',
          name: 'Tippler Platform 2B',
          assignedWagons: allWagons.filter(w => w.loadingPoint === 'Tippler Platform 2B'),
          status: 'active',
          occupancy: 78,
          efficiency: 88
        },
        {
          id: 'lp3',
          name: 'Gantry Crane West',
          assignedWagons: allWagons.filter(w => w.loadingPoint === 'Gantry Crane West'),
          status: 'active',
          occupancy: 65,
          efficiency: 95
        },
        {
          id: 'lp4',
          name: 'Rapid Loader 4C',
          assignedWagons: allWagons.filter(w => w.loadingPoint === 'Rapid Loader 4C'),
          status: 'active',
          occupancy: 72,
          efficiency: 90
        }
      ];

      // Auto-form rakes based on destination and priority
      const formedRakes = autoFormRakes(allWagons);
      const generatedAlerts = generateAlerts(formedRakes, loadingPointsData);
      const dispatchPlan = generateDispatchPlan(formedRakes);

      setLoadingPoints(loadingPointsData);
      setRakes(formedRakes);
      setAlerts(generatedAlerts);
      setDispatchPlan(dispatchPlan);
    };

    loadInitialData();
  }, [autoFormation]);

  const autoFormRakes = (wagons: Wagon[]): Rake[] => {
    // Group wagons by destination
    const destinations = [...new Set(wagons.map(w => w.destination))];
    
    return destinations.map((destination, index) => {
      const destinationWagons = wagons.filter(w => w.destination === destination);
      const sortedWagons = destinationWagons.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });

      // Create customer and material summaries
      const customerSummary = sortedWagons.reduce((acc, wagon) => {
        acc[wagon.customer] = (acc[wagon.customer] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });

      const materialSummary = sortedWagons.reduce((acc, wagon) => {
        acc[wagon.material] = (acc[wagon.material] || 0) + wagon.materialLoad;
        return acc;
      }, {} as { [key: string]: number });
      

      const routes = {
        'Mumbai Port': ['Loading Yard', 'Hubli Junction', 'Pune', 'Mumbai Port'],
        'Delhi Goods Yard': ['Loading Yard', 'Agra', 'Mathura', 'Delhi Goods Yard'],
        'Chennai Port': ['Loading Yard', 'Bangalore', 'Katpadi', 'Chennai Port']
      };

      return {
        id: `rake-${index + 1}`,
        name: `Rake ${index + 1} - ${destination}`,
        wagons: sortedWagons,
        status: sortedWagons.every(w => w.status === 'loaded') ? 'ready' : 'forming',
        destination,
        totalLoad: sortedWagons.reduce((sum, wagon) => sum + wagon.materialLoad, 0),
        customerSummary,
        materialSummary,
        formationTime: new Date().toISOString(),
        estimatedDeparture: calculateDepartureTime(sortedWagons),
        estimatedArrival: calculateArrivalTime(sortedWagons, destination),
        route: routes[destination as keyof typeof routes] || ['Loading Yard', destination],
        aiConfidence: Math.random() * 0.2 + 0.8 // 80-100% confidence
      };
    });
  };
     
    const SelectedWagonCard = () => (
    <div className="sidebar-section">
      <h3>🎯 Selected Wagon</h3>
      <div className="selected-wagon-card">
        <div className="selected-wagon-header">
          <div className="wagon-type-badge" style={{ backgroundColor: getWagonTypeColor(selectedWagon!.type) }}>
            {selectedWagon!.type}
          </div>
          <div className="wagon-status" style={{ color: getStatusColor(selectedWagon!.status) }}>
            {getStatusIcon(selectedWagon!.status)}
          </div>
        </div>
        <div className="selected-wagon-number">{selectedWagon!.number}</div>
        <div className="selected-wagon-details">
          <div className="detail">
            <span className="label">Material:</span>
            <span className="value">{selectedWagon!.material}</span>
          </div>
          <div className="detail">
            <span className="label">Load:</span>
            <span className="value">{selectedWagon!.materialLoad}t / {selectedWagon!.capacity}t</span>
          </div>
          <div className="detail">
            <span className="label">Customer:</span>
            <span className="value">{selectedWagon!.customer}</span>
          </div>
        </div>
        <button 
          className="btn btn-sm btn-outline full-width"
          onClick={() => setSelectedWagon(null)}
        >
          Clear Selection
        </button>
      </div>
    </div>
  );
const generateAISuggestions = (override: Override, wagon: Wagon): AISuggestion[] => {
  const suggestions: AISuggestion[] = [];
  
  const currentRake = rakes.find(r => r.id === override.originalRake);
  const targetRake = rakes.find(r => r.id === override.newRake);
  
  if (currentRake && targetRake) {
    // Find similar wagons in the SAME rake (excluding the one we just moved)
    const similarWagons = currentRake.wagons.filter(currentWagon => 
      currentWagon.id !== override.wagonId && 
      (currentWagon.material === wagon.material || currentWagon.customer === wagon.customer)
    );
    
    // Take up to 2 similar wagons
    similarWagons.slice(0, 2).forEach(similarWagon => {
      suggestions.push({
        id: `suggestion-${Date.now()}-${Math.random()}`, // Added random to ensure unique IDs
        wagonId: similarWagon.id,
        originalRake: override.originalRake,
        suggestedRake: override.newRake,
        reason: `Based on your recent override: Similar ${wagon.material} wagon from ${currentRake.name} to ${targetRake.name}`,
        confidence: 0.85,
        basedOnOverrideId: override.id,
        timestamp: new Date().toISOString()
      });
    });
  }
  
  return suggestions;
};

const handleApplySuggestion = (suggestion: AISuggestion) => {
  const wagon = rakes.flatMap(r => r.wagons).find(w => w.id === suggestion.wagonId);
  
  if (wagon) {
    // Update the rakes state to move the wagon
    const updatedRakes = rakes.map(rake => {
      // Remove wagon from original rake
      if (rake.id === suggestion.originalRake) {
        return {
          ...rake,
          wagons: rake.wagons.filter(w => w.id !== suggestion.wagonId),
          totalLoad: rake.totalLoad - wagon.materialLoad
        };
      }
      // Add wagon to target rake
      if (rake.id === suggestion.suggestedRake) {
        return {
          ...rake,
          wagons: [...rake.wagons, wagon],
          totalLoad: rake.totalLoad + wagon.materialLoad
        };
      }
      return rake;
    });
    
    setRakes(updatedRakes);
    
    const override: Override = {
      id: `override-${Date.now()}`,
      wagonId: suggestion.wagonId,
      originalRake: suggestion.originalRake,
      newRake: suggestion.suggestedRake,
      reason: `Applied AI suggestion: ${suggestion.reason}`,
      timestamp: new Date().toISOString(),
      planner: 'Current User (AI-Suggested)'
    };

    setOverrides(prev => [...prev, override]);
    setAiSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    
    const targetRake = updatedRakes.find(r => r.id === suggestion.suggestedRake);
    setTimeout(() => {
      alert(`✅ AI suggestion applied successfully! Wagon ${wagon.number} moved to ${targetRake?.name}.`);
    }, 500);
  }
};
  

  const generateAlerts = (rakes: Rake[], loadingPoints: LoadingPoint[]): Alert[] => {
    const alerts: Alert[] = [];
    
    // Check for loading point capacity issues
    loadingPoints.forEach(lp => {
      if (lp.occupancy > 90) {
        alerts.push({
          id: `alert-${lp.id}-capacity`,
          type: 'capacity',
          message: `High occupancy at ${lp.name} (${lp.occupancy}%) - consider redistributing wagons`,
          severity: 'high',
          timestamp: new Date().toISOString(),
          resolved: false
        });
      }
      
      if (lp.efficiency < 85) {
        alerts.push({
          id: `alert-${lp.id}-optimization`,
          type: 'optimization',
          message: `Low efficiency at ${lp.name} (${lp.efficiency}%) - optimization recommended`,
          severity: 'medium',
          timestamp: new Date().toISOString(),
          resolved: false
        });
      }
    });

    // Check for potential delays
    rakes.forEach(rake => {
      if (rake.wagons.some(w => w.status === 'loading')) {
        const loadingWagons = rake.wagons.filter(w => w.status === 'loading');
        if (loadingWagons.length > 2) {
          alerts.push({
            id: `alert-${rake.id}-delay`,
            type: 'delay',
            message: `Potential delay for ${rake.name} - ${loadingWagons.length} wagons still loading`,
            severity: 'medium',
            timestamp: new Date().toISOString(),
            resolved: false
          });
        }
      }
      
      // Check for mixed priority rakes
      const priorities = [...new Set(rake.wagons.map(w => w.priority))];
      if (priorities.length > 1) {
        alerts.push({
          id: `alert-${rake.id}-optimization`,
          type: 'optimization',
          message: `Mixed priorities in ${rake.name} - consider resequencing for efficiency`,
          severity: 'low',
          timestamp: new Date().toISOString(),
          resolved: false
        });
      }
    });

    return alerts;
  };

  const generateDispatchPlan = (rakes: Rake[]) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return {
      date: today.toISOString().split('T')[0],
      plans: rakes.map(rake => ({
        rakeId: rake.id,
        destination: rake.destination,
        estimatedDeparture: rake.estimatedDeparture,
        estimatedArrival: rake.estimatedArrival,
        totalWagons: rake.wagons.length,
        totalLoad: rake.totalLoad,
        priority: rake.wagons.some(w => w.priority === 'high') ? 'high' : 'medium',
        route: rake.route,
        status: rake.status,
        aiConfidence: rake.aiConfidence
      })),
      summary: {
        totalRakes: rakes.length,
        totalWagons: rakes.reduce((sum, rake) => sum + rake.wagons.length, 0),
        totalLoad: rakes.reduce((sum, rake) => sum + rake.totalLoad, 0),
        readyRakes: rakes.filter(r => r.status === 'ready').length,
        averageConfidence: (rakes.reduce((sum, rake) => sum + rake.aiConfidence, 0) / rakes.length * 100).toFixed(1)
      }
    };
  };

  const calculateDepartureTime = (wagons: Wagon[]): string => {
    const loadingTimes = wagons.map(w => {
      const [start] = w.estimatedLoadingTime.split('-');
      return parseInt(start);
    });
    const maxLoadingTime = Math.max(...loadingTimes);
    return `${maxLoadingTime + 2}:00`;
  };

  const calculateArrivalTime = (wagons: Wagon[], destination: string): string => {
    const baseHours = {
      'Mumbai Port': 18,
      'Delhi Goods Yard': 24,
      'Chennai Port': 36
    };
    const departureTime = calculateDepartureTime(wagons);
    const [hours] = departureTime.split(':').map(Number);
    const arrivalHour = (hours + (baseHours[destination as keyof typeof baseHours] || 24)) % 24;
    return `${arrivalHour}:00`;
  };

  const handleManualOverride = () => {
  if (!selectedWagon || !overrideReason || !selectedNewRake) return;

  const override: Override = {
    id: `override-${Date.now()}`,
    wagonId: selectedWagon.id,
    originalRake: selectedRake,
    newRake: selectedNewRake,
    reason: overrideReason,
    timestamp: new Date().toISOString(),
    planner: 'Current User'
  };

  // Generate AI suggestions based on this override BEFORE clearing selectedWagon
  const newSuggestions = generateAISuggestions(override, selectedWagon);
  setAiSuggestions(newSuggestions);

  // Clean up selection mode
  setSelectionMode(false);
  setSelectedWagon(null);

  setOverrides(prev => [...prev, override]);
  setShowOverrideModal(false);
  setOverrideReason('');
  setSelectedNewRake('');
};
  const triggerAiOptimization = () => {
    // Just update the rakes without any loading
    const updatedRakes = rakes.map(rake => ({
      ...rake,
      aiConfidence: Math.min(0.95, rake.aiConfidence + 0.05)
    }));
    setRakes(updatedRakes);
  };
    // Update the controls section to show selection state

  
  // Update the wagon item in visualization to show selection state

  // Update the legend to include selection state
  const updatedLegend = (
    <div className="legend">
      <div className="legend-item">
        <div className="color-dot loaded"></div>
        <span>Loaded</span>
      </div>
      <div className="legend-item">
        <div className="color-dot loading"></div>
        <span>Loading</span>
      </div>
      <div className="legend-item">
        <div className="color-dot empty"></div>
        <span>Empty</span>
      </div>
      <div className="legend-item">
        <div className="color-dot selected"></div>
        <span>Selected</span>
      </div>
    </div>
  );


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'loaded': return '#00d9a3';
      case 'loading': return '#ff9500';
      case 'empty': return '#9ca3af';
      case 'maintenance': return '#ef4444';
      default: return '#9ca3af';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'loaded': return '✓';
      case 'loading': return '⏳';
      case 'empty': return '○';
      case 'maintenance': return '⚙️';
      default: return '?';
    }
  };

  const getRakeStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return '#00d9a3';
      case 'forming': return '#ff9500';
      case 'dispatched': return '#ff6b35';
      default: return '#9ca3af';
    }
  };

  const getWagonTypeColor = (type: string) => {
    const colors: {[key: string]: string} = {
      'BOXN': '#ff6b35',
      'BTPN': '#ff8c42',
      'BCN': '#00d9a3',
      'BCNA': '#00c896',
      'BRN': '#ff9500',
      'BOST': '#ef4444',
      'BOBR': '#ff6b35'
    };
    return colors[type] || '#9ca3af';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ff6b35';
      case 'medium': return '#ff9500';
      case 'low': return '#00d9a3';
      default: return '#9ca3af';
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#ef4444';
      case 'high': return '#ff6b35';
      case 'medium': return '#ff9500';
      case 'low': return '#00d9a3';
      default: return '#9ca3af';
    }
  };

   const currentRake = rakes.find(rake => rake.id === selectedRake);

  return (
    <div className="rake-formation-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-main">
          <h1>🚂 AI-Powered Rake Formation</h1>
          <p>Intelligent rake formation with machine learning optimization</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <div className="stat-value">{rakes.length}</div>
            <div className="stat-label">Active Rakes</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {rakes.reduce((total, rake) => total + rake.wagons.length, 0)}
            </div>
            <div className="stat-label">Total Wagons</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {rakes.filter(r => r.status === 'ready').length}
            </div>
            <div className="stat-label">Ready</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{color: '#ff9500'}}>
              {alerts.filter(a => !a.resolved).length}
            </div>
            <div className="stat-label">Alerts</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="navigation-tabs">
        <button 
          className={`tab ${selectedTab === 'formation' ? 'active' : ''}`}
          onClick={() => setSelectedTab('formation')}
        >
          🤖 Rake Formation
        </button>
        <button 
          className={`tab ${selectedTab === 'dispatch' ? 'active' : ''}`}
          onClick={() => setSelectedTab('dispatch')}
        >
          📋 Dispatch Plan
        </button>
      </div>
{/* AI Suggestions Card - Only show when suggestions exist */}
{aiSuggestions.length > 0 && selectedTab === 'formation' && (
  <div className="ai-suggestions-container">
    <div className="ai-suggestions-card">
      <div className="suggestions-header">
        <h3>🤖 AI – Suggested Overrides</h3>
        <span className="suggestions-count">{aiSuggestions.length} suggestions</span>
      </div>
      <div className="suggestions-list">
        {aiSuggestions.map(suggestion => {
          const wagon = rakes.flatMap(r => r.wagons).find(w => w.id === suggestion.wagonId);
          const originalRake = rakes.find(r => r.id === suggestion.originalRake);
          const suggestedRake = rakes.find(r => r.id === suggestion.suggestedRake);
          
          return (
            <div key={suggestion.id} className="suggestion-item">
              <div className="suggestion-content">
                <div className="suggestion-reason">
                  Based on your recent overrides, wagon {wagon?.number} (similar material/customer) can also be moved from {originalRake?.name} to {suggestedRake?.name}.
                </div>
                <div className="suggestion-meta">
                  <span className="confidence-badge">
                    Confidence: {(suggestion.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => handleApplySuggestion(suggestion)}
              >
                Apply
              </button>
            </div>
          );
        })}
      </div>
    </div>
  </div>
)}

      {/* Controls */}
<div className="controls-bar">
  <div className="control-group">
    <label className="toggle-label">
      <input
        type="checkbox"
        checked={autoFormation}
        onChange={(e) => setAutoFormation(e.target.checked)}
        className="toggle-input"
      />
      <span className="toggle-slider"></span>
      AI Auto Formation
    </label>
    <span className="control-hint">Machine learning optimization enabled</span>
  </div>
<div className="control-actions">
  <button className="btn btn-primary" onClick={triggerAiOptimization}>
    <span className="btn-icon">⚡</span>
    Re-optimize with AI
  </button>
  <button 
    className={`btn btn-secondary ${selectionMode ? 'active-selection' : ''}`}
    onClick={() => {
      if (!selectionMode) {
        setSelectionMode(true);
        setSelectedWagon(null);
      } else if (selectionMode && selectedWagon) {
        setShowOverrideModal(true);
      } else {
        alert('Please select a wagon first by clicking on it');
      }
    }}
  >
    <span className="btn-icon">🔧</span>
    Manual Override
    {selectionMode && !selectedWagon && <span className="selection-mode-badge">Select Wagon</span>}
    {selectionMode && selectedWagon && <span className="selected-wagon-badge">✓</span>}
  </button>
  <button 
    className="btn btn-primary"
    onClick={() => window.location.href = '/whatif'}
  >
    <span className="btn-icon">🔮</span>
    What-If Simulations
  </button>
  <button className="btn btn-outline">
    <span className="btn-icon">📊</span>
    View AI Insights
  </button>
</div>
</div>

{/* Selection Helper - Moved outside controls bar */}
{selectionMode && (
  <div className="selection-helper">
    <div className="helper-content">
      <span className="helper-icon">🎯</span>
      <span className="helper-text">
        {selectedWagon 
          ? `Wagon ${selectedWagon.number} selected. Click Manual Override again to confirm.`
          : 'Selection mode active. Click on any wagon to select it for override.'
        }
      </span>
    </div>
  </div>
)}

      {/* Main Content based on selected tab */}
      {selectedTab === 'formation' && (
        <div className="layout-grid">
          {/* Left Sidebar - Loading Points & Alerts */}
          <div className="sidebar">
            {/* Loading Points Section */}
            <div className="sidebar-section">
              <h3>🏗️ Loading Points</h3>
              <div className="loading-points-list">
                {loadingPoints.map(lp => (
                  <div key={lp.id} className="loading-point-item">
                    <div className="lp-info">
                      <div className="lp-name">{lp.name}</div>
                      <div className="lp-status">
                        <span className={`status-dot ${lp.status}`}></span>
                        {lp.status}
                      </div>
                    </div>
                    <div className="lp-metrics">
                      <div className="metric">
                        <span className="metric-value">{lp.assignedWagons.length}</span>
                        <span className="metric-label">Wagons</span>
                      </div>
                      <div className="metric">
                        <span className="metric-value" style={{color: lp.occupancy > 80 ? '#ff6b35' : '#00d9a3'}}>
                          {lp.occupancy}%
                        </span>
                        <span className="metric-label">Occupancy</span>
                      </div>
                      <div className="metric">
                        <span className="metric-value" style={{color: lp.efficiency > 90 ? '#00d9a3' : '#ff9500'}}>
                          {lp.efficiency}%
                        </span>
                        <span className="metric-label">Efficiency</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Alerts */}
            <div className="sidebar-section">
              <h3>🚨 AI Alerts</h3>
              <div className="alerts-list">
                {alerts.filter(alert => !alert.resolved).slice(0, 3).map(alert => (
                  <div key={alert.id} className="alert-item" style={{borderLeftColor: getAlertColor(alert.severity)}}>
                    <div className="alert-header">
                      <span className="alert-type">{alert.type.toUpperCase()}</span>
                      <span className="alert-severity" style={{color: getAlertColor(alert.severity)}}>
                        {alert.severity}
                      </span>
                    </div>
                    <div className="alert-message">{alert.message}</div>
                    <div className="alert-time">{new Date(alert.timestamp).toLocaleTimeString()}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Wagon Card */}
            {selectedWagon && (
              <div className="sidebar-section">
                <h3>🎯 Selected Wagon</h3>
                <div className="selected-wagon-card">
                  <div className="selected-wagon-header">
                    <div className="wagon-type-badge" style={{ backgroundColor: getWagonTypeColor(selectedWagon.type) }}>
                      {selectedWagon.type}
                    </div>
                    <div className="wagon-status" style={{ color: getStatusColor(selectedWagon.status) }}>
                      {getStatusIcon(selectedWagon.status)}
                    </div>
                  </div>
                  <div className="selected-wagon-number">{selectedWagon.number}</div>
                  <div className="selected-wagon-details">
                    <div className="detail">
                      <span className="label">Material:</span>
                      <span className="value">{selectedWagon.material}</span>
                    </div>
                    <div className="detail">
                      <span className="label">Load:</span>
                      <span className="value">{selectedWagon.materialLoad}t / {selectedWagon.capacity}t</span>
                    </div>
                    <div className="detail">
                      <span className="label">Customer:</span>
                      <span className="value">{selectedWagon.customer}</span>
                    </div>
                  </div>
                  <button 
                    className="btn btn-sm btn-outline full-width"
                    onClick={() => setSelectedWagon(null)}
                  >
                    Clear Selection
                  </button>
                </div>
              </div>
            )}

            {/* Rake Selection */}
            <div className="sidebar-section">
              <h3>📦 Select Rake</h3>
              <div className="rake-list">
                {rakes.map(rake => (
                  <div
                    key={rake.id}
                    className={`rake-item ${selectedRake === rake.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedRake(rake.id);
                      setSelectedWagon(null); // Clear selection when changing rakes
                    }}
                  >
                    <div className="rake-header">
                      <div className="rake-name">{rake.name.split(' - ')[0]}</div>
                      <div className="rake-ai-confidence">
                        <div className="confidence-bar">
                          <div 
                            className="confidence-fill"
                            style={{ width: `${rake.aiConfidence * 100}%` }}
                          ></div>
                        </div>
                        <span>{(rake.aiConfidence * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="rake-destination">{rake.destination}</div>
                    <div className="rake-meta">
                      <span>{rake.wagons.length} wagons</span>
                      <span>{rake.totalLoad.toFixed(0)} tons</span>
                      <span className={`status-indicator ${rake.status}`}>
                        {rake.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content - Rake Formation */}
          <div className="main-content">
            {currentRake && (
              <>
                {/* Rake Header */}
                <div className="rake-header-card">
                  <div className="rake-title">
                    <h2>{currentRake.name}</h2>
                    <div className="rake-header-meta">
                      <div 
                        className="status-badge"
                        style={{ 
                          backgroundColor: getRakeStatusColor(currentRake.status),
                          color: 'white'
                        }}
                      >
                        {currentRake.status.toUpperCase()}
                      </div>
                      <div className="ai-confidence-badge">
                        AI Confidence: {(currentRake.aiConfidence * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div className="rake-meta-info">
                    <div className="meta-item">
                      <span className="meta-label">Est. Departure</span>
                      <span className="meta-value">{currentRake.estimatedDeparture}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Est. Arrival</span>
                      <span className="meta-value">{currentRake.estimatedArrival}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Total Load</span>
                      <span className="meta-value">{currentRake.totalLoad.toFixed(1)} tons</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Wagons</span>
                      <span className="meta-value">{currentRake.wagons.length}</span>
                    </div>
                  </div>
                </div>

                {/* Rake Visualization */}
                <div className="visualization-section">
                  <div className="section-header">
                    <h3>AI-Optimized Formation Sequence</h3>
                    <div className="legend">
                      <div className="legend-item">
                        <div className="color-dot loaded"></div>
                        <span>Loaded</span>
                      </div>
                      <div className="legend-item">
                        <div className="color-dot loading"></div>
                        <span>Loading</span>
                      </div>
                      <div className="legend-item">
                        <div className="color-dot empty"></div>
                        <span>Empty</span>
                      </div>
                      <div className="legend-item">
                        <div className="color-dot selected"></div>
                        <span>Selected</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="rake-visualization">
                    <div className="locomotive">
                      <div className="locomotive-front"></div>
                      <div className="locomotive-body">
                        <div className="locomotive-details">
                          <span>ENGINE</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="wagons-sequence">
                      {currentRake.wagons.map((wagon, index) => (
                        <div
  key={wagon.id}
  className={`wagon-item ${selectedWagon?.id === wagon.id ? 'selected' : ''}`}
  style={{ 
    borderLeftColor: getStatusColor(wagon.status),
    backgroundColor: `${getWagonTypeColor(wagon.type)}15`
  }}
  onClick={() => {
    if (selectionMode) {
      // In selection mode: select/deselect wagon without showing details
      if (selectedWagon?.id === wagon.id) {
        setSelectedWagon(null); // Deselect if clicking same wagon
      } else {
        setSelectedWagon(wagon); // Select new wagon
      }
    } else {
      // Normal mode: show detail modal
      setSelectedWagon(wagon);
    }
  }}
>
                          <div className="wagon-header">
                            <div className="wagon-type-badge" style={{ backgroundColor: getWagonTypeColor(wagon.type) }}>
                              {wagon.type}
                            </div>
                            <div className="wagon-status" style={{ color: getStatusColor(wagon.status) }}>
                              {getStatusIcon(wagon.status)}
                            </div>
                          </div>
                          <div className="wagon-number">{wagon.number}</div>
                          <div className="wagon-position">#{index + 1}</div>
                          <div className="wagon-load-info">
                            <span className="load-value">{wagon.materialLoad}t</span>
                            <span className="load-capacity">/ {wagon.capacity}t</span>
                          </div>
                          <div className="wagon-customer">{wagon.customer.split(' ')[0]}</div>
                          <div 
                            className="priority-indicator"
                            style={{ backgroundColor: getPriorityColor(wagon.priority) }}
                          ></div>
                          {selectedWagon?.id === wagon.id && (
                            <div className="selection-indicator">✓</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Route Visualization */}
                <div className="route-section">
                  <h3>🗺️ AI-Predicted Route</h3>
                  <div className="route-visualization">
                    {currentRake.route.map((stop, index) => (
                      <div key={stop} className="route-stop">
                        <div className="stop-marker">
                          {index === 0 ? '🚂' : index === currentRake.route.length - 1 ? '🏁' : '⭕'}
                        </div>
                        <div className="stop-info">
                          <div className="stop-name">{stop}</div>
                          {index === 0 && <div className="stop-time">Dep: {currentRake.estimatedDeparture}</div>}
                          {index === currentRake.route.length - 1 && <div className="stop-time">ETA: {currentRake.estimatedArrival}</div>}
                        </div>
                        {index < currentRake.route.length - 1 && (
                          <div className="route-connector"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary Cards */}
                <div className="summary-section">
                  <div className="summary-card">
                    <h4>👥 Customer Distribution</h4>
                    <div className="customers-distribution">
                      {Object.entries(currentRake.customerSummary).map(([customer, count]) => (
                        <div key={customer} className="distribution-item">
                          <div className="dist-header">
                            <span className="dist-name">{customer}</span>
                            <span className="dist-count">{count} wagons</span>
                          </div>
                          <div className="dist-bar">
                            <div 
                              className="dist-fill"
                              style={{ 
                                width: `${(count / currentRake.wagons.length) * 100}%`,
                                backgroundColor: '#ff6b35'
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="summary-card">
                    <h4>📦 Material Summary</h4>
                    <div className="materials-summary">
                      {Object.entries(currentRake.materialSummary).map(([material, tons]) => (
                        <div key={material} className="material-item">
                          <div className="material-info">
                            <span className="material-name">{material}</span>
                            <span className="material-tons">{tons.toFixed(1)} tons</span>
                          </div>
                          <div className="material-percentage">
                            {((tons / currentRake.totalLoad) * 100).toFixed(1)}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="actions-section">
                  <button 
                    className="btn btn-dispatch"
                    disabled={currentRake.status !== 'ready'}
                  >
                    🚀 Dispatch Rake
                  </button>
                  <div className="action-group">
                    <button className="btn btn-outline" onClick={triggerAiOptimization}>
                      🔄 AI Re-sequence
                    </button>
                    <button className="btn btn-outline">
                      📄 Manifest
                    </button>
                    <button className="btn btn-outline">
                      📊 Export Data
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Dispatch Plan Tab */}
      {selectedTab === 'dispatch' && dispatchPlan && (
        <div className="dispatch-plan-section">
          <div className="plan-header">
            <h2>📋 AI-Generated Dispatch Plan</h2>
            <div className="plan-date">{dispatchPlan.date}</div>
          </div>
          
          <div className="plan-summary-cards">
            <div className="summary-card-large">
              <div className="summary-value">{dispatchPlan.summary.totalRakes}</div>
              <div className="summary-label">Total Rakes</div>
            </div>
            <div className="summary-card-large">
              <div className="summary-value">{dispatchPlan.summary.totalWagons}</div>
              <div className="summary-label">Total Wagons</div>
            </div>
            <div className="summary-card-large">
              <div className="summary-value">{dispatchPlan.summary.totalLoad.toFixed(0)}</div>
              <div className="summary-label">Total Tons</div>
            </div>
            <div className="summary-card-large">
              <div className="summary-value" style={{color: '#00d9a3'}}>
                {dispatchPlan.summary.readyRakes}
              </div>
              <div className="summary-label">Ready to Dispatch</div>
            </div>
          </div>

          <div className="dispatch-table">
            <table>
              <thead>
                <tr>
                  <th>Rake ID</th>
                  <th>Destination</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Wagons</th>
                  <th>Load (tons)</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Route</th>
                </tr>
              </thead>
              <tbody>
                {dispatchPlan.plans.map((plan: any) => (
                  <tr key={plan.rakeId}>
                    <td>{plan.rakeId}</td>
                    <td>{plan.destination}</td>
                    <td>{plan.estimatedDeparture}</td>
                    <td>{plan.estimatedArrival}</td>
                    <td>{plan.totalWagons}</td>
                    <td>{plan.totalLoad.toFixed(1)}</td>
                    <td>
                      <span className={`priority-badge ${plan.priority}`}>
                        {plan.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${plan.status}`}>
                        {plan.status}
                      </span>
                    </td>
                    <td>
                      <div className="route-preview">
                        {plan.route[0]} → {plan.route[plan.route.length - 1]}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Wagon Detail Modal */}
      {selectedWagon && !selectionMode && (
  <div className="modal-overlay" onClick={() => setSelectedWagon(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Wagon Details</h3>
              <button className="close-btn" onClick={() => setSelectedWagon(null)}>
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-group">
                  <h4>Basic Info</h4>
                  <div className="detail-item">
                    <label>Wagon Number</label>
                    <span>{selectedWagon.number}</span>
                  </div>
                  <div className="detail-item">
                    <label>Type</label>
                    <span>{selectedWagon.type}</span>
                  </div>
                  <div className="detail-item">
                    <label>Status</label>
                    <span style={{ color: getStatusColor(selectedWagon.status) }}>
                      {selectedWagon.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="detail-group">
                  <h4>Load Info</h4>
                  <div className="detail-item">
                    <label>Material</label>
                    <span>{selectedWagon.material}</span>
                  </div>
                  <div className="detail-item">
                    <label>Current Load</label>
                    <span>{selectedWagon.materialLoad} tons</span>
                  </div>
                  <div className="detail-item">
                    <label>Capacity</label>
                    <span>{selectedWagon.capacity} tons</span>
                  </div>
                </div>

                <div className="detail-group">
                  <h4>Assignment</h4>
                  <div className="detail-item">
                    <label>Loading Point</label>
                    <span>{selectedWagon.loadingPoint}</span>
                  </div>
                  <div className="detail-item">
                    <label>Loading Time</label>
                    <span>{selectedWagon.estimatedLoadingTime}</span>
                  </div>
                  <div className="detail-item">
                    <label>Priority</label>
                    <span style={{ color: getPriorityColor(selectedWagon.priority) }}>
                      {selectedWagon.priority.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="detail-group">
                  <h4>Destination</h4>
                  <div className="detail-item">
                    <label>Customer</label>
                    <span>{selectedWagon.customer}</span>
                  </div>
                  <div className="detail-item">
                    <label>Order</label>
                    <span>{selectedWagon.assignedOrder}</span>
                  </div>
                  <div className="detail-item">
                    <label>Destination</label>
                    <span>{selectedWagon.destination}</span>
                  </div>
                </div>
              </div>

              {selectedWagon.status === 'loading' && (
                <div className="action-buttons">
                  <button className="btn btn-primary">Mark as Loaded</button>
                  <button className="btn btn-outline">Update Progress</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Override Modal */}
{showOverrideModal && selectedWagon && (
  <div 
    className="modal-overlay" 
    onClick={() => {
      setShowOverrideModal(false);
      setSelectionMode(false); // Exit selection mode on cancel
    }}
  >
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h3>🔧 Manual Override Request</h3>
        <button 
          className="close-btn" 
          onClick={() => {
            setShowOverrideModal(false);
            setSelectionMode(false); // Exit selection mode
          }}
        >
          ×
        </button>
      </div>
      
      <div className="modal-body">
        <div className="override-info">
          <p>You are about to override AI recommendation for:</p>
          <div className="wagon-summary-card">
            <div className="wagon-header">
              <div 
                className="wagon-type-badge" 
                style={{ backgroundColor: getWagonTypeColor(selectedWagon.type) }}
              >
                {selectedWagon.type}
              </div>
              <div 
                className="wagon-status" 
                style={{ color: getStatusColor(selectedWagon.status) }}
              >
                {getStatusIcon(selectedWagon.status)}
              </div>
            </div>
            <div className="wagon-number">{selectedWagon.number}</div>
            <div className="wagon-details">
              <span>Current Rake: {selectedRake}</span>
              <span>Material: {selectedWagon.material}</span>
              <span>Load: {selectedWagon.materialLoad}t / {selectedWagon.capacity}t</span>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Move to Rake:</label>
          <select 
            className="form-select"
            value={selectedNewRake}
            onChange={(e) => setSelectedNewRake(e.target.value)}
          >
            <option value="">Select new rake...</option>
            {rakes.filter(rake => rake.id !== selectedRake).map(rake => (
              <option key={rake.id} value={rake.id}>
                {rake.name} ({rake.destination})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Reason for Override:</label>
          <textarea 
            className="form-textarea"
            placeholder="Please explain why this override is necessary (e.g., operational requirements, customer request, maintenance needs)..."
            rows={4}
            value={overrideReason}
            onChange={(e) => setOverrideReason(e.target.value)}
          ></textarea>
        </div>

        <div className="override-impact">
          <h4>AI Impact Assessment:</h4>
          <div className="impact-items">
            <div className="impact-item">
              <span className="impact-icon">📊</span>
              <span className="impact-text">This override will affect loading sequence optimization</span>
            </div>
            <div className="impact-item">
              <span className="impact-icon">⏱️</span>
              <span className="impact-text">May impact estimated departure time</span>
            </div>
            <div className="impact-item">
              <span className="impact-icon">🤖</span>
              <span className="impact-text">AI will learn from this decision for future recommendations</span>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button 
            className="btn btn-primary"
            onClick={handleManualOverride}
            disabled={!overrideReason || !selectedNewRake}
          >
            Apply Override
          </button>
          <button 
            className="btn btn-outline"
            onClick={() => {
              setShowOverrideModal(false);
              setOverrideReason('');
              setSelectedNewRake('');
              setSelectionMode(false); // Exit selection mode
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
)}

      <style jsx>{`
        /* AI Suggestions Container - Half width */
  .ai-suggestions-container {
    width: 50%;
    margin: 0 auto 1.5rem auto;
  }

  /* AI Suggestions Card Styles */
  .ai-suggestions-card {
    background: rgba(30, 36, 51, 0.8);
    border: 1px solid rgba(0, 217, 163, 0.3);
    border-radius: 0.75rem;
    padding: 1.5rem;
    box-shadow: 0 4px 12px rgba(0, 217, 163, 0.15);
    backdrop-filter: blur(10px);
  }

  .suggestions-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .suggestions-header h3 {
    font-size: 1.25rem;
    font-weight: 600;
    color: #00d9a3;
    margin: 0;
  }

  .suggestions-count {
    background: rgba(0, 217, 163, 0.2);
    color: #00d9a3;
    padding: 0.25rem 0.75rem;
    border-radius: 1rem;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .suggestions-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .suggestion-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    background: rgba(30, 36, 51, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 0.5rem;
    padding: 1rem;
    transition: all 0.2s ease;
  }

  .suggestion-item:hover {
    border-color: rgba(0, 217, 163, 0.3);
    transform: translateY(-1px);
  }

  .suggestion-content {
    flex: 1;
    margin-right: 1rem;
  }

  .suggestion-reason {
    color: #e5e7eb;
    font-size: 0.95rem;
    line-height: 1.4;
    margin-bottom: 0.5rem;
  }

  .suggestion-meta {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .confidence-badge {
    background: rgba(255, 107, 53, 0.2);
    color: #ff8c42;
    padding: 0.25rem 0.5rem;
    border-radius: 0.25rem;
    font-size: 0.75rem;
    font-weight: 500;
  }

  .btn-sm {
    padding: 0.375rem 0.75rem;
    font-size: 0.875rem;
    white-space: nowrap;
  }
        .rake-formation-page {
          min-height: 100vh;
          background: #1a1f2e;
          color: #ffffff;
          padding: 1rem;
        }
        .selection-helper {
          background: linear-gradient(135deg, #ff6b35, #ff8c42);
          border: 1px solid #ff8c42;
          border-radius: 0.5rem;
          padding: 1rem;
          margin-bottom: 1.5rem;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }

        .helper-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: white;
          font-weight: 500;
        }

        .helper-icon {
          font-size: 1.25rem;
        }

        .helper-text {
          font-size: 0.875rem;
        }

        .selected-wagon-badge {
          background: #00d9a3;
          color: white;
          border-radius: 50%;
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          margin-left: 0.5rem;
        }

        .btn.disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .selected-wagon-card {
          background: rgba(255, 107, 53, 0.1);
          border: 1px solid #ff6b35;
          border-radius: 0.5rem;
          padding: 1rem;
        }

        .selected-wagon-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .selected-wagon-number {
          font-weight: 600;
          font-size: 1.125rem;
          margin-bottom: 0.75rem;
          text-align: center;
        }

        .selected-wagon-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .detail {
          display: flex;
          justify-content: space-between;
          font-size: 0.875rem;
        }

        .detail .label {
          color: #9ca3af;
        }

        .detail .value {
          font-weight: 500;
          color: #e5e7eb;
        }

        .btn-sm {
          padding: 0.375rem 0.75rem;
          font-size: 0.75rem;
        }

        .full-width {
          width: 100%;
        }

        .wagon-item.selected {
          border: 2px solid #ff6b35;
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
          z-index: 10;
        }

        .selection-indicator {
          position: absolute;
          top: -8px;
          right: -8px;
          background: #ff6b35;
          color: white;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: bold;
          border: 2px solid #1e2433;
        }

        .color-dot.selected {
          background: #ff6b35;
          border: 2px solid #1e2433;
          box-shadow: 0 0 0 2px #ff6b35;
        }

        /* Rest of the existing CSS remains the same */
        .rake-formation-page {
          min-height: 100vh;
          background: #1a1f2e;
          color: #ffffff;
          padding: 1rem;
        }

        /* Header Styles */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  background: linear-gradient(135deg, rgba(30, 36, 51, 0.95), rgba(26, 31, 46, 0.98));
  border: 1px solid rgba(255, 107, 53, 0.2);
  border-radius: 0.75rem;
  padding: 1.75rem;
  box-shadow: 
    0 4px 6px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 107, 53, 0.1),
    0 0 20px rgba(255, 107, 53, 0.05);
  position: relative;
  overflow: hidden;
}

.page-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, 
    transparent, 
    rgba(255, 107, 53, 0.5) 50%, 
    transparent
  );
}

.header-main h1 {
  font-size: 1.875rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, #ff6b35 0%, #ff8c42 50%, #ffa058 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 2px 8px rgba(255, 107, 53, 0.3));
  letter-spacing: -0.02em;
}

.header-main p {
  color: #9ca3af;
  font-size: 0.95rem;
  font-weight: 400;
}
        .header-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .stat-card {
          background: #1e2433;
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1rem;
          text-align: center;
        }

        .stat-value {
          font-size: 1.875rem;
          font-weight: 700;
          color: #ff6b35;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #9ca3af;
          margin-top: 0.25rem;
        }

        /* Navigation Tabs */
        .navigation-tabs {
          display: flex;
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 0.25rem;
          margin-bottom: 1.5rem;
        }

        .tab {
          flex: 1;
          padding: 0.75rem 1rem;
          border: none;
          background: transparent;
          color: #9ca3af;
          border-radius: 0.375rem;
          cursor: pointer;
          transition: all 0.2s;
          font-weight: 500;
        }

        .tab.active {
          background: linear-gradient(135deg, #ff6b35, #ff8c42);
          color: white;
        }

        .tab:hover:not(.active) {
          background: #2d3748;
        }

        /* Controls */
        .controls-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1rem;
          margin-bottom: 1.5rem;
        }

        .control-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .toggle-label {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          color: #e5e7eb;
        }

        .toggle-input {
          display: none;
        }

        .toggle-slider {
          width: 44px;
          height: 24px;
          background: #4b5563;
          border-radius: 12px;
          position: relative;
          transition: all 0.3s;
        }

        .toggle-slider:before {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: white;
          top: 2px;
          left: 2px;
          transition: all 0.3s;
        }

        .toggle-input:checked + .toggle-slider {
          background: #ff6b35;
        }

        .toggle-input:checked + .toggle-slider:before {
          transform: translateX(20px);
        }

        .control-hint {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .control-actions {
          display: flex;
          gap: 0.75rem;
        }

        .btn {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 0.375rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #ff6b35, #ff8c42);
          color: white;
        }

        .btn-primary:hover {
          background: linear-gradient(135deg, #e55a2b, #e57a32);
        }

        .btn-secondary {
          background: linear-gradient(135deg, #00d9a3, #00c896);
          color: white;
        }

        .btn-secondary:hover {
          background: linear-gradient(135deg, #00c896, #00b386);
        }
        .btn-secondary.active-selection {
  background: linear-gradient(135deg, #ff6b35, #ff8c42);
  animation: pulse-selection 1.5s infinite;
}

@keyframes pulse-selection {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 107, 53, 0.7); }
  50% { box-shadow: 0 0 0 8px rgba(255, 107, 53, 0); }
}

.selection-mode-badge {
  background: #1e2433;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.5rem;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 50%, 100% { opacity: 1; }
  25%, 75% { opacity: 0.5; }
}

        .btn-outline {
          background: transparent;
          color: #e5e7eb;
          border: 1px solid #4b5563;
        }

        .btn-outline:hover {
          background: #2d3748;
        }

        .btn-dispatch {
          background: linear-gradient(135deg, #00d9a3, #00c896);
          color: white;
          font-weight: 600;
          padding: 0.75rem 1.5rem;
        }
          .selection-helper {
  background: linear-gradient(135deg, #ff6b35, #ff8c42);
  border: 1px solid #ff8c42;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.helper-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: white;
  font-weight: 500;
}

.helper-icon {
  font-size: 1.25rem;
}

.helper-text {
  font-size: 0.875rem;
}

.btn-secondary.active-selection {
  background: linear-gradient(135deg, #ff6b35, #ff8c42);
  animation: pulse-selection 1.5s infinite;
}

@keyframes pulse-selection {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 107, 53, 0.7); }
  50% { box-shadow: 0 0 0 8px rgba(255, 107, 53, 0); }
}

.selection-mode-badge {
  background: #1e2433;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.5rem;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 50%, 100% { opacity: 1; }
  25%, 75% { opacity: 0.5; }
}

.selected-wagon-badge {
  background: #00d9a3;
  color: white;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  margin-left: 0.5rem;
}

        .btn-dispatch:hover:not(:disabled) {
          background: linear-gradient(135deg, #00c896, #00b386);
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Layout Grid */
        .layout-grid {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 1.5rem;
        }

        /* Sidebar */
        .sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .sidebar-section {
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1.5rem;
        }

        .sidebar-section h3 {
          margin-bottom: 1rem;
          font-size: 1.125rem;
          font-weight: 600;
          color: #ffffff;
        }

        /* Loading Points */
        .loading-points-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .loading-point-item {
          background: #1e2433;
          border: 1px solid #4b5563;
          border-radius: 0.5rem;
          padding: 1rem;
        }

        .lp-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
        }

        .lp-name {
          font-weight: 600;
          color: #ffffff;
        }

        .lp-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-dot.active {
          background: #00d9a3;
        }

        .lp-metrics {
          display: flex;
          justify-content: space-between;
        }

        .metric {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .metric-value {
          font-weight: 600;
          font-size: 1.125rem;
          color: #ffffff;
        }

        .metric-label {
          font-size: 0.75rem;
          color: #9ca3af;
        }

        /* Alerts */
        .alerts-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .alert-item {
          background: #1e2433;
          border: 1px solid #4b5563;
          border-left: 4px solid;
          border-radius: 0.5rem;
          padding: 1rem;
        }

        .alert-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .alert-type {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          color: #ffffff;
        }

        .alert-severity {
          font-size: 0.75rem;
          font-weight: 500;
        }

        .alert-message {
          font-size: 0.875rem;
          margin-bottom: 0.5rem;
          color: #e5e7eb;
        }

        .alert-time {
          font-size: 0.75rem;
          color: #9ca3af;
        }

        /* Rake List */
        .rake-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .rake-item {
          background: #1e2433;
          border: 1px solid #4b5563;
          border-radius: 0.5rem;
          padding: 1rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .rake-item.active {
          border-color: #ff6b35;
          background: rgba(255, 107, 53, 0.1);
        }

        .rake-item:hover {
          border-color: #ff8c42;
        }

        .rake-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .rake-name {
          font-weight: 600;
          color: #ffffff;
        }

        .rake-ai-confidence {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .confidence-bar {
          width: 40px;
          height: 4px;
          background: #4b5563;
          border-radius: 2px;
          overflow: hidden;
        }

        .confidence-fill {
          height: 100%;
          background: #00d9a3;
          transition: width 0.3s ease;
        }

        .rake-destination {
          font-size: 0.875rem;
          color: #9ca3af;
          margin-bottom: 0.5rem;
        }

        .rake-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .status-indicator {
          padding: 0.2rem 0.5rem;
          border-radius: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .status-indicator.ready { background: #00d9a320; color: #00d9a3; }
        .status-indicator.forming { background: #ff950020; color: #ff9500; }

        /* Main Content */
        .main-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .rake-header-card {
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1.5rem;
        }

        .rake-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .rake-title h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
        }

        .rake-header-meta {
          display: flex;
          gap: 0.75rem;
        }

        .status-badge, .ai-confidence-badge {
          padding: 0.5rem 0.75rem;
          border-radius: 0.375rem;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .ai-confidence-badge {
          background: rgba(255, 107, 53, 0.2);
          color: #ff8c42;
          border: 1px solid rgba(255, 107, 53, 0.3);
        }

        .rake-meta-info {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .meta-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .meta-label {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .meta-value {
          font-weight: 600;
          color: #ffffff;
        }

        /* Visualization */
        .visualization-section {
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1.5rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .legend {
          display: flex;
          gap: 1rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #e5e7eb;
        }

        .color-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .color-dot.loaded { background: #00d9a3; }
        .color-dot.loading { background: #ff9500; }
        .color-dot.empty { background: #9ca3af; }

        .rake-visualization {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          overflow-x: auto;
          padding: 1rem 0;
        }

        .locomotive {
          display: flex;
          align-items: center;
        }

        .locomotive-front {
          width: 20px;
          height: 40px;
          background: #ff6b35;
          border-radius: 8px 0 0 8px;
        }

        .locomotive-body {
          width: 60px;
          height: 50px;
          background: #e55a2b;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 0.75rem;
        }

        .wagons-sequence {
          display: flex;
          gap: 0.5rem;
        }

        .wagon-item {
          width: 100px;
          background: #1e2433;
          border: 1px solid #4b5563;
          border-left: 4px solid;
          border-radius: 0.375rem;
          padding: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }

        .wagon-item:hover {
          transform: translateY(-2px);
          border-color: #ff8c42;
        }

        .wagon-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .wagon-type-badge {
          padding: 0.2rem 0.5rem;
          border-radius: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: white;
        }

        .wagon-number {
          font-weight: 600;
          font-size: 0.875rem;
          margin-bottom: 0.25rem;
          color: #ffffff;
        }

        .wagon-position {
          font-size: 0.75rem;
          color: #9ca3af;
          margin-bottom: 0.5rem;
        }

        .wagon-load-info {
          font-size: 0.875rem;
          margin-bottom: 0.5rem;
        }

        .load-value {
          font-weight: 600;
          color: #ff6b35;
        }

        .load-capacity {
          color: #9ca3af;
        }

        .wagon-customer {
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .priority-indicator {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        /* Route Section */
        .route-section {
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1.5rem;
        }

        .route-visualization {
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          padding: 1rem 0;
        }

        .route-stop {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
          position: relative;
        }

        .stop-marker {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .stop-info {
          text-align: center;
        }

        .stop-name {
          font-weight: 600;
          font-size: 0.875rem;
          color: #ffffff;
        }

        .stop-time {
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .route-connector {
          position: absolute;
          top: 0.75rem;
          right: -50%;
          width: 100%;
          height: 2px;
          background: #4b5563;
          z-index: -1;
        }

        /* Summary Section */
        .summary-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .summary-card {
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1.5rem;
        }

        .summary-card h4 {
          margin-bottom: 1rem;
          font-size: 1.125rem;
          font-weight: 600;
          color: #ffffff;
        }

        .customers-distribution {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .distribution-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .dist-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .dist-name {
          font-weight: 600;
          color: #ffffff;
        }

        .dist-count {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .dist-bar {
          width: 100%;
          height: 8px;
          background: #4b5563;
          border-radius: 4px;
          overflow: hidden;
        }

        .dist-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        .materials-summary {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .material-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0;
          border-bottom: 1px solid #4b5563;
        }

        .material-item:last-child {
          border-bottom: none;
        }

        .material-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .material-name {
          font-weight: 600;
          color: #ffffff;
        }

        .material-tons {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .material-percentage {
          font-weight: 600;
          color: #ff6b35;
        }

        /* Actions */
        .actions-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1.5rem;
        }

        .action-group {
          display: flex;
          gap: 0.75rem;
        }

        /* Dispatch Plan */
        .dispatch-plan-section {
          background: rgba(30, 36, 51, 0.6);
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          padding: 1.5rem;
        }

        .plan-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .plan-summary-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .summary-card-large {
          background: #1e2433;
          border: 1px solid #4b5563;
          border-radius: 0.5rem;
          padding: 1.5rem;
          text-align: center;
        }

        .summary-value {
          font-size: 2rem;
          font-weight: 700;
          color: #ff6b35;
          margin-bottom: 0.5rem;
        }

        .summary-label {
          font-size: 0.875rem;
          color: #9ca3af;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .dispatch-table {
          width: 100%;
          border-collapse: collapse;
        }

        .dispatch-table th,
        .dispatch-table td {
          padding: 0.75rem;
          text-align: left;
          border-bottom: 1px solid #4b5563;
        }

        .dispatch-table th {
          font-size: 0.75rem;
          color: #9ca3af;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .priority-badge,
        .status-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .priority-badge.high { background: #ff6b35; color: white; }
        .priority-badge.medium { background: #ff9500; color: white; }
        .priority-badge.low { background: #00d9a3; color: white; }
        .status-badge.ready { background: #00d9a3; color: white; }
        .status-badge.forming { background: #ff9500; color: white; }

        .route-preview {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(26, 31, 46, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-content {
          background: #1e2433;
          border: 1px solid #2d3748;
          border-radius: 0.5rem;
          max-width: 600px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #4b5563;
        }

        .modal-header h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #ffffff;
        }

        .close-btn {
          background: none;
          border: none;
          color: #9ca3af;
          font-size: 1.5rem;
          cursor: pointer;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .close-btn:hover {
          color: #e5e7eb;
        }

        .modal-body {
          padding: 1.5rem;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .detail-group h4 {
          margin-bottom: 1rem;
          font-size: 1.125rem;
          font-weight: 600;
          color: #ffffff;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0;
          border-bottom: 1px solid #4b5563;
        }

        .detail-item:last-child {
          border-bottom: none;
        }

        .detail-item label {
          font-weight: 500;
          color: #9ca3af;
        }

        .detail-item span {
          color: #e5e7eb;
        }

        .action-buttons {
          display: flex;
          gap: 0.75rem;
        }

        /* Override Modal Specific Styles */
        .wagon-summary-card {
          background: rgba(30, 36, 51, 0.8);
          border: 1px solid #4b5563;
          border-radius: 0.5rem;
          padding: 1rem;
          margin: 1rem 0;
        }

        .wagon-details {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          font-size: 0.875rem;
          color: #9ca3af;
          margin-top: 0.5rem;
        }

        .override-impact {
          background: rgba(255, 107, 53, 0.1);
          border: 1px solid #ff6b35;
          border-radius: 0.5rem;
          padding: 1rem;
          margin: 1rem 0;
        }

        .override-impact h4 {
          margin-bottom: 0.75rem;
          font-size: 1rem;
          font-weight: 600;
          color: #ffffff;
        }

        .impact-items {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .impact-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .impact-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .impact-text {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        /* Form Elements */
        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          font-size: 0.875rem;
          color: #e5e7eb;
        }

        .form-select,
        .form-textarea {
          width: 100%;
          padding: 0.5rem 0.75rem;
          background: #1e2433;
          border: 1px solid #4b5563;
          border-radius: 0.375rem;
          color: #e5e7eb;
          font-size: 0.875rem;
        }

        .form-textarea {
          resize: vertical;
        }

        .modal-actions {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .layout-grid {
            grid-template-columns: 1fr;
          }
          
          .plan-summary-cards {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            gap: 1rem;
          }
          
          .header-stats {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .navigation-tabs {
            flex-direction: column;
          }
          
          .controls-bar {
            flex-direction: column;
            gap: 1rem;
          }
          
          .control-actions {
            flex-direction: column;
          }
          
          .summary-section {
            grid-template-columns: 1fr;
          }
          
          .rake-meta-info {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}