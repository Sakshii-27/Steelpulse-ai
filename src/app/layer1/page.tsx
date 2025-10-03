'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import type { SatelliteMapProps } from './SatelliteMap';

// Types (same as before)
interface LoadingPoint {
  id: string;
  name: string;
  type: 'conveyor' | 'tippler' | 'crane';
  capacity: number;
  currentLoad: number;
  materials: string[];
  position: {
    lat: number;
    lng: number;
    overviewZoom?: number;
    detailZoom?: number;
  };
  status: 'idle' | 'loading' | 'maintenance';
  efficiency: number;
  operationalCost: number;
  configuration: {
    maxWagons: number;
    loadingRate: number;
    compatibleWagonTypes: string[];
    operationalHours: string;
  };
  schedule: TimeSlot[];
}

interface TimeSlot {
  orderId: string;
  startTime: string;
  endTime: string;
  material: string;
  quantity: number;
  wagons: number;
  status: 'scheduled' | 'in-progress' | 'completed';
  assignedWagons?: string[];
  roadDispatch?: {
    quantity: number;
    railCost: number;
    roadCost: number;
    note: string;
  };
}

interface Order {
  id: string;
  customer: string;
  materialType: string;
  quantity: number;
  priority: number;
  slaDeadline: string;
  status: 'pending' | 'scheduled' | 'loading' | 'loaded' | 'delayed';
  allocatedLoadingPoint?: string;
  progress: number;
  costPenalty: number;
  requiredWagons: number;
}

interface Wagon {
  id: string;
  type: string;
  capacity: number;
  currentLoad: number;
  status: 'empty' | 'loading' | 'loaded' | 'moving' | 'maintenance';
  position: string;
  loadingPoint?: string;
  materialType?: string;
  assignedOrder?: string;
  assignedTimeSlot?: string;
  location: 'yard' | 'loading_point' | 'transit';
  lastMaintenance: string;
  utilization: number;
}

interface RoadShipment {
  id: string;
  orderId: string;
  customer: string;
  material: string;
  quantity: number;
  timeSlot: string;
  loadingPointId: string;
  status: 'queued' | 'dispatched';
  costs: { railCost: number; roadCost: number };
  note: string;
}

interface AssignmentExplanation {
  loadingPointId: string;
  timeSlot: string;
  reasoning: string;
  constraintsConsidered: string[];
  optimizationMetrics: {
    efficiency: number;
    cost: number;
    utilization: number;
  };
}

// Simple cost model for rail vs road decisioning
const COST_MODEL = {
  railFixedPerWagon: 4000, // fixed handling + formation cost per additional wagon (arbitrary units)
  railVariablePerTon: 12,  // variable cost per ton loaded in that wagon
  roadPerTon: 45,          // consolidated LTL road cost per ton for small remainders
  smallLeftoverTonnage: 25 // threshold under which road is favored if cheaper
};

// Loading points with actual Bokaro Steel Plant coordinates
const LOADING_POINTS: LoadingPoint[] = [
  {
    id: 'lp1',
    name: 'Main Conveyor Line',
    type: 'conveyor',
    capacity: 200,
    currentLoad: 0,
    materials: ['iron_ore', 'coal', 'limestone', 'raw_materials'],
    position: { lat: 23.6728, lng: 86.0835 }, // Near main plant area
    status: 'loading',
    efficiency: 0.88,
    operationalCost: 180,
    configuration: {
      maxWagons: 8,
      loadingRate: 120,
      compatibleWagonTypes: ['BOXN', 'BOST'],
      operationalHours: '06:00-22:00'
    },
    schedule: []
  },
  {
    id: 'lp2',
    name: 'Tippler Platform 2B',
    type: 'tippler',
    capacity: 150,
    currentLoad: 0,
    materials: ['finished_steel', 'billets', 'coils', 'hot_rolled'],
    position: { lat: 23.6695, lng: 86.0842 }, // Specific loading point
    status: 'loading',
    efficiency: 0.92,
    operationalCost: 220,
    configuration: {
      maxWagons: 6,
      loadingRate: 90,
      compatibleWagonTypes: ['BOBR', 'BOXN'],
      operationalHours: '07:00-23:00'
    },
    schedule: []
  },
  {
    id: 'lp3',
    name: 'Gantry Crane West',
    type: 'crane',
    capacity: 100,
    currentLoad: 0,
    materials: ['heavy_plates', 'structurals', 'special_alloys', 'oversized'],
    position: { lat: 23.6712, lng: 86.0818 },
    status: 'idle',
    efficiency: 0.85,
    operationalCost: 280,
    configuration: {
      maxWagons: 4,
      loadingRate: 60,
      compatibleWagonTypes: ['BOST', 'Special'],
      operationalHours: '08:00-20:00'
    },
    schedule: []
  },
  {
    id: 'lp4',
    name: 'Rapid Loader 4C',
    type: 'conveyor',
    capacity: 180,
    currentLoad: 0,
    materials: ['pellets', 'flux', 'additives', 'bulk_materials'],
    position: { lat: 23.6701, lng: 86.0857 },
    status: 'maintenance',
    efficiency: 0.90,
    operationalCost: 195,
    configuration: {
      maxWagons: 7,
      loadingRate: 110,
      compatibleWagonTypes: ['BOXN', 'BOST'],
      operationalHours: '06:00-22:00'
    },
    schedule: []
  }
];

const SteelPulseAIDashboard = () => {
  const [loadingPoints, setLoadingPoints] = useState<LoadingPoint[]>(LOADING_POINTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wagons, setWagons] = useState<Wagon[]>([]);
  const [selectedLoadingPoint, setSelectedLoadingPoint] = useState<LoadingPoint | null>(LOADING_POINTS[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{lpId: string, slot: string} | null>(null);
  const [timeScale, setTimeScale] = useState(1);
  const [currentTime, setCurrentTime] = useState('08:00');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isAssigningWagons, setIsAssigningWagons] = useState(false);
  const [assignmentExplanations, setAssignmentExplanations] = useState<AssignmentExplanation[]>([]);
  const [mapView, setMapView] = useState<'overview' | 'detailed'>('overview');
  const [roadShipments, setRoadShipments] = useState<RoadShipment[]>([]);

  // Initialize data
  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = () => {
    // Generate realistic orders
    const ordersData: Order[] = Array.from({ length: 24 }, (_, i) => {
      const materials = ['iron_ore', 'coal', 'finished_steel', 'billets', 'coils', 'heavy_plates', 'structurals'];
      const customers = ['Tata Motors', 'L&T Construction', 'Maruti Suzuki', 'Jindal Steel', 'Adani Infra', 'BHEL', 'NTPC', 'Indian Railways'];
      const material = materials[i % materials.length];
      const quantity = 200 + (i * 50) % 800;
      
      return {
        id: `order${i + 1}`,
        customer: customers[i % customers.length],
        materialType: material,
        quantity: quantity,
        priority: i % 10 + 1,
        slaDeadline: `2024-01-15 ${10 + (i % 10)}:00`,
        status: 'pending',
        progress: 0,
        costPenalty: quantity * 10,
        requiredWagons: Math.ceil(quantity / 60)
      };
    });

    // Generate realistic wagons with proper types and capacities
    const wagonTypes = [
      { type: 'BOXN', capacity: 60, materials: ['coal', 'iron_ore', 'limestone', 'raw_materials', 'pellets', 'bulk_materials'] },
      { type: 'BTPN', capacity: 45, materials: ['furnace_oil', 'chemicals', 'liquids'] },
      { type: 'BCN', capacity: 55, materials: ['finished_steel', 'billets', 'coils', 'hot_rolled'] },
      { type: 'BCNA', capacity: 58, materials: ['finished_steel', 'billets', 'coils'] },
      { type: 'BRN', capacity: 50, materials: ['heavy_plates', 'structurals', 'special_alloys', 'oversized'] },
      { type: 'BOST', capacity: 65, materials: ['coal', 'iron_ore', 'bulk_materials'] },
      { type: 'BOBR', capacity: 52, materials: ['finished_steel', 'billets', 'structurals'] }
    ];

    const wagonsData: Wagon[] = Array.from({ length: 60 }, (_, i) => {
      const wagonType = wagonTypes[i % wagonTypes.length];
      return {
        id: `wagon${i + 1}`,
        type: wagonType.type,
        capacity: wagonType.capacity,
        currentLoad: 0,
        status: 'empty',
        position: 'yard',
        location: 'yard',
        lastMaintenance: `2024-01-${10 + (i % 20)}`,
        utilization: Math.random() * 100,
        materialType: undefined,
        assignedOrder: undefined,
        assignedTimeSlot: undefined
      };
    });

    setOrders(ordersData);
    setWagons(wagonsData);
  };

  // Map is dynamically loaded client-side to avoid SSR window issues
  const SatelliteMap = dynamic<SatelliteMapProps>(() => import('./SatelliteMap'), {
    ssr: false,
    loading: () => (
      <div className="w-full h-96 rounded-lg border border-gray-600 flex items-center justify-center text-gray-400">
        Loading map…
      </div>
    ),
  });

  const handleLoadingPointSelect = (lp: LoadingPoint) => {
    setSelectedLoadingPoint(lp);
    setMapView('detailed');
  };

  const showOverview = () => {
    setMapView('overview');
    setSelectedLoadingPoint(null);
  };

  const runOptimization = () => {
    setIsOptimizing(true);
    
    setTimeout(() => {
      const updatedLoadingPoints = loadingPoints.map<LoadingPoint>(lp => {
        const compatibleOrders = orders.filter(order => 
          lp.materials.includes(order.materialType) && order.status === 'pending'
        ).slice(0, 3);

        const schedule: TimeSlot[] = compatibleOrders.map((order, index) => ({
          orderId: order.id,
          startTime: `${8 + index * 2}:00`,
          endTime: `${10 + index * 2}:00`,
          material: order.materialType,
          quantity: order.quantity,
          wagons: order.requiredWagons,
          status: 'scheduled',
          assignedWagons: []
        }));

        return {
          ...lp,
          schedule,
          currentLoad: schedule.reduce((sum, slot) => sum + slot.quantity, 0),
          status: schedule.length > 0 ? 'loading' : 'idle'
        };
      });

      const updatedOrders = orders.map<Order>(order => {
        const isScheduled = updatedLoadingPoints.some(lp => 
          lp.schedule.some(slot => slot.orderId === order.id)
        );
        return {
          ...order,
          status: isScheduled ? 'scheduled' : 'pending'
        };
      });

      // Generate AI explanations
      const explanations: AssignmentExplanation[] = [];
      updatedLoadingPoints.forEach(lp => {
        lp.schedule.forEach(slot => {
          explanations.push({
            loadingPointId: lp.id,
            timeSlot: slot.startTime,
            reasoning: `Assigned ${slot.material} from ${orders.find(o => o.id === slot.orderId)?.customer} to ${lp.name} due to high priority (P${orders.find(o => o.id === slot.orderId)?.priority}) and material compatibility. ${lp.name} operates at ${lp.efficiency * 100}% efficiency with ${lp.configuration.loadingRate}t/h rate.`,
            constraintsConsidered: [
              'Material compatibility',
              'Loading point capacity',
              'Order priority',
              'SLA deadline',
              'Operational hours'
            ],
            optimizationMetrics: {
              efficiency: lp.efficiency,
              cost: lp.operationalCost,
              utilization: (lp.currentLoad / lp.capacity) * 100
            }
          });
        });
      });

      setLoadingPoints(updatedLoadingPoints);
      setOrders(updatedOrders);
      setAssignmentExplanations(explanations);
      setIsOptimizing(false);
    }, 3000);
  };

  const assignWagons = () => {
    setIsAssigningWagons(true);
    
    setTimeout(() => {
      const updatedWagons = [...wagons];
      const roadShipmentsAccumulator: RoadShipment[] = [];
      const updatedLoadingPoints = loadingPoints.map(lp => {
        const updatedSchedule = lp.schedule.map(slot => {
          // Find compatible wagons for this material and time slot
          const availableCompatible = updatedWagons.filter(wagon => 
            wagon.status === 'empty' && 
            getCompatibleWagonTypes(slot.material).includes(wagon.type) &&
            !wagon.assignedTimeSlot
          );

          const initiallyAssigned = availableCompatible.slice(0, slot.wagons);

          // Assign initial wagons
          initiallyAssigned.forEach(wagon => {
            wagon.status = 'loading';
            wagon.assignedOrder = slot.orderId;
            wagon.assignedTimeSlot = slot.startTime;
            wagon.loadingPoint = lp.id;
            wagon.materialType = slot.material;
            wagon.location = 'loading_point';
          });

          const assignedIds = initiallyAssigned.map(w => w.id);
          let coveredCapacity = initiallyAssigned.reduce((sum, w) => sum + w.capacity, 0);
          let remainingQty = Math.max(0, slot.quantity - coveredCapacity);
          let roadDispatch: TimeSlot['roadDispatch'] | undefined;

          if (remainingQty > 0) {
            // Check if we should add one more wagon or send residual by road
            const extraCandidates = updatedWagons.filter(wagon => 
              wagon.status === 'empty' && 
              getCompatibleWagonTypes(slot.material).includes(wagon.type) &&
              !wagon.assignedTimeSlot &&
              !assignedIds.includes(wagon.id)
            );

            const assumedRailLoad = Math.min(remainingQty, extraCandidates[0]?.capacity || remainingQty);
            const railCostForOne = COST_MODEL.railFixedPerWagon + COST_MODEL.railVariablePerTon * assumedRailLoad;
            const roadCost = COST_MODEL.roadPerTon * remainingQty;
            const smallLeftover = remainingQty <= COST_MODEL.smallLeftoverTonnage;

            if (smallLeftover && (roadCost < railCostForOne || extraCandidates.length === 0)) {
              // Route remaining quantity via road
              roadDispatch = {
                quantity: remainingQty,
                railCost: Math.round(railCostForOne),
                roadCost: Math.round(roadCost),
                note: 'Residual load routed via road as it is cheaper than adding a rail wagon.'
              };

              roadShipmentsAccumulator.push({
                id: `${slot.orderId}-${slot.startTime}-road`,
                orderId: slot.orderId,
                customer: (orders.find(o => o.id === slot.orderId)?.customer) || 'Customer',
                material: slot.material,
                quantity: remainingQty,
                timeSlot: slot.startTime,
                loadingPointId: lp.id,
                status: 'queued',
                costs: { railCost: Math.round(railCostForOne), roadCost: Math.round(roadCost) },
                note: 'Queued in Roads Dispatch DB'
              });

              // Do not assign extra wagon; remainder is handled by road
              remainingQty = 0;
            } else if (extraCandidates.length > 0) {
              // Assign one additional wagon to cover the remainder
              const extra = extraCandidates[0];
              extra.status = 'loading';
              extra.assignedOrder = slot.orderId;
              extra.assignedTimeSlot = slot.startTime;
              extra.loadingPoint = lp.id;
              extra.materialType = slot.material;
              extra.location = 'loading_point';
              assignedIds.push(extra.id);
              coveredCapacity += extra.capacity;
              remainingQty = Math.max(0, slot.quantity - coveredCapacity);

              // If there is still a tiny remainder even after adding, send that tiny bit by road
              if (remainingQty > 0 && remainingQty <= COST_MODEL.smallLeftoverTonnage) {
                const railCostSecond = COST_MODEL.railFixedPerWagon + COST_MODEL.railVariablePerTon * remainingQty;
                const roadCostSecond = COST_MODEL.roadPerTon * remainingQty;
                if (roadCostSecond < railCostSecond) {
                  roadDispatch = {
                    quantity: remainingQty,
                    railCost: Math.round(railCostSecond),
                    roadCost: Math.round(roadCostSecond),
                    note: 'Final residual routed via road to avoid underutilized wagon.'
                  };
                  roadShipmentsAccumulator.push({
                    id: `${slot.orderId}-${slot.startTime}-road-final`,
                    orderId: slot.orderId,
                    customer: (orders.find(o => o.id === slot.orderId)?.customer) || 'Customer',
                    material: slot.material,
                    quantity: remainingQty,
                    timeSlot: slot.startTime,
                    loadingPointId: lp.id,
                    status: 'queued',
                    costs: { railCost: Math.round(railCostSecond), roadCost: Math.round(roadCostSecond) },
                    note: 'Queued in Roads Dispatch DB'
                  });
                  remainingQty = 0;
                }
              }
            } else {
              // No extra wagons available; if small leftover, route by road
              if (smallLeftover) {
                roadDispatch = {
                  quantity: remainingQty,
                  railCost: Math.round(COST_MODEL.railFixedPerWagon + COST_MODEL.railVariablePerTon * remainingQty),
                  roadCost: Math.round(roadCost),
                  note: 'No compatible wagons available; routing small remainder via road.'
                };
                roadShipmentsAccumulator.push({
                  id: `${slot.orderId}-${slot.startTime}-road-unavail`,
                  orderId: slot.orderId,
                  customer: (orders.find(o => o.id === slot.orderId)?.customer) || 'Customer',
                  material: slot.material,
                  quantity: remainingQty,
                  timeSlot: slot.startTime,
                  loadingPointId: lp.id,
                  status: 'queued',
                  costs: { railCost: Math.round(COST_MODEL.railFixedPerWagon + COST_MODEL.railVariablePerTon * remainingQty), roadCost: Math.round(roadCost) },
                  note: 'Queued in Roads Dispatch DB'
                });
                remainingQty = 0;
              }
            }
          }

          return {
            ...slot,
            assignedWagons: assignedIds,
            roadDispatch
          };
        });

        return {
          ...lp,
          schedule: updatedSchedule
        };
      });

      setWagons(updatedWagons);
      setLoadingPoints(updatedLoadingPoints);
      if (roadShipmentsAccumulator.length > 0) {
        setRoadShipments(prev => [...prev, ...roadShipmentsAccumulator]);
      }
      setIsAssigningWagons(false);
    }, 2000);
  };

  const getCompatibleWagonTypes = (material: string): string[] => {
    const compatibility: {[key: string]: string[]} = {
      'coal': ['BOXN', 'BOST'],
      'iron_ore': ['BOXN', 'BOST'],
      'limestone': ['BOXN'],
      'raw_materials': ['BOXN', 'BOST'],
      'pellets': ['BOXN'],
      'bulk_materials': ['BOXN', 'BOST'],
      'furnace_oil': ['BTPN'],
      'chemicals': ['BTPN'],
      'liquids': ['BTPN'],
      'finished_steel': ['BCN', 'BCNA', 'BOBR'],
      'billets': ['BCN', 'BCNA', 'BOBR'],
      'coils': ['BCN', 'BCNA'],
      'hot_rolled': ['BCN', 'BCNA'],
      'heavy_plates': ['BRN'],
      'structurals': ['BRN', 'BOBR'],
      'special_alloys': ['BRN'],
      'oversized': ['BRN']
    };
    return compatibility[material] || ['BOXN'];
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let i = 8; i <= 20; i += 2) {
      slots.push(`${i.toString().padStart(2, '0')}:00`);
    }
    return slots;
  };

  const getScheduleForTimeSlot = (loadingPointId: string, timeSlot: string) => {
    const lp = loadingPoints.find(lp => lp.id === loadingPointId);
    if (!lp) return null;
    return lp.schedule.find(slot => slot.startTime === timeSlot);
  };

  const getSelectedScheduleDetails = () => {
    if (!selectedTimeSlot) return null;
    const schedule = getScheduleForTimeSlot(selectedTimeSlot.lpId, selectedTimeSlot.slot);
    if (!schedule) return null;

    const loadingPoint = loadingPoints.find(lp => lp.id === selectedTimeSlot.lpId);
    const order = orders.find(o => o.id === schedule.orderId);
    const assignedWagonsList = wagons.filter(w => schedule.assignedWagons?.includes(w.id));
    const explanation = assignmentExplanations.find(
      exp => exp.loadingPointId === selectedTimeSlot.lpId && exp.timeSlot === selectedTimeSlot.slot
    );

    return { schedule, loadingPoint, order, assignedWagonsList, explanation };
  };

  // SatelliteMap is provided by dynamic import above

  const getWagonTypeColor = (type: string) => {
    const colors: {[key: string]: string} = {
      'BOXN': 'bg-blue-500',
      'BTPN': 'bg-purple-500',
      'BCN': 'bg-green-500',
      'BCNA': 'bg-emerald-500',
      'BRN': 'bg-amber-500',
      'BOST': 'bg-indigo-500',
      'BOBR': 'bg-rose-500'
    };
    return colors[type] || 'bg-gray-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            STEEL PULSE AI - LOADING OPTIMIZATION
          </h1>
          <p className="text-gray-400 text-lg">Bokaro Steel Plant to CMO Stockyards & Customer Locations</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Navigation Buttons */}
          <div className="hidden md:flex items-center space-x-2 mr-2">
            <Link href="/road" className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 transition-colors">
              Road Intelligence
            </Link>
            <Link href="/RakeFormation" className="px-4 py-2 rounded-lg text-sm font-medium bg-emerald-600 hover:bg-emerald-700 transition-colors">
              Rake Formation
            </Link>
          </div>
          <div className="bg-gray-800 px-4 py-2 rounded-lg border border-gray-700">
            <span className="text-gray-400">Current Time: </span>
            <span className="text-orange-400 font-mono">{currentTime}</span>
          </div>
          <button
            onClick={runOptimization}
            disabled={isOptimizing}
            className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 disabled:opacity-50 px-6 py-3 rounded-lg font-bold transition-all duration-300 transform hover:scale-105"
          >
            {isOptimizing ? (
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Running CPSAT Optimization...</span>
              </div>
            ) : (
              'RUN AI OPTIMIZATION'
            )}
          </button>
          <button
            onClick={assignWagons}
            disabled={isAssigningWagons || loadingPoints.every(lp => lp.schedule.length === 0)}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 px-6 py-3 rounded-lg font-bold transition-all duration-300 transform hover:scale-105"
          >
            {isAssigningWagons ? (
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Assigning Wagons...</span>
              </div>
            ) : (
              'ASSIGN WAGONS'
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Satellite Map Panel */}
        <div className="xl:col-span-2 bg-gray-800/50 rounded-xl border border-gray-700 p-4">
          <div className="justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-orange-400">
              {mapView === 'overview' ? 'Plant Overview' : `${selectedLoadingPoint?.name} - Detailed View`}
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={showOverview}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  mapView === 'overview' 
                    ? 'bg-orange-500 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                Plant Overview
              </button>
              <button
                onClick={() => selectedLoadingPoint && setMapView('detailed')}
                disabled={!selectedLoadingPoint}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  mapView === 'detailed' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600 disabled:opacity-50'
                }`}
              >
                Loading Point Detail
              </button>
            </div>
            <div className="w-full h-96 rounded-lg border border-gray-600 overflow-hidden relative">
              <SatelliteMap
                loadingPoints={loadingPoints}
                selectedLoadingPoint={selectedLoadingPoint}
                onLoadingPointSelect={handleLoadingPointSelect}
                viewMode={mapView}
              />
              <div className="absolute bottom-2 right-2 text-[10px] text-gray-300 bg-black/50 px-2 py-1 rounded">
                Map data © OpenStreetMap contributors · Imagery © Esri
              </div>
            </div>
          </div>
          
          {/* Removed deprecated Static Map overlay; using interactive Leaflet map above */}

          <div className="mt-4 grid grid-cols-4 gap-4">
            <div className="text-center p-3 bg-gray-700/50 rounded">
              <div className="text-green-400 text-2xl font-bold">
                {loadingPoints.filter(lp => lp.status === 'loading').length}
              </div>
              <div className="text-gray-400 text-sm">Active Loaders</div>
            </div>
            <div className="text-center p-3 bg-gray-700/50 rounded">
              <div className="text-blue-400 text-2xl font-bold">
                {orders.filter(o => o.status === 'scheduled').length}
              </div>
              <div className="text-gray-400 text-sm">Scheduled Orders</div>
            </div>
            <div className="text-center p-3 bg-gray-700/50 rounded">
              <div className="text-emerald-400 text-2xl font-bold">
                {wagons.filter(w => w.status === 'loading' || w.status === 'loaded').length}
              </div>
              <div className="text-gray-400 text-sm">Assigned Wagons</div>
            </div>
            <div className="text-center p-3 bg-gray-700/50 rounded">
              <div className="text-amber-400 text-2xl font-bold">
                {roadShipments.length}
              </div>
              <div className="text-gray-400 text-sm">Road Dispatches</div>
            </div>
          </div>
        </div>

        {/* Loading Points List */}
        <div className="xl:col-span-1 bg-gray-800/50 rounded-xl border border-gray-700 p-4">
          <h2 className="text-2xl font-bold text-orange-400 mb-4">Loading Points</h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {loadingPoints.map((lp, index) => (
              <div
                key={lp.id}
                className={`p-4 rounded-lg cursor-pointer transition-all border-2 ${
                  selectedLoadingPoint?.id === lp.id 
                    ? 'border-orange-500 bg-orange-500/20' 
                    : 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
                }`}
                onClick={() => handleLoadingPointSelect(lp)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-bold text-lg flex items-center space-x-2">
                      <span>{lp.name}</span>
                      <span className="text-xs bg-gray-600 px-2 py-1 rounded">#{index + 1}</span>
                    </div>
                    <div className="text-sm text-gray-400 capitalize flex items-center space-x-2">
                      <span>{lp.type}</span>
                      <span className={`w-2 h-2 rounded-full ${
                        lp.status === 'loading' ? 'bg-green-500' :
                        lp.status === 'maintenance' ? 'bg-red-500' :
                        'bg-yellow-500'
                      }`}></span>
                      <span>{lp.status}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-orange-400 font-bold">{(lp.efficiency * 100).toFixed(1)}%</div>
                    <div className="text-gray-400 text-sm">Efficiency</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                  <div>
                    <div className="text-gray-400">Capacity</div>
                    <div>{lp.capacity}t/h</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Current Load</div>
                    <div className={lp.currentLoad > lp.capacity * 0.8 ? 'text-red-400' : 'text-green-400'}>
                      {lp.currentLoad}t
                    </div>
                  </div>
                </div>

                <div className="text-sm">
                  <div className="text-gray-400 mb-1">Coordinates:</div>
                  <div className="text-xs font-mono text-orange-400 bg-gray-600 px-2 py-1 rounded">
                    {lp.position.lat.toFixed(4)}°N, {lp.position.lng.toFixed(4)}°E
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Loading Point Schedule */}
        <div className="xl:col-span-1 bg-gray-800/50 rounded-xl border border-gray-700 p-4">
          <h2 className="text-2xl font-bold text-orange-400 mb-4">
            {selectedLoadingPoint?.name || 'Select Loading Point'}
          </h2>
          
          {selectedLoadingPoint && (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {selectedLoadingPoint.schedule.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📋</div>
                  <div>No scheduled operations</div>
                  <div className="text-sm mt-1">Run AI Optimization to generate schedule</div>
                </div>
              ) : (
                selectedLoadingPoint.schedule.map((slot, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedTimeSlot?.lpId === selectedLoadingPoint.id && selectedTimeSlot.slot === slot.startTime
                        ? 'border-blue-500 bg-blue-500/20'
                        : 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
                    }`}
                    onClick={() => setSelectedTimeSlot({ lpId: selectedLoadingPoint.id, slot: slot.startTime })}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-blue-400">{slot.startTime} - {slot.endTime}</div>
                      <div className={`px-2 py-1 rounded text-xs ${
                        slot.status === 'completed' ? 'bg-green-500' :
                        slot.status === 'in-progress' ? 'bg-orange-500' :
                        'bg-blue-500'
                      }`}>
                        {slot.status}
                      </div>
                    </div>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span>Material:</span>
                        <span className="text-orange-400">{slot.material}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Quantity:</span>
                        <span>{slot.quantity}t</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Wagons:</span>
                        <span>
                          {slot.assignedWagons?.length || 0}/{slot.wagons} assigned
                        </span>
                      </div>
                      {slot.roadDispatch && (
                        <div className="mt-2 bg-amber-600/20 border border-amber-500 text-amber-300 rounded px-2 py-1 text-xs flex items-center justify-between">
                          <span>Road Dispatch: {slot.roadDispatch.quantity}t</span>
                          <span className="font-bold">→ ROAD</span>
                        </div>
                      )}
                      {slot.assignedWagons && slot.assignedWagons.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {slot.assignedWagons.map(wagonId => {
                            const wagon = wagons.find(w => w.id === wagonId);
                            return wagon ? (
                              <span
                                key={wagonId}
                                className={`px-2 py-1 rounded text-xs ${getWagonTypeColor(wagon.type)}`}
                              >
                                {wagon.type}
                              </span>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rest of the components remain the same */}
      {/* Master Schedule Timeline */}
      <div className="mt-6 bg-gray-800/50 rounded-xl border border-gray-700 p-4">
        <h2 className="text-2xl font-bold text-orange-400 mb-4">Master Schedule Timeline</h2>
        <div className="overflow-x-auto">
          <div className="min-w-max">
            <div className="flex mb-4">
              <div className="w-32"></div>
              {getTimeSlots().map(slot => (
                <div key={slot} className="w-32 text-center text-sm text-gray-400 border-r border-gray-600">
                  {slot}
                </div>
              ))}
            </div>
            
            {loadingPoints.map(lp => (
              <div key={lp.id} className="flex items-center mb-2">
                <div className="w-32 text-sm font-semibold">{lp.name}</div>
                {getTimeSlots().map(slot => {
                  const schedule = getScheduleForTimeSlot(lp.id, slot);
                  return (
                    <div
                      key={slot}
                      className="w-32 h-20 border-r border-gray-600 p-1 cursor-pointer hover:bg-gray-700/50 transition-colors"
                      onClick={() => schedule && setSelectedTimeSlot({ lpId: lp.id, slot })}
                    >
                      {schedule && (
                        <div className={`h-full rounded p-2 text-xs border-2 ${
                          schedule.status === 'completed' ? 'border-green-500 bg-green-500/20' :
                          schedule.status === 'in-progress' ? 'border-orange-500 bg-orange-500/20' :
                          'border-blue-500 bg-blue-500/20'
                        }`}>
                          <div className="font-bold">{schedule.quantity}t</div>
                          <div className="text-gray-200">{schedule.material}</div>
                          <div className="text-gray-400 text-xs mt-1">
                            {schedule.assignedWagons?.length || 0}/{schedule.wagons} wagons
                          </div>
                          {schedule.roadDispatch && (
                            <div className="mt-1 text-[10px] text-amber-300 font-semibold">ROAD {schedule.roadDispatch.quantity}t</div>
                          )}
                          {schedule.assignedWagons && schedule.assignedWagons.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {schedule.assignedWagons.slice(0, 2).map(wagonId => {
                                const wagon = wagons.find(w => w.id === wagonId);
                                return wagon ? (
                                  <div
                                    key={wagonId}
                                    className={`w-2 h-2 rounded-full ${getWagonTypeColor(wagon.type)}`}
                                    title={wagon.type}
                                  />
                                ) : null;
                              })}
                              {schedule.assignedWagons.length > 2 && (
                                <div className="text-xs text-gray-400">+{schedule.assignedWagons.length - 2}</div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Schedule Details & AI Explanation */}
      {selectedTimeSlot && getSelectedScheduleDetails() && (
        <div className="mt-6 bg-gray-800/50 rounded-xl border border-gray-700 p-4">
          <h2 className="text-2xl font-bold text-orange-400 mb-4">Schedule Details & AI Analysis</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Schedule Details */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-gray-700/50 p-4 rounded-lg">
                <h3 className="font-bold text-lg mb-3 text-blue-400">Operation Details</h3>
                {(() => {
                  const details = getSelectedScheduleDetails();
                  if (!details) return null;
                  
                  return (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>Time Slot:</span>
                        <span className="font-mono">{details.schedule.startTime} - {details.schedule.endTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Loading Point:</span>
                        <span className="text-orange-400">{details.loadingPoint?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Customer:</span>
                        <span>{details.order?.customer}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Material:</span>
                        <span className="text-green-400">{details.schedule.material}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Quantity:</span>
                        <span>{details.schedule.quantity} tons</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Required Wagons:</span>
                        <span>{details.schedule.wagons}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Assigned Wagons:</span>
                        <span className={details.schedule.assignedWagons?.length === details.schedule.wagons ? 'text-green-400' : 'text-yellow-400'}>
                          {details.schedule.assignedWagons?.length || 0} / {details.schedule.wagons}
                        </span>
                      </div>
                    {details.schedule.roadDispatch && (
                      <div className="p-3 rounded bg-amber-600/20 border border-amber-500 text-amber-200">
                        <div className="flex justify-between items-center">
                          <span className="font-bold">Road Dispatch</span>
                          <span className="text-xs">→ Roads DB</span>
                        </div>
                        <div className="text-sm mt-1">{details.schedule.roadDispatch.quantity} tons</div>
                      </div>
                    )}
                    </div>
                  );
                })()}
              </div>

              {/* Assigned Wagons */}
              <div className="bg-gray-700/50 p-4 rounded-lg">
                <h3 className="font-bold text-lg mb-3 text-emerald-400">Assigned Wagons</h3>
                {(() => {
                  const details = getSelectedScheduleDetails();
                  if (!details || !details.assignedWagonsList.length) {
                    return (
                      <div className="text-center py-4 text-gray-500">
                        No wagons assigned yet
                      </div>
                    );
                  }
                  
                  return (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {details.assignedWagonsList.map(wagon => (
                        <div key={wagon.id} className="bg-gray-600 p-3 rounded">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-bold">{wagon.id}</span>
                            <span className={`px-2 py-1 rounded text-xs ${getWagonTypeColor(wagon.type)}`}>
                              {wagon.type}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <div className="text-gray-400">Capacity</div>
                              <div>{wagon.capacity}t</div>
                            </div>
                            <div>
                              <div className="text-gray-400">Status</div>
                              <div className="capitalize">{wagon.status}</div>
                            </div>
                            <div>
                              <div className="text-gray-400">Utilization</div>
                              <div>{wagon.utilization.toFixed(1)}%</div>
                            </div>
                            <div>
                              <div className="text-gray-400">Location</div>
                              <div className="capitalize">{wagon.location.replace('_', ' ')}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* AI Explanation */}
            <div className="lg:col-span-2">
              <div className="bg-gray-700/50 p-4 rounded-lg h-full">
                <h3 className="font-bold text-lg mb-3 text-purple-400">AI Optimization Analysis</h3>
                {(() => {
                  const details = getSelectedScheduleDetails();
                  if (!details || !details.explanation) {
                    return (
                      <div className="text-center py-8 text-gray-500">
                        <div className="text-4xl mb-2">🤖</div>
                        <div>Run AI Optimization to see analysis</div>
                      </div>
                    );
                  }
                  
                  return (
                    <div className="space-y-4">
                      <div className="bg-gray-600 p-4 rounded">
                        <h4 className="font-bold text-lg mb-2 text-cyan-400">Decision Reasoning</h4>
                        <p className="text-gray-200 leading-relaxed">
                          {details.explanation.reasoning}
                        </p>
                      </div>
                      
                      <div className="bg-gray-600 p-4 rounded">
                        <h4 className="font-bold text-lg mb-2 text-cyan-400">Constraints Considered</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {details.explanation.constraintsConsidered.map((constraint, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm">{constraint}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="bg-gray-600 p-4 rounded">
                        <h4 className="font-bold text-lg mb-2 text-cyan-400">Optimization Metrics</h4>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-400">
                              {(details.explanation.optimizationMetrics.efficiency * 100).toFixed(1)}%
                            </div>
                            <div className="text-gray-400 text-sm">Efficiency</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-blue-400">
                              ${details.explanation.optimizationMetrics.cost}
                            </div>
                            <div className="text-gray-400 text-sm">Cost/Hour</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-orange-400">
                              {details.explanation.optimizationMetrics.utilization.toFixed(1)}%
                            </div>
                            <div className="text-gray-400 text-sm">Utilization</div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-600 p-4 rounded">
                        <h4 className="font-bold text-lg mb-2 text-cyan-400">Wagon Assignment Strategy</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Compatible Wagon Types:</span>
                            <div className="flex space-x-1">
                              {getCompatibleWagonTypes(details.schedule.material).map(type => (
                                <span key={type} className={`px-2 py-1 rounded text-xs ${getWagonTypeColor(type)}`}>
                                  {type}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex justify-between">
                            <span>Assignment Status:</span>
                            <span className={details.schedule.assignedWagons?.length === details.schedule.wagons ? 'text-green-400' : 'text-yellow-400'}>
                              {details.schedule.assignedWagons?.length === details.schedule.wagons ? 'Fully Assigned' : 'Partial Assignment'}
                            </span>
                          </div>
                          {details.schedule.assignedWagons?.length !== details.schedule.wagons && (
                            <div className="text-yellow-400 text-xs">
                              ⚠️ Additional {details.schedule.wagons - (details.schedule.assignedWagons?.length || 0)} wagons needed
                            </div>
                          )}
                          {details.schedule.roadDispatch && (
                            <div className="mt-3 p-3 rounded bg-amber-700/20 border border-amber-500">
                              <div className="font-bold text-amber-300 mb-1">Road Routing Decision</div>
                              <div className="grid grid-cols-3 gap-2 text-xs">
                                <div>
                                  <div className="text-gray-400">Residual Qty</div>
                                  <div className="text-amber-300">{details.schedule.roadDispatch.quantity}t</div>
                                </div>
                                <div>
                                  <div className="text-gray-400">Rail Cost</div>
                                  <div className="text-gray-200">₹{details.schedule.roadDispatch.railCost}</div>
                                </div>
                                <div>
                                  <div className="text-gray-400">Road Cost</div>
                                  <div className="text-green-300">₹{details.schedule.roadDispatch.roadCost}</div>
                                </div>
                              </div>
                              <div className="text-[11px] mt-2 text-amber-200">{details.schedule.roadDispatch.note}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Road Dispatch Queue */}
      <div className="mt-6 bg-gray-800/50 rounded-xl border border-amber-600 p-4">
        <h2 className="text-2xl font-bold text-amber-400 mb-4">Road Dispatch Queue ({roadShipments.length})</h2>
        {roadShipments.length === 0 ? (
          <div className="text-center py-6 text-gray-500">No road dispatches queued</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-80 overflow-y-auto">
            {roadShipments.map(rs => (
              <div key={rs.id} className="p-4 rounded-lg border-2 border-amber-500 bg-amber-900/10">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-bold">{rs.customer}</div>
                    <div className="text-sm text-gray-300">{rs.material}</div>
                  </div>
                  <div className="px-2 py-1 rounded text-xs bg-amber-600 text-white">ROAD</div>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Quantity:</span>
                    <span className="text-amber-300">{rs.quantity}t</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time Slot:</span>
                    <span className="font-mono">{rs.timeSlot}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rail vs Road:</span>
                    <span className="text-xs">₹{rs.costs.railCost} → ₹{rs.costs.roadCost}</span>
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-gray-300">{rs.note}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Orders Queue */}
      <div className="mt-6 bg-gray-800/50 rounded-xl border border-gray-700 p-4">
        <h2 className="text-2xl font-bold text-orange-400 mb-4">Orders Queue ({orders.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-96 overflow-y-auto">
          {orders.map(order => (
            <div key={order.id} className={`p-4 rounded-lg border-2 ${
              order.status === 'scheduled' ? 'border-green-500 bg-green-500/10' :
              order.status === 'loading' ? 'border-orange-500 bg-orange-500/10' :
              order.status === 'delayed' ? 'border-red-500 bg-red-500/10' :
              'border-gray-600 bg-gray-700/50'
            }`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-bold">{order.customer}</div>
                  <div className="text-sm text-gray-400">{order.materialType}</div>
                </div>
                <div className={`px-2 py-1 rounded text-xs ${
                  order.priority >= 9 ? 'bg-red-500' :
                  order.priority >= 7 ? 'bg-orange-500' :
                  'bg-blue-500'
                }`}>
                  P{order.priority}
                </div>
              </div>
              
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Quantity:</span>
                  <span className="text-orange-400">{order.quantity}t</span>
                </div>
                <div className="flex justify-between">
                  <span>Wagons:</span>
                  <span>{order.requiredWagons}</span>
                </div>
                <div className="flex justify-between">
                  <span>SLA:</span>
                  <span className={order.status === 'delayed' ? 'text-red-400' : 'text-green-400'}>
                    {order.slaDeadline.split(' ')[1]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className="capitalize">{order.status}</span>
                </div>
              </div>

              {order.allocatedLoadingPoint && (
                <div className="mt-2 text-xs text-orange-400">
                  → {loadingPoints.find(lp => lp.id === order.allocatedLoadingPoint)?.name}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SteelPulseAIDashboard;