"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Type Definitions
interface Order {
  id: string;
  materialId: string;
  materialName: string;
  requiredQuantity: number;
  availableStock: number;
  shortage: number;
  canFulfill: boolean;
  fulfillmentDate: string;
  status: 'ready' | 'waiting';
  priority: 'high' | 'medium' | 'low';
  customer: string;
  orderDate: string;
  deliveryDate: string;
  category: 'raw' | 'intermediate' | 'finished';
  destination: string;
}

interface Forecast {
  materialId: string;
  materialName: string;
  category: 'raw' | 'intermediate' | 'finished';
  date: string;
  predictedStock: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  productionRate: number;
  expectedShortage: number;
  lowerBound: number;
  upperBound: number;
  seasonalIndex: number;
  anomalyScore: number;
}

interface StockItem {
  id: string;
  name: string;
  category: 'raw' | 'intermediate' | 'finished';
  currentStock: number;
  capacity: number;
  utilization: number;
  status: 'optimal' | 'warning' | 'critical';
  lastUpdated: string;
  location: string;
  reorderPoint: number;
  leadTime: number;
  dailyConsumption: number;
}

interface Anomaly {
  id: string;
  type: 'inventory' | 'order' | 'production';
  severity: 'high' | 'medium' | 'low';
  description: string;
  detectedAt: string;
  material: string;
  value: number;
  expected: number;
}

// Stockyards Tab Component
function StockyardsTab({ stock }: { stock: StockItem[] }) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'raw' | 'intermediate' | 'finished'>('all');
  
  const filteredStock = categoryFilter === 'all' ? stock : stock.filter(s => s.category === categoryFilter);
  
  const getCategoryLabel = (cat: string) => {
    switch(cat) {
      case 'raw': return 'Raw Materials (Inward)';
      case 'intermediate': return 'Intermediate/By-products';
      case 'finished': return 'Finished Products (Outward)';
      default: return 'All Materials';
    }
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, margin: 0 }}>
          Stockyard Status & Real-time Utilization
        </h2>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {(['all', 'raw', 'intermediate', 'finished'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              style={{
                padding: '0.5rem 1rem',
                background: categoryFilter === cat ? '#f97316' : '#1e293b',
                border: '1px solid' + (categoryFilter === cat ? '#f97316' : '#475569'),
                borderRadius: '0.5rem',
                color: categoryFilter === cat ? 'white' : '#94a3b8',
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
        </div>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '1.5rem'
      }}>
        {filteredStock.map(item => {
          const daysOfStock = item.currentStock / item.dailyConsumption;
          
          return (
            <div key={item.id} style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid #334155',
              borderRadius: '1rem',
              padding: '1.5rem',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '0.5rem'
              }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: '0 0 0.25rem 0' }}>
                    {item.name}
                  </h3>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>
                    {item.id} • {getCategoryLabel(item.category).split(' ')[0]}
                  </div>
                </div>
                <span style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '1rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  background: item.status === 'optimal' ? '#10b981' : 
                             item.status === 'warning' ? '#f59e0b' : '#ef4444',
                  color: 'white'
                }}>
                  {item.status}
                </span>
              </div>
              
              <div style={{
                fontSize: '0.875rem',
                color: '#94a3b8',
                marginBottom: '1.5rem'
              }}>
                📍 {item.location}
              </div>
              
              {/* Capacity Meter */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: '#94a3b8',
                  marginBottom: '0.5rem'
                }}>
                  <span>0</span>
                  <span>{item.capacity.toLocaleString()} T</span>
                </div>
                <div style={{
                  height: '1.5rem',
                  background: '#1e293b',
                  borderRadius: '0.75rem',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  <div style={{
                    height: '100%',
                    width: `${item.utilization}%`,
                    background: item.status === 'optimal' ? 
                      'linear-gradient(90deg, #f97316, #fb923c)' :
                      item.status === 'warning' ?
                      'linear-gradient(90deg, #ea580c, #f97316)' :
                      'linear-gradient(90deg, #dc2626, #ef4444)',
                    borderRadius: '0.75rem',
                    transition: 'width 0.3s ease',
                    position: 'relative'
                  }}>
                    <span style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'white'
                    }}>
                      {Math.round(item.utilization)}%
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Stock Info Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  background: '#1e293b',
                  padding: '0.75rem',
                  borderRadius: '0.5rem'
                }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Current Stock</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>
                    {item.currentStock.toLocaleString()} T
                  </div>
                </div>
                <div style={{
                  background: '#1e293b',
                  padding: '0.75rem',
                  borderRadius: '0.5rem'
                }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Daily Usage</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>
                    {item.dailyConsumption.toLocaleString()} T/day
                  </div>
                </div>
                <div style={{
                  background: '#1e293b',
                  padding: '0.75rem',
                  borderRadius: '0.5rem'
                }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Days of Stock</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 700, color: daysOfStock < 7 ? '#ef4444' : '#f97316' }}>
                    {daysOfStock.toFixed(1)} days
                  </div>
                </div>
                <div style={{
                  background: '#1e293b',
                  padding: '0.75rem',
                  borderRadius: '0.5rem'
                }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Lead Time</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>
                    {item.leadTime} days
                  </div>
                </div>
              </div>
              
              {/* Reorder Alert */}
              {item.currentStock < item.reorderPoint && (
                <div style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  color: '#fca5a5',
                  marginBottom: '1rem'
                }}>
                  ⚠️ Below reorder point ({item.reorderPoint.toLocaleString()} T)
                </div>
              )}
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.75rem',
                color: '#94a3b8'
              }}>
                <span>Last updated: {new Date(item.lastUpdated).toLocaleTimeString()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Orders Tab Component with Destination Column
function OrdersTab({ orders }: { orders: Order[] }) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'raw' | 'intermediate' | 'finished'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'waiting'>('all');
  
  let filteredOrders = orders;
  if (categoryFilter !== 'all') {
    filteredOrders = filteredOrders.filter(o => o.category === categoryFilter);
  }
  if (statusFilter !== 'all') {
    filteredOrders = filteredOrders.filter(o => o.status === statusFilter);
  }

  return (
    <div style={{
      background: 'rgba(30, 41, 59, 0.6)',
      border: '1px solid #334155',
      borderRadius: '1rem',
      overflow: 'hidden'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.5rem',
        borderBottom: '1px solid #334155'
      }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
          Order-Stock Matrix
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
            style={{
              background: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '0.5rem',
              padding: '0.5rem 1rem',
              color: '#f8fafc',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Categories</option>
            <option value="raw">Raw Materials</option>
            <option value="intermediate">Intermediate</option>
            <option value="finished">Finished Products</option>
          </select>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            style={{
              background: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '0.5rem',
              padding: '0.5rem 1rem',
              color: '#f8fafc',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Status</option>
            <option value="ready">Ready to Ship</option>
            <option value="waiting">Waiting for Stock</option>
          </select>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#1e293b' }}>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Order ID</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Customer</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Material</th>
              <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Required</th>
              <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Available</th>
              <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Shortage</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Destination</th>
              <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Priority</th>
              <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Fulfillment</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr
                key={order.id}
                style={{
                  borderBottom: '1px solid #334155',
                  background: order.canFulfill ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (e.currentTarget.style) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (e.currentTarget.style) {
                    e.currentTarget.style.background = order.canFulfill ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)';
                  }
                }}
              >
                <td style={{ padding: '1rem' }}>
                  <strong>{order.id}</strong>
                </td>
                <td style={{ padding: '1rem' }}>{order.customer}</td>
                <td style={{ padding: '1rem' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>{order.materialName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{order.materialId}</div>
                  </div>
                </td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>{order.requiredQuantity.toLocaleString()} T</td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>{order.availableStock.toLocaleString()} T</td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                  {order.shortage > 0 && (
                    <span style={{
                      background: '#ef4444',
                      color: 'white',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: 600
                    }}>
                      {order.shortage.toLocaleString()} T
                    </span>
                  )}
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.875rem'
                  }}>
                    📍 {order.destination}
                  </div>
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '1rem',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    background: order.priority === 'high' ? '#dc2626' :
                               order.priority === 'medium' ? '#f97316' : '#fb923c',
                    color: 'white'
                  }}>
                  {order.priority}
                  </span>
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  <span style={{
                    fontWeight: 600,
                    color: order.status === 'ready' ? '#f97316' : '#ea580c'
                  }}>
                    {order.status === 'ready' ? '✅ Ready' : '⏳ Waiting'}
                  </span>
                </td>
                <td style={{ padding: '1rem' }}>{order.fulfillmentDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Order Splitting Tab Component
function OrderSplittingTab({ orders }: { orders: Order[] }) {
  // Split orders by transport mode
  const roadOrders = orders.filter(order => 
    order.destination.includes('Local') || 
    order.priority === 'high' ||
    order.requiredQuantity < 1000
  );
  
  const rakeOrders = orders.filter(order => 
    !roadOrders.includes(order)
  );

  const totalRoadQuantity = roadOrders.reduce((sum, order) => sum + order.requiredQuantity, 0);
  const totalRakeQuantity = rakeOrders.reduce((sum, order) => sum + order.requiredQuantity, 0);

  return (
    <div>
      <div style={{
        background: 'rgba(30, 41, 59, 0.6)',
        border: '1px solid #334155',
        borderRadius: '1rem',
        overflow: 'hidden',
        marginBottom: '2rem'
      }}>
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #334155',
          background: '#1e293b'
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
            🚚 Order Splitting - Transport Allocation
          </h2>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', color: '#94a3b8' }}>
            Automated allocation of orders between road and rake transport based on destination, quantity, and priority
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0',
          height: '600px'
        }}>
          {/* Road Transport Section */}
          <div style={{
            padding: '1.5rem',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRight: '1px solid #334155',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1rem'
            }}>
              <div style={{
                width: '3rem',
                height: '3rem',
                background: '#3b82f6',
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem'
              }}>
                🚛
              </div>
              <div>
                <h3 style={{ margin: '0', fontSize: '1.5rem', fontWeight: 600 }}>Road Transport</h3>
                <div style={{ fontSize: '1rem', color: '#93c5fd' }}>
                  {roadOrders.length} orders • {totalRoadQuantity.toLocaleString()} T
                </div>
              </div>
            <Link href="/road" style={{
              marginLeft: 'auto',
              padding: '0.5rem 0.75rem',
              background: '#2563eb',
              border: '1px solid #3b82f6',
              borderRadius: '0.5rem',
              color: 'white',
              fontSize: '0.875rem',
              fontWeight: 600,
              textDecoration: 'none'
            }}>
              Open Road Page →
            </Link>
            </div>

            <div style={{
              flex: 1,
              overflowY: 'auto',
              background: 'rgba(30, 41, 59, 0.4)',
              borderRadius: '0.5rem',
              padding: '1rem'
            }}>
              {roadOrders.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  color: '#64748b',
                  padding: '2rem'
                }}>
                  No orders allocated for road transport
                </div>
              ) : (
                roadOrders.map(order => (
                  <div
                    key={order.id}
                    style={{
                      padding: '1rem',
                      marginBottom: '0.75rem',
                      background: 'rgba(30, 41, 59, 0.6)',
                      borderRadius: '0.5rem',
                      border: '1px solid #334155'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '0.5rem'
                    }}>
                      <div>
                        <strong style={{ fontSize: '1rem' }}>{order.id}</strong>
                        <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                          {order.materialName}
                        </div>
                      </div>
                      <span style={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: '#3b82f6'
                      }}>
                        {order.requiredQuantity.toLocaleString()} T
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.875rem'
                    }}>
                      <span>📍 {order.destination}</span>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '0.375rem',
                        background: order.priority === 'high' ? '#ef4444' : 
                                   order.priority === 'medium' ? '#f59e0b' : '#10b981',
                        color: 'white',
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}>
                        {order.priority}
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.5rem',
                      fontSize: '0.75rem',
                      color: '#94a3b8'
                    }}>
                      <span>{order.customer}</span>
                      <span style={{
                        color: order.status === 'ready' ? '#10b981' : '#f59e0b',
                        fontWeight: 600
                      }}>
                        {order.status === 'ready' ? '✅ Ready' : '⏳ Waiting'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

          {/* Navigation to Road page */}
          <div style={{
            marginTop: '1rem',
            display: 'flex',
            justifyContent: 'flex-end'
          }}>
            <Link href="/road" style={{
              padding: '0.5rem 1rem',
              background: '#3b82f6',
              border: '1px solid #60a5fa',
              borderRadius: '0.5rem',
              color: 'white',
              fontWeight: 600,
              textDecoration: 'none'
            }}>
              Explore Road Transport →
            </Link>
          </div>

            <div style={{
              marginTop: '1rem',
              padding: '1rem',
              background: 'rgba(59, 130, 246, 0.2)',
              borderRadius: '0.5rem',
              fontSize: '0.875rem'
            }}>
              <strong>Road Transport Criteria:</strong>
              <div style={{ fontSize: '0.75rem', color: '#93c5fd', marginTop: '0.5rem' }}>
                • Local destinations (within 500km)<br/>
                • High priority urgent orders<br/>
                • Quantities under 1,000 T<br/>
                • Time-sensitive deliveries
              </div>
            </div>
          </div>

          {/* Rake Transport Section */}
          <div style={{
            padding: '1.5rem',
            background: 'rgba(249, 115, 22, 0.1)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1rem'
            }}>
              <div style={{
                width: '3rem',
                height: '3rem',
                background: '#f97316',
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem'
              }}>
                🚂
              </div>
              <div>
                <h3 style={{ margin: '0', fontSize: '1.5rem', fontWeight: 600 }}>Rake Transport</h3>
                <div style={{ fontSize: '1rem', color: '#fdba74' }}>
                  {rakeOrders.length} orders • {totalRakeQuantity.toLocaleString()} T
                </div>
              </div>
            <Link href="/layer1" style={{
              marginLeft: 'auto',
              padding: '0.5rem 0.75rem',
              background: '#ea580c',
              border: '1px solid #f97316',
              borderRadius: '0.5rem',
              color: 'white',
              fontSize: '0.875rem',
              fontWeight: 600,
              textDecoration: 'none'
            }}>
              Open Rake Page →
            </Link>
            </div>

            <div style={{
              flex: 1,
              overflowY: 'auto',
              background: 'rgba(30, 41, 59, 0.4)',
              borderRadius: '0.5rem',
              padding: '1rem'
            }}>
              {rakeOrders.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  color: '#64748b',
                  padding: '2rem'
                }}>
                  No orders allocated for rake transport
                </div>
              ) : (
                rakeOrders.map(order => (
                  <div
                    key={order.id}
                    style={{
                      padding: '1rem',
                      marginBottom: '0.75rem',
                      background: 'rgba(30, 41, 59, 0.6)',
                      borderRadius: '0.5rem',
                      border: '1px solid #334155'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '0.5rem'
                    }}>
                      <div>
                        <strong style={{ fontSize: '1rem' }}>{order.id}</strong>
                        <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                          {order.materialName}
                        </div>
                      </div>
                      <span style={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: '#f97316'
                      }}>
                        {order.requiredQuantity.toLocaleString()} T
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.875rem'
                    }}>
                      <span>📍 {order.destination}</span>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '0.375rem',
                        background: order.priority === 'high' ? '#ef4444' : 
                                   order.priority === 'medium' ? '#f59e0b' : '#10b981',
                        color: 'white',
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}>
                        {order.priority}
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.5rem',
                      fontSize: '0.75rem',
                      color: '#94a3b8'
                    }}>
                      <span>{order.customer}</span>
                      <span style={{
                        color: order.status === 'ready' ? '#10b981' : '#f59e0b',
                        fontWeight: 600
                      }}>
                        {order.status === 'ready' ? '✅ Ready' : '⏳ Waiting'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

          {/* Navigation to Layer1 page (Rake-based) */}
          <div style={{
            marginTop: '1rem',
            display: 'flex',
            justifyContent: 'flex-end'
          }}>
            <Link href="/layer1" style={{
              padding: '0.5rem 1rem',
              background: '#f97316',
              border: '1px solid #fb923c',
              borderRadius: '0.5rem',
              color: 'white',
              fontWeight: 600,
              textDecoration: 'none'
            }}>
              Explore Rake Loading →
            </Link>
          </div>

            <div style={{
              marginTop: '1rem',
              padding: '1rem',
              background: 'rgba(249, 115, 22, 0.2)',
              borderRadius: '0.5rem',
              fontSize: '0.875rem'
            }}>
              <strong>Rake Transport Criteria:</strong>
              <div style={{ fontSize: '0.75rem', color: '#fdba74', marginTop: '0.5rem' }}>
                • Long-distance destinations<br/>
                • Bulk quantities (1,000+ T)<br/>
                • Non-urgent deliveries<br/>
                • Cost-efficient for large volumes
              </div>
            </div>
          </div>
        </div>

        {/* Summary Statistics */}
        <div style={{
          padding: '1.5rem',
          background: '#1e293b',
          borderTop: '1px solid #334155',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <strong style={{ fontSize: '1.125rem' }}>Total Allocation Summary:</strong>
            <div style={{ color: '#94a3b8', marginTop: '0.5rem' }}>
              {orders.length} orders • {(totalRoadQuantity + totalRakeQuantity).toLocaleString()} T total
            </div>
          </div>
          <div style={{ display: 'flex', gap: '2rem', fontSize: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#3b82f6', fontWeight: 600 }}>Road</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {((roadOrders.length / orders.length) * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                {roadOrders.length} orders
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#f97316', fontWeight: 600 }}>Rake</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {((rakeOrders.length / orders.length) * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                {rakeOrders.length} orders
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Statistics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem'
      }}>
        <div style={{
          background: 'rgba(30, 41, 59, 0.6)',
          border: '1px solid #334155',
          borderRadius: '1rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem' }}>📊 Quantity Distribution</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                <span style={{ color: '#3b82f6' }}>Road Transport</span>
                <span>{totalRoadQuantity.toLocaleString()} T</span>
              </div>
              <div style={{
                height: '0.5rem',
                background: '#1e293b',
                borderRadius: '0.25rem',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${(totalRoadQuantity / (totalRoadQuantity + totalRakeQuantity)) * 100}%`,
                  background: 'linear-gradient(90deg, #3b82f6, #60a5fa)'
                }}></div>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                <span style={{ color: '#f97316' }}>Rake Transport</span>
                <span>{totalRakeQuantity.toLocaleString()} T</span>
              </div>
              <div style={{
                height: '0.5rem',
                background: '#1e293b',
                borderRadius: '0.25rem',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${(totalRakeQuantity / (totalRoadQuantity + totalRakeQuantity)) * 100}%`,
                  background: 'linear-gradient(90deg, #f97316, #fb923c)'
                }}></div>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          background: 'rgba(30, 41, 59, 0.6)',
          border: '1px solid #334155',
          borderRadius: '1rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem' }}>🚀 Efficiency Metrics</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Average Road Order Size</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#3b82f6' }}>
                {roadOrders.length > 0 ? Math.round(totalRoadQuantity / roadOrders.length).toLocaleString() : 0} T
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Average Rake Order Size</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f97316' }}>
                {rakeOrders.length > 0 ? Math.round(totalRakeQuantity / rakeOrders.length).toLocaleString() : 0} T
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// AI Forecast Tab Component
function ForecastTab({ forecast }: { forecast: Forecast[] }) {
  const materials = [...new Set(forecast.map(f => f.materialName))];
  const [selectedMaterial, setSelectedMaterial] = useState(materials[0]);
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  
  const materialForecast = forecast.filter(f => f.materialName === selectedMaterial).slice(0, 14);
  const avgConfidence = materialForecast.reduce((sum, f) => sum + f.confidence, 0) / materialForecast.length;
  const avgAnomalyScore = materialForecast.reduce((sum, f) => sum + f.anomalyScore, 0) / materialForecast.length;

  return (
    <div>
      {/* AI Model Info Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
        border: '1px solid rgba(249, 115, 22, 0.3)',
        borderRadius: '1rem',
        padding: '1.5rem',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem'
      }}>
        <div style={{ fontSize: '2rem' }}>🤖</div>
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.125rem', fontWeight: 600 }}>
            AI/ML Forecasting Engine Active
          </h3>
          <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            <strong>Model:</strong> LSTM Neural Network with Attention Mechanism • 
            <strong> Training Data:</strong> 24 months historical • 
            <strong> Update Frequency:</strong> Real-time • 
            <strong> Avg Confidence:</strong> {(avgConfidence * 100).toFixed(1)}%
          </div>
        </div>
        <div style={{
          background: avgConfidence > 0.85 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
          padding: '0.5rem 1rem',
          borderRadius: '0.5rem',
          fontSize: '0.875rem',
          fontWeight: 600,
          color: avgConfidence > 0.85 ? '#10b981' : '#f59e0b'
        }}>
          {avgConfidence > 0.85 ? '✓ High Accuracy' : '⚠ Moderate Accuracy'}
        </div>
      </div>

      {/* Material Selector */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', flex: 1 }}>
          {materials.slice(0, 8).map(material => (
            <button
              key={material}
              onClick={() => setSelectedMaterial(material)}
              style={{
                padding: '0.5rem 1rem',
                background: selectedMaterial === material ? '#f97316' : '#1e293b',
                border: '1px solid' + (selectedMaterial === material ? '#f97316' : '#475569'),
                borderRadius: '0.5rem',
                color: selectedMaterial === material ? 'white' : '#94a3b8',
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {material}
            </button>
          ))}
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setViewMode('chart')}
            style={{
              padding: '0.5rem 1rem',
              background: viewMode === 'chart' ? '#f97316' : '#1e293b',
              border: 'none',
              borderRadius: '0.5rem',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            📊 Chart
          </button>
          <button
            onClick={() => setViewMode('table')}
            style={{
              padding: '0.5rem 1rem',
              background: viewMode === 'table' ? '#f97316' : '#1e293b',
              border: 'none',
              borderRadius: '0.5rem',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            📋 Table
          </button>
        </div>
      </div>

      {viewMode === 'chart' ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '2rem'
        }}>
          {/* Forecast Chart */}
          <div style={{
            background: 'rgba(30, 41, 59, 0.6)',
            border: '1px solid #334155',
            borderRadius: '1rem',
            padding: '1.5rem'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem' }}>
              14-Day Predictive Forecast - {selectedMaterial}
            </h3>
            
            <div style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '0.5rem',
              height: '350px',
              padding: '2rem 1rem 3rem',
              background: '#1e293b',
              borderRadius: '0.75rem',
              position: 'relative'
            }}>
              {/* Y-axis labels */}
              <div style={{
                position: 'absolute',
                left: '0.5rem',
                top: '2rem',
                bottom: '3rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: '#64748b'
              }}>
                <span>High</span>
                <span>Med</span>
                <span>Low</span>
              </div>
              
              {materialForecast.map((item, index) => {
                const maxStock = Math.max(...materialForecast.map(f => f.upperBound));
                const heightPercent = (item.predictedStock / maxStock) * 100;
                const upperHeightPercent = (item.upperBound / maxStock) * 100;
                
                return (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flex: 1,
                      height: '100%',
                      position: 'relative'
                    }}
                  >
                    {/* Confidence Band (Upper/Lower Bounds) */}
                    <div style={{
                      position: 'absolute',
                      bottom: 0,
                      width: '100%',
                      height: `${upperHeightPercent}%`,
                      background: 'rgba(249, 115, 22, 0.1)',
                      borderRadius: '0.25rem'
                    }}></div>
                    
                    {/* Prediction Bar */}
                    <div
                      style={{
                        width: '100%',
                        height: `${heightPercent}%`,
                        borderRadius: '0.25rem 0.25rem 0 0',
                        background: item.trend === 'up' ? 
                          'linear-gradient(to top, #f97316, #fb923c)' :
                          item.trend === 'down' ?
                          'linear-gradient(to top, #dc2626, #ef4444)' :
                          'linear-gradient(to top, #ea580c, #f97316)',
                        transition: 'all 0.3s ease',
                        position: 'relative',
                        minHeight: '20px',
                        cursor: 'pointer'
                      }}
                      title={`${item.predictedStock.toLocaleString()} MT\nConfidence: ${(item.confidence * 100).toFixed(1)}%\nRange: ${item.lowerBound.toLocaleString()} - ${item.upperBound.toLocaleString()}`}
                    >
                      {/* Prediction Value */}
                      <div style={{
                        position: 'absolute',
                        top: '-1.5rem',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        color: '#94a3b8',
                        whiteSpace: 'nowrap'
                      }}>
                        {(item.predictedStock / 1000).toFixed(1)}k
                      </div>
                      
                      {/* Anomaly Indicator */}
                      {item.anomalyScore > 0.6 && (
                        <div style={{
                          position: 'absolute',
                          top: '-2.5rem',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontSize: '0.875rem'
                        }}>⚠️</div>
                      )}
                    </div>
                    
                    {/* Date Label */}
                    <div style={{
                      marginTop: '0.5rem',
                      fontSize: '0.7rem',
                      color: '#94a3b8',
                      transform: 'rotate(-45deg)',
                      transformOrigin: 'top left',
                      whiteSpace: 'nowrap'
                    }}>
                      {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    
                    {/* Confidence */}
                    <div style={{
                      marginTop: '1.5rem',
                      fontSize: '0.65rem',
                      color: item.confidence > 0.85 ? '#f97316' : '#ea580c',
                      fontWeight: 600
                    }}>
                      {(item.confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Legend */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '2rem',
              marginTop: '1rem',
              fontSize: '0.875rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '1rem', height: '1rem', background: 'linear-gradient(135deg, #f97316, #fb923c)', borderRadius: '0.25rem' }}></div>
                <span>Increasing</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '1rem', height: '1rem', background: 'linear-gradient(135deg, #ea580c, #f97316)', borderRadius: '0.25rem' }}></div>
                <span>Stable</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '1rem', height: '1rem', background: 'linear-gradient(135deg, #dc2626, #ef4444)', borderRadius: '0.25rem' }}></div>
                <span>Decreasing</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: '1rem', height: '1rem', background: 'rgba(249, 115, 22, 0.2)', borderRadius: '0.25rem' }}></div>
                <span>Confidence Band</span>
              </div>
            </div>
          </div>

          {/* ML Insights Panel */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            {/* Model Metrics */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid #334155',
              borderRadius: '1rem',
              padding: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: '#94a3b8' }}>
                🎯 Model Performance
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>
                    Prediction Confidence
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <div style={{
                      flex: 1,
                      height: '0.5rem',
                      background: '#1e293b',
                      borderRadius: '0.25rem',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${avgConfidence * 100}%`,
                        background: 'linear-gradient(90deg, #f97316, #fb923c)'
                      }}></div>
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                      {(avgConfidence * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>
                    Anomaly Detection Score
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <div style={{
                      flex: 1,
                      height: '0.5rem',
                      background: '#1e293b',
                      borderRadius: '0.25rem',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${avgAnomalyScore * 100}%`,
                        background: avgAnomalyScore > 0.5 ? 
                          'linear-gradient(90deg, #dc2626, #ef4444)' :
                          'linear-gradient(90deg, #f97316, #fb923c)'
                      }}></div>
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                      {(avgAnomalyScore * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Insights */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid #334155',
              borderRadius: '1rem',
              padding: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: '#94a3b8' }}>
                💡 AI Insights
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
                {materialForecast[6]?.trend === 'down' && (
                  <div style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '0.5rem',
                    padding: '0.75rem',
                    color: '#fca5a5'
                  }}>
                    📉 Downward trend detected in week 2. Consider procurement.
                  </div>
                )}
                
                {materialForecast.some(f => f.expectedShortage > 0) && (
                  <div style={{
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    borderRadius: '0.5rem',
                    padding: '0.75rem',
                    color: '#fbbf24'
                  }}>
                    ⚠️ Potential shortage expected on {new Date(materialForecast.find(f => f.expectedShortage > 0)?.date || '').toLocaleDateString()}
                  </div>
                )}
                
                {avgAnomalyScore > 0.5 && (
                  <div style={{
                    background: 'rgba(167, 139, 250, 0.1)',
                    border: '1px solid rgba(167, 139, 250, 0.3)',
                    borderRadius: '0.5rem',
                    padding: '0.75rem',
                    color: '#c4b5fd'
                  }}>
                    🔍 Unusual pattern detected. Model recommends human review.
                  </div>
                )}
                
                <div style={{
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                  color: '#93c5fd'
                }}>
                  🎯 Optimal reorder window: Days 5-7 based on lead time analysis
                </div>
              </div>
            </div>

            {/* Next 3 Days Quick View */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid #334155',
              borderRadius: '1rem',
              padding: '1.5rem'
            }}>
              <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: '#94a3b8' }}>
                📅 Next 3 Days
              </h3>
              {materialForecast.slice(0, 3).map((item, index) => (
                <div
                  key={index}
                  style={{
                    background: '#1e293b',
                    padding: '0.75rem',
                    borderRadius: '0.5rem',
                    marginBottom: '0.5rem',
                    border: '1px solid #334155'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.75rem',
                    color: '#94a3b8',
                    marginBottom: '0.25rem'
                  }}>
                    <span>{new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    <span style={{
                      color: item.trend === 'up' ? '#10b981' : item.trend === 'down' ? '#ef4444' : '#f59e0b',
                      fontWeight: 600
                    }}>
                      {item.trend === 'up' ? '↗' : item.trend === 'down' ? '↘' : '→'} {item.trend}
                    </span>
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 700 }}>
                    {item.predictedStock.toLocaleString()} T
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
                    Range: {item.lowerBound.toLocaleString()} - {item.upperBound.toLocaleString()} T
                  </div>
                  {item.expectedShortage > 0 && (
                    <div style={{
                      marginTop: '0.5rem',
                      fontSize: '0.75rem',
                      color: '#ef4444',
                      background: 'rgba(239, 68, 68, 0.1)',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem'
                    }}>
                      Potential shortage: {item.expectedShortage.toLocaleString()} T
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // Table View
        <div style={{
          background: 'rgba(30, 41, 59, 0.6)',
          border: '1px solid #334155',
          borderRadius: '1rem',
          overflow: 'hidden'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#1e293b' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Date</th>
                <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Predicted Stock</th>
                <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Lower Bound</th>
                <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Upper Bound</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Confidence</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Trend</th>
                <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Production Rate</th>
                <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Shortage Risk</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Anomaly</th>
              </tr>
            </thead>
            <tbody>
              {materialForecast.map((item, index) => (
                <tr
                  key={index}
                  style={{
                    borderBottom: '1px solid #334155',
                    background: index % 2 === 0 ? 'transparent' : 'rgba(0, 0, 0, 0.2)'
                  }}
                >
                  <td style={{ padding: '1rem' }}>
                    {new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>
                    {item.predictedStock.toLocaleString()} T
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', color: '#94a3b8' }}>
                    {item.lowerBound.toLocaleString()} T
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', color: '#94a3b8' }}>
                    {item.upperBound.toLocaleString()} T
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      background: item.confidence > 0.85 ? 'rgba(249, 115, 22, 0.2)' : 'rgba(234, 88, 12, 0.2)',
                      color: item.confidence > 0.85 ? '#f97316' : '#ea580c'
                    }}>
                      {(item.confidence * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      fontSize: '1.25rem',
                      color: item.trend === 'up' ? '#f97316' : item.trend === 'down' ? '#dc2626' : '#ea580c'
                    }}>
                      {item.trend === 'up' ? '↗' : item.trend === 'down' ? '↘' : '→'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    {item.productionRate.toLocaleString()} T/day
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    {item.expectedShortage > 0 ? (
                      <span style={{
                        background: '#ef4444',
                        color: 'white',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '0.25rem',
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}>
                        {item.expectedShortage.toLocaleString()} T
                      </span>
                    ) : (
                      <span style={{ color: '#f97316' }}>✓ None</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {item.anomalyScore > 0.6 ? (
                      <span style={{ fontSize: '1.25rem' }} title={`Anomaly Score: ${(item.anomalyScore * 100).toFixed(1)}%`}>
                        ⚠️
                      </span>
                    ) : (
                      <span style={{ color: '#64748b' }}>-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Anomalies Tab Component
function AnomaliesTab({ anomalies }: { anomalies: Anomaly[] }) {
  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, margin: 0 }}>
          AI-Powered Anomaly Detection System
        </h2>
        
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '0.5rem',
          padding: '0.5rem 1rem',
          fontSize: '0.875rem',
          color: '#60a5fa'
        }}>
          🤖 Real-time ML Monitoring Active
        </div>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
        gap: '1.5rem'
      }}>
        {anomalies.map(anomaly => {
          const deviation = Math.round((Math.abs(anomaly.value - anomaly.expected) / anomaly.expected) * 100);
          
          return (
            <div
              key={anomaly.id}
              style={{
                background: 'rgba(30, 41, 59, 0.6)',
                border: '1px solid #334155',
                borderLeft: `4px solid ${anomaly.severity === 'high' ? '#ef4444' : anomaly.severity === 'medium' ? '#f59e0b' : '#10b981'}`,
                borderRadius: '1rem',
                overflow: 'hidden',
                backdropFilter: 'blur(10px)'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.5rem',
                background: '#1e293b'
              }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#94a3b8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  {anomaly.type} ANOMALY
                </div>
                <span style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '1rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  background: anomaly.severity === 'high' ? '#ef4444' :
                             anomaly.severity === 'medium' ? '#f59e0b' : '#10b981',
                  color: 'white'
                }}>
                  {anomaly.severity}
                </span>
              </div>
              
              <div style={{ padding: '1.5rem' }}>
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.125rem', fontWeight: 600 }}>
                  {anomaly.description}
                </h3>
                
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid #334155'
                  }}>
                    <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Material:</span>
                    <span style={{ fontWeight: 600 }}>{anomaly.material}</span>
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid #334155'
                  }}>
                    <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Detected Value:</span>
                    <span style={{ fontWeight: 600 }}>{anomaly.value.toLocaleString()}</span>
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid #334155'
                  }}>
                    <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Expected Value:</span>
                    <span style={{ fontWeight: 600 }}>{anomaly.expected.toLocaleString()}</span>
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0',
                    borderBottom: '1px solid #334155'
                  }}>
                    <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Deviation:</span>
                    <span style={{ fontWeight: 600, color: '#ef4444' }}>
                      {deviation}%
                    </span>
                  </div>
                </div>
                
                {/* Deviation Visualization */}
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                    Deviation from Expected
                  </div>
                  <div style={{
                    height: '0.75rem',
                    background: '#1e293b',
                    borderRadius: '0.375rem',
                    overflow: 'hidden',
                    position: 'relative'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(deviation, 100)}%`,
                      background: deviation > 50 ? 
                        'linear-gradient(90deg, #ef4444, #f87171)' :
                        deviation > 25 ?
                        'linear-gradient(90deg, #f59e0b, #fbbf24)' :
                        'linear-gradient(90deg, #10b981, #34d399)',
                      transition: 'width 0.3s ease'
                    }}></div>
                  </div>
                </div>
              </div>
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.5rem',
                background: '#1e293b',
                borderTop: '1px solid #334155'
              }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  🕒 Detected: {new Date(anomaly.detectedAt).toLocaleString()}
                </span>
                <button style={{
                  background: '#f97316',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (e.currentTarget.style) {
                    e.currentTarget.style.background = '#ea580c';
                  }
                }}
                onMouseLeave={(e) => {
                  if (e.currentTarget.style) {
                    e.currentTarget.style.background = '#f97316';
                  }
                }}
                >
                  Investigate →
                </button>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* ML Detection Info */}
      <div style={{
        marginTop: '2rem',
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
        border: '1px solid rgba(249, 115, 22, 0.3)',
        borderRadius: '1rem',
        padding: '1.5rem'
      }}>
        <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1rem' }}>
          🔍 Detection Algorithm Details
        </h3>
        <div style={{ fontSize: '0.875rem', color: '#94a3b8', lineHeight: '1.6' }}>
          <strong>Method:</strong> Isolation Forest + Statistical Process Control (SPC)<br />
          <strong>Features:</strong> Stock levels, consumption rates, order patterns, production metrics<br />
          <strong>Sensitivity:</strong> 3-sigma threshold for critical materials, 2-sigma for monitoring<br />
          <strong>Update Frequency:</strong> Continuous (streaming data analysis)<br />
          <strong>False Positive Rate:</strong> &lt;5% (validated against historical data)
        </div>
      </div>
    </div>
  );
}

// Main Dashboard Component
export default function MaterialForecastDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [forecast, setForecast] = useState<Forecast[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stockyards');

  useEffect(() => {
    const generateMockData = () => {
      // Realistic Indian Steel Industry Customers
      const customers = [
        'Jindal Steel & Power',
        'Tata Steel',
        'NTPC Limited',
        'Adani Infrastructure',
        'L&T Construction',
        'Indian Railways',
        'SAIL (Steel Authority)',
        'JSW Steel',
        'Reliance Infrastructure',
        'Larsen & Toubro',
        'Ultratech Cement',
        'ACC Limited',
        'Hindalco Industries',
        'Essar Steel',
        'BHEL',
        'Power Grid Corp',
        'NHAI Projects',
        'GMR Infrastructure',
        'Shapoorji Pallonji',
        'IRCON International'
      ];

      // Steel Mill Materials
      const steelMaterials = {
        raw: [
          { id: 'RM-001', name: 'Iron Ore', capacity: 50000, consumption: 800 },
          { id: 'RM-002', name: 'Coal/Coke', capacity: 30000, consumption: 500 },
          { id: 'RM-003', name: 'Limestone', capacity: 20000, consumption: 300 },
          { id: 'RM-004', name: 'Dolomite', capacity: 15000, consumption: 200 },
          { id: 'RM-005', name: 'Flux Materials', capacity: 10000, consumption: 150 }
        ],
        intermediate: [
          { id: 'IP-001', name: 'Slag', capacity: 25000, consumption: 400 },
          { id: 'IP-002', name: 'Steel Fines', capacity: 15000, consumption: 250 }
        ],
        finished: [
          { id: 'FP-001', name: 'Hot Rolled Coils', capacity: 40000, consumption: 600 },
          { id: 'FP-002', name: 'Cold Rolled Coils', capacity: 35000, consumption: 550 },
          { id: 'FP-003', name: 'Steel Plates', capacity: 30000, consumption: 450 },
          { id: 'FP-004', name: 'Rebars/Rods', capacity: 25000, consumption: 400 },
          { id: 'FP-005', name: 'Wire Rods', capacity: 20000, consumption: 350 },
          { id: 'FP-006', name: 'Beams & Channels', capacity: 18000, consumption: 300 },
          { id: 'FP-007', name: 'Angles & Sections', capacity: 15000, consumption: 250 }
        ]
      };

      // Destinations for orders
      const destinations = [
        'Mumbai Port (Local)',
        'Delhi Distribution Center',
        'Chennai Steel Plant',
        'Kolkata Warehouse',
        'Bangalore Infrastructure',
        'Hyderabad Construction',
        'Ahmedabad Manufacturing',
        'Pune Industrial Zone',
        'Jaipur Storage Facility',
        'Lucknow Distribution',
        'Chandigarh Hub',
        'Bhopal Depot',
        'Indore Warehouse',
        'Nagpur Terminal',
        'Visakhapatnam Port'
      ];

      // Generate Stock Data
      const mockStock: StockItem[] = [];
      Object.entries(steelMaterials).forEach(([category, materials]) => {
        materials.forEach((mat) => {
          const currentStock = Math.floor(Math.random() * mat.capacity * 0.8) + mat.capacity * 0.2;
          const utilization = (currentStock / mat.capacity) * 100;
          const reorderPoint = mat.capacity * 0.3;
          const leadTime = category === 'raw' ? 7 : category === 'intermediate' ? 3 : 2;

          mockStock.push({
            id: mat.id,
            name: mat.name,
            category: category as 'raw' | 'intermediate' | 'finished',
            currentStock,
            capacity: mat.capacity,
            utilization,
            status: utilization > 60 ? 'optimal' : utilization > 30 ? 'warning' : 'critical',
            lastUpdated: new Date().toISOString(),
            location: `Stockyard ${category === 'raw' ? 'A' : category === 'intermediate' ? 'B' : 'C'}`,
            reorderPoint,
            leadTime,
            dailyConsumption: mat.consumption
          });
        });
      });

      // Generate Orders with varied priorities and destinations
      const mockOrders: Order[] = [];
      const allMaterials = [...steelMaterials.raw, ...steelMaterials.intermediate, ...steelMaterials.finished];
      
      for (let i = 0; i < 60; i++) {
        const material = allMaterials[i % allMaterials.length];
        const stockItem = mockStock.find(s => s.id === material.id);
        const requiredQty = Math.floor(Math.random() * 2000) + 500;
        const availableStock = stockItem?.currentStock || 0;
        const shortage = Math.max(0, requiredQty - availableStock);
        const canFulfill = shortage === 0;

        const category = material.id.startsWith('RM') ? 'raw' : 
                        material.id.startsWith('IP') ? 'intermediate' : 'finished';

        // Varied priority assignment
        let priority: 'high' | 'medium' | 'low';
        const priorityRand = Math.random();
        if (shortage > 1000 || priorityRand < 0.25) {
          priority = 'high';
        } else if (shortage > 500 || priorityRand < 0.6) {
          priority = 'medium';
        } else {
          priority = 'low';
        }

        mockOrders.push({
          id: `ORD-${2000 + i}`,
          materialId: material.id,
          materialName: material.name,
          category,
          requiredQuantity: requiredQty,
          availableStock: Math.min(availableStock, requiredQty),
          shortage,
          canFulfill,
          fulfillmentDate: canFulfill ? 'Immediate' : 
            new Date(Date.now() + shortage / material.consumption * 86400000).toISOString().split('T')[0],
          status: canFulfill ? 'ready' : 'waiting',
          priority,
          customer: customers[i % customers.length],
          orderDate: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString().split('T')[0],
          deliveryDate: new Date(Date.now() + Math.random() * 14 * 86400000).toISOString().split('T')[0],
          destination: destinations[i % destinations.length]
        });
      }

      // Generate ML-based Forecast
      const mockForecast: Forecast[] = [];
      
      allMaterials.forEach((material) => {
        const stockItem = mockStock.find(s => s.id === material.id);
        const baseStock = stockItem?.currentStock || 5000;
        const dailyConsumption = material.consumption;
        
        for (let day = 0; day < 14; day++) {
          const date = new Date();
          date.setDate(date.getDate() + day);
          
          const productionRate = dailyConsumption * (0.9 + Math.random() * 0.3);
          const netChange = productionRate - dailyConsumption;
          
          const trendFactor = 1 + (netChange / dailyConsumption) * 0.1;
          const seasonalFactor = 1 + 0.1 * Math.sin(day / 7 * Math.PI);
          const randomNoise = 0.95 + Math.random() * 0.1;
          
          const predictedStock = Math.max(0, 
            baseStock + (netChange * day) * seasonalFactor * randomNoise
          );
          
          const confidence = 0.95 - (day * 0.03) + Math.random() * 0.05;
          const variance = predictedStock * (1 - confidence);
          const lowerBound = Math.max(0, predictedStock - variance);
          const upperBound = predictedStock + variance;
          const trend = netChange > 100 ? 'up' : netChange < -100 ? 'down' : 'stable';
          const expectedDemand = dailyConsumption * (day + 1);
          const expectedShortage = Math.max(0, expectedDemand - predictedStock);
          const anomalyScore = Math.abs(netChange) > dailyConsumption * 0.5 ? 
            Math.random() * 0.5 + 0.5 : Math.random() * 0.3;

          const category = material.id.startsWith('RM') ? 'raw' : 
                          material.id.startsWith('IP') ? 'intermediate' : 'finished';

          mockForecast.push({
            materialId: material.id,
            materialName: material.name,
            category,
            date: date.toISOString().split('T')[0],
            predictedStock: Math.round(predictedStock),
            confidence: Math.min(0.99, confidence),
            trend,
            productionRate: Math.round(productionRate),
            expectedShortage: Math.round(expectedShortage),
            lowerBound: Math.round(lowerBound),
            upperBound: Math.round(upperBound),
            seasonalIndex: seasonalFactor,
            anomalyScore
          });
        }
      });

      // Generate Anomalies
      const mockAnomalies: Anomaly[] = [
        {
          id: 'ANO-1',
          type: 'inventory',
          severity: 'high',
          description: 'Rapid depletion detected in Iron Ore stockyard',
          detectedAt: new Date().toISOString(),
          material: 'Iron Ore',
          value: 15000,
          expected: 28000
        },
        {
          id: 'ANO-2',
          type: 'production',
          severity: 'medium',
          description: 'Hot Rolled Coil production rate 25% below forecast',
          detectedAt: new Date(Date.now() - 86400000).toISOString(),
          material: 'Hot Rolled Coils',
          value: 450,
          expected: 600
        },
        {
          id: 'ANO-3',
          type: 'order',
          severity: 'high',
          description: 'Unusual surge in Rebar orders - 3x normal volume',
          detectedAt: new Date(Date.now() - 172800000).toISOString(),
          material: 'Rebars/Rods',
          value: 1200,
          expected: 400
        },
        {
          id: 'ANO-4',
          type: 'inventory',
          severity: 'low',
          description: 'Slag accumulation above normal levels',
          detectedAt: new Date(Date.now() - 259200000).toISOString(),
          material: 'Slag',
          value: 22000,
          expected: 15000
        }
      ];

      setOrders(mockOrders);
      setForecast(mockForecast);
      setStock(mockStock);
      setAnomalies(mockAnomalies);
      setLoading(false);
    };

    setTimeout(generateMockData, 1500);
  }, []);

  const shortageOrders = orders.filter(order => !order.canFulfill);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#f8fafc'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '3rem',
            height: '3rem',
            border: '3px solid #334155',
            borderTop: '3px solid #f97316',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <h2 style={{ margin: '0 0 0.5rem 0' }}>🤖 AI/ML Model Processing...</h2>
          <p style={{ margin: '0.5rem 0', color: '#e2e8f0' }}>Training LSTM forecasting model on 14 materials</p>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', margin: '0.5rem 0' }}>
            Analyzing historical patterns • Detecting anomalies • Predicting trends
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      color: '#f8fafc'
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #334155',
        padding: '1.5rem 2rem'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem'
        }}>
          <h1 style={{
            fontSize: '1.8rem',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #f97316, #fb923c)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            🏭 Steel Mill Material Readiness & AI Forecasting
          </h1>
          
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{orders.length}</div>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Total Orders</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ef4444' }}>
                {shortageOrders.length}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Shortages</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stock.length}</div>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Stock Items</div>
            </div>
          </div>
        </div>
        
        {shortageOrders.length > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '1rem',
            borderRadius: '0.75rem',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#fca5a5'
          }}>
            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
            <div>
              <strong>Material Shortage Alert:</strong> {shortageOrders.length} orders cannot be fulfilled
            </div>
          </div>
        )}
      </header>

      {/* Navigation Tabs */}
      <nav style={{
        display: 'flex',
        padding: '0 2rem',
        background: 'rgba(15, 23, 42, 0.6)',
        borderBottom: '1px solid #334155'
      }}>
        {[
          { id: 'stockyards', name: 'Stockyard Status', icon: '🏭' },
          { id: 'orders', name: 'Order-Stock Matrix', icon: '📋' },
          { id: 'order-splitting', name: 'Order Splitting', icon: '🚚' },
          { id: 'forecast', name: 'AI Forecast Engine', icon: '🤖' },
          { id: 'anomalies', name: 'Anomaly Detection', icon: '⚠️' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '1rem 1.5rem',
              background: activeTab === tab.id ? 'rgba(249, 115, 22, 0.1)' : 'none',
              border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid #f97316' : '2px solid transparent',
              color: activeTab === tab.id ? '#f97316' : '#94a3b8',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab.id && e.currentTarget.style) {
                e.currentTarget.style.color = '#e2e8f0';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab.id && e.currentTarget.style) {
                e.currentTarget.style.color = '#94a3b8';
                e.currentTarget.style.background = 'none';
              }
            }}
          >
            <span>{tab.icon}</span>
            {tab.name}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main style={{ padding: '2rem' }}>
        {activeTab === 'stockyards' && <StockyardsTab stock={stock} />}
        {activeTab === 'orders' && <OrdersTab orders={orders} />}
        {activeTab === 'order-splitting' && <OrderSplittingTab orders={orders} />}
        {activeTab === 'forecast' && <ForecastTab forecast={forecast} />}
        {activeTab === 'anomalies' && <AnomaliesTab anomalies={anomalies} />}
      </main>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}