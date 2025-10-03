'use client';

import { useState, useEffect, useRef } from 'react';

// Fix for Leaflet SSR
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Dynamically import Leaflet components with no SSR
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);
const Polyline = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polyline),
  { ssr: false }
);
const Tooltip = dynamic(
  () => import('react-leaflet').then((mod) => mod.Tooltip),
  { ssr: false }
);

interface RoadOrder {
  id: string;
  orderNumber: string;
  customer: string;
  material: string;
  quantity: number;
  vehicleType: string;
  vehiclesCount: number;
  departure: {
    location: string;
    coordinates: [number, number];
    scheduledTime: string;
    actualTime?: string;
  };
  destination: {
    location: string;
    coordinates: [number, number];
    scheduledTime: string;
    estimatedTime?: string;
  };
  route: {
    coordinates: [number, number][];
    totalDistance: number;
    segments: RouteSegment[];
  };
  status: 'scheduled' | 'in-transit' | 'delayed' | 'completed';
  cost: {
    transport: number;
    loading: number;
    total: number;
  };
  delays: {
    predicted: number;
    actual?: number;
    reasons: string[];
  };
  aiInsights: {
    riskLevel: 'low' | 'medium' | 'high';
    optimizationSuggestions: string[];
    weatherImpact: string;
    trafficPredictions: TrafficPrediction[];
  };
  progress: number;
  currentLocation?: [number, number];
}

interface RouteSegment {
  from: string;
  to: string;
  distance: number;
  estimatedTime: number;
  riskFactors: string[];
  color: string;
}

interface TrafficPrediction {
  segment: string;
  congestionLevel: 'low' | 'medium' | 'high';
  delayMinutes: number;
  cause: string;
}

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon function
const createCustomIcon = (type: 'departure' | 'destination' | 'current') => {
  const colors = {
    departure: '#FF6B00',
    destination: '#00FF88', 
    current: '#00A8FF'
  };
  
  const symbols = {
    departure: '🚛',
    destination: '🏁',
    current: '📍'
  };

  return L.divIcon({
    html: `
      <div style="
        background-color: ${colors[type]};
        border: 3px solid white;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">
        ${symbols[type]}
      </div>
    `,
    className: 'custom-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });
};

const RoadTransportOrders = () => {
  const [orders, setOrders] = useState<RoadOrder[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<RoadOrder | null>(null);
  const [mapView, setMapView] = useState<'satellite' | 'standard'>('satellite');
  const [showPredictions, setShowPredictions] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Sample data for nearby road transport orders around Bokaro
  useEffect(() => {
    const sampleOrders: RoadOrder[] = [
      {
        id: 'road-001',
        orderNumber: 'RT-2024-001',
        customer: 'Tata Motors Jamshedpur',
        material: 'finished_steel',
        quantity: 45,
        vehicleType: '32-ton Truck',
        vehiclesCount: 2,
        departure: {
          location: 'Bokaro Steel Plant',
          coordinates: [23.672778, 86.083333],
          scheduledTime: '2024-01-15 08:00',
          actualTime: '2024-01-15 08:15'
        },
        destination: {
          location: 'Tata Motors Plant, Jamshedpur',
          coordinates: [22.8046, 86.2029],
          scheduledTime: '2024-01-15 14:00'
        },
        route: {
          coordinates: [
            [23.672778, 86.083333], // Bokaro
            [23.6500, 86.1500], // Chandrapura
            [23.6000, 86.2000], // Phusro
            [23.5500, 86.2500], // Kandra
            [23.5000, 86.3000], // Ghatshila
            [23.4000, 86.2500], // Jadugora
            [22.8046, 86.2029]  // Jamshedpur
          ],
          totalDistance: 125,
          segments: [
            {
              from: 'Bokaro',
              to: 'Chandrapura',
              distance: 15,
              estimatedTime: 25,
              riskFactors: ['City traffic', 'Railway crossing'],
              color: '#FF6B00'
            },
            {
              from: 'Chandrapura',
              to: 'Ghatshila',
              distance: 65,
              estimatedTime: 90,
              riskFactors: ['Mountain roads', 'Sharp curves'],
              color: '#FF8C42'
            },
            {
              from: 'Ghatshila',
              to: 'Jamshedpur',
              distance: 45,
              estimatedTime: 60,
              riskFactors: ['NH construction', 'Heavy mining traffic'],
              color: '#00FF88'
            }
          ]
        },
        status: 'in-transit',
        cost: {
          transport: 185000,
          loading: 45000,
          total: 230000
        },
        delays: {
          predicted: 30,
          actual: 15,
          reasons: ['Loading delay at plant', 'Morning fog']
        },
        aiInsights: {
          riskLevel: 'medium',
          optimizationSuggestions: [
            'Avoid NH-32 during peak hours (8-10 AM)',
            'Use bypass route via Jadugora mines',
            'Pre-clear security at plant entry'
          ],
          weatherImpact: 'Light fog expected in morning - 15 min delay possible',
          trafficPredictions: [
            {
              segment: 'Bokaro to Chandrapura',
              congestionLevel: 'high',
              delayMinutes: 15,
              cause: 'School hours traffic'
            },
            {
              segment: 'Ghatshila to Jamshedpur',
              congestionLevel: 'medium',
              delayMinutes: 10,
              cause: 'Mining truck convoy'
            }
          ]
        },
        progress: 65,
        currentLocation: [23.5000, 86.3000] // Ghatshila
      },
      {
        id: 'road-002',
        orderNumber: 'RT-2024-002',
        customer: 'Adani Power Plant, Patratu',
        material: 'coal',
        quantity: 80,
        vehicleType: '40-ton Truck',
        vehiclesCount: 3,
        departure: {
          location: 'Bokaro Steel Plant',
          coordinates: [23.672778, 86.083333],
          scheduledTime: '2024-01-15 06:00',
          actualTime: '2024-01-15 06:00'
        },
        destination: {
          location: 'Adani Power Plant, Patratu',
          coordinates: [23.6500, 85.3000],
          scheduledTime: '2024-01-15 10:30'
        },
        route: {
          coordinates: [
            [23.672778, 86.083333], // Bokaro
            [23.6500, 86.0000], // Sector 12
            [23.6300, 85.9000], // Kargali
            [23.6200, 85.8000], // Barkakana
            [23.6400, 85.5000], // Ramgarh
            [23.6500, 85.3000]  // Patratu
          ],
          totalDistance: 85,
          segments: [
            {
              from: 'Bokaro',
              to: 'Barkakana',
              distance: 35,
              estimatedTime: 50,
              riskFactors: ['Industrial area traffic', 'Coal mines route'],
              color: '#FF6B00'
            },
            {
              from: 'Barkakana',
              to: 'Patratu',
              distance: 50,
              estimatedTime: 70,
              riskFactors: ['Power plant access road', 'Security checks'],
              color: '#00FF88'
            }
          ]
        },
        status: 'in-transit',
        cost: {
          transport: 165000,
          loading: 80000,
          total: 245000
        },
        delays: {
          predicted: 0,
          reasons: ['Clear route', 'Early morning departure']
        },
        aiInsights: {
          riskLevel: 'low',
          optimizationSuggestions: [
            'Current route optimal',
            'Maintain speed limits in industrial zones',
            'Coordinate with plant security for quick entry'
          ],
          weatherImpact: 'Clear conditions - optimal for transport',
          trafficPredictions: [
            {
              segment: 'Barkakana to Patratu',
              congestionLevel: 'low',
              delayMinutes: 5,
              cause: 'Routine security checks'
            }
          ]
        },
        progress: 80,
        currentLocation: [23.6300, 85.8000] // Near Barkakana
      },
      {
        id: 'road-003',
        orderNumber: 'RT-2024-003',
        customer: 'L&T Construction, Ranchi',
        material: 'structurals',
        quantity: 60,
        vehicleType: 'Flatbed Trailer',
        vehiclesCount: 2,
        departure: {
          location: 'Bokaro Steel Plant',
          coordinates: [23.672778, 86.083333],
          scheduledTime: '2024-01-15 09:00'
        },
        destination: {
          location: 'L&T Ranchi Metro Site',
          coordinates: [23.3441, 85.3096],
          scheduledTime: '2024-01-15 13:00'
        },
        route: {
          coordinates: [
            [23.672778, 86.083333], // Bokaro
            [23.6000, 86.0000], // Chas
            [23.5500, 85.8000], // Chandankiyari
            [23.5000, 85.6000], // Bokaro Thermal
            [23.4500, 85.5000], // Tupudana
            [23.4000, 85.4000], // Namkum
            [23.3441, 85.3096]  // Ranchi
          ],
          totalDistance: 110,
          segments: [
            {
              from: 'Bokaro',
              to: 'Chas',
              distance: 20,
              estimatedTime: 30,
              riskFactors: ['City traffic', 'Multiple intersections'],
              color: '#FF6B00'
            },
            {
              from: 'Chas',
              to: 'Ranchi',
              distance: 90,
              estimatedTime: 120,
              riskFactors: ['NH-20 construction', 'Oversized load restrictions'],
              color: '#FFA726'
            }
          ]
        },
        status: 'scheduled',
        cost: {
          transport: 195000,
          loading: 60000,
          total: 255000
        },
        delays: {
          predicted: 45,
          reasons: ['Oversized load restrictions', 'NH-20 road work']
        },
        aiInsights: {
          riskLevel: 'high',
          optimizationSuggestions: [
            'Depart at 7:00 AM to avoid traffic',
            'Use NH-33 alternative route via Ramgarh',
            'Coordinate with traffic police for oversized load'
          ],
          weatherImpact: 'Afternoon thunderstorms predicted - 30 min delay possible',
          trafficPredictions: [
            {
              segment: 'Bokaro to Chas',
              congestionLevel: 'high',
              delayMinutes: 20,
              cause: 'Morning office traffic'
            },
            {
              segment: 'NH-20 Section',
              congestionLevel: 'medium',
              delayMinutes: 25,
              cause: 'Ongoing road widening'
            }
          ]
        },
        progress: 0
      },
      {
        id: 'road-004',
        orderNumber: 'RT-2024-004',
        customer: 'Jindal Steel, Angul',
        material: 'billets',
        quantity: 55,
        vehicleType: '35-ton Truck',
        vehiclesCount: 2,
        departure: {
          location: 'Bokaro Steel Plant',
          coordinates: [23.672778, 86.083333],
          scheduledTime: '2024-01-15 07:30',
          actualTime: '2024-01-15 07:45'
        },
        destination: {
          location: 'Jindal Steel Plant, Angul',
          coordinates: [20.8500, 85.1000],
          scheduledTime: '2024-01-15 16:00'
        },
        route: {
          coordinates: [
            [23.672778, 86.083333], // Bokaro
            [23.4500, 86.0000], // Purulia
            [23.2000, 85.8000], // Jhalda
            [22.5000, 85.5000], // Chaibasa
            [21.8000, 85.3000], // Keonjhar
            [20.8500, 85.1000]  // Angul
          ],
          totalDistance: 320,
          segments: [
            {
              from: 'Bokaro',
              to: 'Purulia',
              distance: 40,
              estimatedTime: 60,
              riskFactors: ['State border crossing', 'Check posts'],
              color: '#FF6B00'
            },
            {
              from: 'Purulia',
              to: 'Angul',
              distance: 280,
              estimatedTime: 360,
              riskFactors: ['Mountain roads', 'Forest area', 'Long distance'],
              color: '#FF4444'
            }
          ]
        },
        status: 'in-transit',
        cost: {
          transport: 285000,
          loading: 55000,
          total: 340000
        },
        delays: {
          predicted: 60,
          actual: 15,
          reasons: ['Border documentation', 'Mountain road speed limits']
        },
        aiInsights: {
          riskLevel: 'high',
          optimizationSuggestions: [
            'Pre-clear border documentation online',
            'Travel in convoy for safety',
            'Schedule driver changes at Keonjhar'
          ],
          weatherImpact: 'Fog expected in mountain regions - 45 min delay possible',
          trafficPredictions: [
            {
              segment: 'Purulia to Chaibasa',
              congestionLevel: 'medium',
              delayMinutes: 30,
              cause: 'Mountain road speed limits'
            },
            {
              segment: 'Keonjhar to Angul',
              congestionLevel: 'low',
              delayMinutes: 15,
              cause: 'Industrial area traffic'
            }
          ]
        },
        progress: 35,
        currentLocation: [22.5000, 85.5000] // Chaibasa
      }
    ];

    setOrders(sampleOrders);
    setSelectedOrder(sampleOrders[0]);
  }, []);

  const getRouteColor = (status: string, riskLevel: string) => {
    if (status === 'delayed') return '#FF4444';
    if (riskLevel === 'high') return '#FF6B00';
    if (riskLevel === 'medium') return '#FFA726';
    return '#00FF88';
  };

  const MapComponent = () => {
    if (!isClient) {
      return (
        <div className="w-full h-96 bg-gray-800 flex items-center justify-center rounded-lg">
          <div className="text-white text-lg">Loading map...</div>
        </div>
      );
    }

    return (
      <MapContainer
        center={[23.672778, 86.083333]}
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          url={mapView === 'satellite' 
            ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          }
          attribution={mapView === 'satellite' 
            ? 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
            : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          }
        />

        {orders.map((order) => (
          <div key={order.id}>
            {/* Route Polyline */}
            <Polyline
              positions={order.route.coordinates}
              pathOptions={{
                color: getRouteColor(order.status, order.aiInsights.riskLevel),
                weight: 6,
                opacity: selectedOrder?.id === order.id ? 1 : 0.6,
                dashArray: order.status === 'scheduled' ? '10,10' : undefined
              }}
              eventHandlers={{
                click: () => setSelectedOrder(order),
              }}
            >
              <Tooltip 
                permanent={false}
                direction="top"
                opacity={1}
                className="custom-tooltip"
              >
                <div className="text-sm font-semibold min-w-48">
                  <div className="border-b border-gray-300 pb-1 mb-1">
                    <strong>{order.orderNumber}</strong>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                    <div>Customer:</div>
                    <div className="text-orange-400">{order.customer.split(',')[0]}</div>
                    
                    <div>Material:</div>
                    <div className="capitalize">{order.material.replace('_', ' ')}</div>
                    
                    <div>Distance:</div>
                    <div>{order.route.totalDistance} km</div>
                    
                    <div>Cost:</div>
                    <div className="text-green-400 font-bold">₹{(order.cost.total/1000).toFixed(0)}K</div>
                    
                    <div>Status:</div>
                    <div className={
                      order.status === 'in-transit' ? 'text-green-400' :
                      order.status === 'delayed' ? 'text-red-400' : 'text-yellow-400'
                    }>
                      {order.status}
                    </div>
                    
                    <div>Progress:</div>
                    <div>{order.progress}%</div>
                  </div>
                  {order.delays.predicted > 0 && (
                    <div className="mt-1 text-xs text-red-400 border-t border-gray-300 pt-1">
                      ⚠️ Predicted delay: +{order.delays.predicted}min
                    </div>
                  )}
                </div>
              </Tooltip>
            </Polyline>

            {/* Departure Marker */}
            <Marker position={order.departure.coordinates}
            icon={createCustomIcon('departure')}>
              <Popup>
                <div className="text-sm">
                  <strong>🚛 Departure Point</strong><br />
                  <strong>{order.departure.location}</strong><br />
                  Order: {order.orderNumber}<br />
                  Scheduled: {order.departure.scheduledTime.split(' ')[1]}<br />
                  {order.departure.actualTime && `Actual: ${order.departure.actualTime.split(' ')[1]}`}
                </div>
              </Popup>
            </Marker>

            {/* Destination Marker */}
            <Marker position={order.destination.coordinates} icon={createCustomIcon('destination')}>
              <Popup>
                <div className="text-sm">
                  <strong>🏁 Destination</strong><br />
                  <strong>{order.destination.location}</strong><br />
                  Customer: {order.customer}<br />
                  ETA: {order.destination.scheduledTime.split(' ')[1]}<br />
                  Distance: {order.route.totalDistance} km
                </div>
              </Popup>
            </Marker>

            {/* Current Location Marker */}
            {order.currentLocation && (
              <Marker position={order.currentLocation} icon={createCustomIcon('current')}>
                <Popup>
                  <div className="text-sm">
                    <strong>📍 Current Location</strong><br />
                    Order: {order.orderNumber}<br />
                    Progress: {order.progress}%<br />
                    Status: {order.status}<br />
                    Last Update: Recent
                  </div>
                </Popup>
              </Marker>
            )}
          </div>
        ))}
      </MapContainer>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Road Transport Intelligence
          </h1>
          <p className="text-gray-400 text-lg">Live tracking and AI optimization for nearby road logistics</p>
        </div>
        
        <div className="flex space-x-4">
          <button
            onClick={() => setMapView(mapView === 'satellite' ? 'standard' : 'satellite')}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors"
          >
            {mapView === 'satellite' ? '🗺️ Standard Map' : '🛰️ Satellite View'}
          </button>
          <button
            onClick={() => setShowPredictions(!showPredictions)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              showPredictions ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-800 hover:bg-gray-700'
            }`}
          >
            {showPredictions ? '🚦 Hide Traffic' : '🚦 Show Traffic'}
          </button>
        </div>
      </div>

      {/* Full Width Map */}
      <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 mb-6">
        <div className="h-160 rounded-lg overflow-hidden">
          <MapComponent />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Orders List */}
        <div className="xl:col-span-1 space-y-4">
          <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-4">
            <h2 className="text-xl font-bold text-orange-400 mb-4">Active Road Orders</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedOrder?.id === order.id
                      ? 'border-orange-500 bg-orange-500/20'
                      : 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
                  }`}
                  onClick={() => setSelectedOrder(order)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-bold text-white">{order.orderNumber}</div>
                      <div className="text-sm text-gray-400">{order.customer}</div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs ${
                      order.status === 'in-transit' ? 'bg-green-500' :
                      order.status === 'delayed' ? 'bg-red-500' :
                      'bg-yellow-500'
                    }`}>
                      {order.status}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                    <div>
                      <div className="text-gray-400">Material</div>
                      <div className="text-orange-400 capitalize">{order.material.replace('_', ' ')}</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Distance</div>
                      <div>{order.route.totalDistance} km</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">{order.vehiclesCount} x {order.vehicleType}</span>
                    <span className="text-green-400 font-bold">₹{(order.cost.total / 1000).toFixed(0)}K</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>Progress</span>
                      <span>{order.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          order.status === 'delayed' ? 'bg-red-500' : 'bg-orange-500'
                        }`}
                        style={{ width: `${order.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-4">
            <h3 className="text-lg font-bold text-orange-400 mb-3">Fleet Overview</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{orders.length}</div>
                <div className="text-gray-400 text-sm">Active Orders</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {orders.reduce((sum, order) => sum + order.vehiclesCount, 0)}
                </div>
                <div className="text-gray-400 text-sm">Vehicles</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-400">
                  {orders.filter(o => o.delays.predicted > 0).length}
                </div>
                <div className="text-gray-400 text-sm">Delayed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">
                  ₹{(orders.reduce((sum, order) => sum + order.cost.total, 0) / 100000).toFixed(1)}L
                </div>
                <div className="text-gray-400 text-sm">Total Cost</div>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Order Details */}
        <div className="xl:col-span-3">
          {selectedOrder && (
            <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-orange-400">{selectedOrder.orderNumber}</h2>
                  <p className="text-gray-300">{selectedOrder.customer}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-400">
                    ₹{(selectedOrder.cost.total / 1000).toFixed(0)}K
                  </div>
                  <div className="text-gray-400 text-sm">Total Cost • {selectedOrder.route.totalDistance} km</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Order Information */}
                <div className="space-y-4">
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-orange-400 mb-3">Order Details</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400">Material</div>
                        <div className="text-white capitalize">{selectedOrder.material.replace('_', ' ')}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Quantity</div>
                        <div className="text-white">{selectedOrder.quantity} tons</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Vehicle Type</div>
                        <div className="text-white">{selectedOrder.vehicleType}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Vehicles</div>
                        <div className="text-white">{selectedOrder.vehiclesCount}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Departure</div>
                        <div className="text-white">{selectedOrder.departure.scheduledTime.split(' ')[1]}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">ETA</div>
                        <div className="text-white">{selectedOrder.destination.scheduledTime.split(' ')[1]}</div>
                      </div>
                    </div>
                  </div>

                  {/* Cost Breakdown */}
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-orange-400 mb-3">Cost Breakdown</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Transport Cost</span>
                        <span className="text-blue-400">₹{(selectedOrder.cost.transport/1000).toFixed(0)}K</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Loading Cost</span>
                        <span className="text-yellow-400">₹{(selectedOrder.cost.loading/1000).toFixed(0)}K</span>
                      </div>
                      <div className="flex justify-between border-t border-gray-600 pt-2">
                        <span className="text-gray-300 font-semibold">Total Cost</span>
                        <span className="text-green-400 font-bold">₹{(selectedOrder.cost.total/1000).toFixed(0)}K</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-2">
                        Cost per km: ₹{(selectedOrder.cost.transport / selectedOrder.route.totalDistance).toFixed(0)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Insights & Delays */}
                <div className="space-y-4">
                  {/* Delay Information */}
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-orange-400 mb-3">
                      Delay Analysis {selectedOrder.delays.predicted > 0 && (
                        <span className="text-red-400 ml-2">+{selectedOrder.delays.predicted}min predicted</span>
                      )}
                    </h3>
                    {selectedOrder.delays.reasons.length > 0 && (
                      <div className="space-y-2">
                        {selectedOrder.delays.reasons.map((reason, index) => (
                          <div key={index} className="flex items-center space-x-2 text-sm">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            <span className="text-gray-300">{reason}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {selectedOrder.aiInsights.weatherImpact && (
                      <div className="mt-3 p-2 bg-blue-500/20 rounded border border-blue-500/30">
                        <div className="text-blue-400 text-sm">🌤️ {selectedOrder.aiInsights.weatherImpact}</div>
                      </div>
                    )}
                  </div>

                  {/* AI Optimization Suggestions */}
                  <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-lg p-4 border border-orange-500/30">
                    <h3 className="text-lg font-semibold text-orange-400 mb-3">AI Optimization Tips</h3>
                    <div className="space-y-2">
                      {selectedOrder.aiInsights.optimizationSuggestions.map((suggestion, index) => (
                        <div key={index} className="flex items-start space-x-2 text-sm">
                          <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-white text-xs">✓</span>
                          </div>
                          <span className="text-gray-300">{suggestion}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Traffic Predictions */}
                  {showPredictions && selectedOrder.aiInsights.trafficPredictions.length > 0 && (
                    <div className="bg-gray-700/50 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-orange-400 mb-3">Traffic Predictions</h3>
                      <div className="space-y-2">
                        {selectedOrder.aiInsights.trafficPredictions.map((prediction, index) => (
                          <div key={index} className="flex justify-between items-center p-2 bg-gray-600 rounded">
                            <div>
                              <div className="text-white text-sm">{prediction.segment}</div>
                              <div className="text-gray-400 text-xs">{prediction.cause}</div>
                            </div>
                            <div className={`px-2 py-1 rounded text-xs ${
                              prediction.congestionLevel === 'high' ? 'bg-red-500' :
                              prediction.congestionLevel === 'medium' ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}>
                              +{prediction.delayMinutes}min
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoadTransportOrders;