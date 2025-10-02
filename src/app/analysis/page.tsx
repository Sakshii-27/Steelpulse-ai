'use client';

import { useState, useEffect, useRef } from 'react';

interface SuccessStory {
  id: string;
  title: string;
  scenario: string;
  problem: string;
  aiSolution: string;
  result: string;
  metrics: {
    revenue: number;
    penaltiesSaved: number;
    utilization: number;
    ordersCompleted: number;
  };
  visualData: any[];
}

const PerformanceAnalytics = () => {
  const [activeStory, setActiveStory] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [dashUrl, setDashUrl] = useState('http://localhost:8050');

  const successStories: SuccessStory[] = [
    {
      id: '1',
      title: "The ₹67 Lakh Miracle",
      scenario: "Tata Motors Emergency Order - 1,200 tons of finished steel",
      problem: "15 empty wagons sitting idle, 8-hour delivery window, ₹12L penalty risk",
      aiSolution: "AI identified 92% wagon utilization by combining with Adani Infra's coal shipment on same route",
      result: "Delivered 4 hours early, saved ₹8.7L in penalties, earned ₹42L additional revenue",
      metrics: {
        revenue: 4200000,
        penaltiesSaved: 870000,
        utilization: 92,
        ordersCompleted: 2
      },
      visualData: [
        { time: '08:00', wagons: 15, status: 'idle', utilization: 0 },
        { time: '08:30', wagons: 8, status: 'loading', utilization: 45 },
        { time: '09:15', wagons: 15, status: 'loading', utilization: 92 },
        { time: '10:00', wagons: 15, status: 'loaded', utilization: 92 }
      ]
    },
    {
      id: '2',
      title: "Rake Revolution",
      scenario: "Weekend Operations - Multiple small orders across different customers",
      problem: "Low wagon utilization (avg 58%), high per-ton costs, delayed deliveries",
      aiSolution: "AI bundled 6 small orders into optimized train sets with 87% average utilization",
      result: "Reduced transport costs by 34%, improved delivery reliability by 28%",
      metrics: {
        revenue: 2850000,
        penaltiesSaved: 520000,
        utilization: 87,
        ordersCompleted: 6
      },
      visualData: [
        { before: 58, after: 87, costReduction: 34, delayReduction: 28 }
      ]
    },
    {
      id: '3',
      title: "SLA Champions",
      scenario: "Monsoon Season - High risk of delivery delays",
      problem: "Historical 23% delay rate during monsoon, ₹45L in penalties last year",
      aiSolution: "AI predictive routing with 3-hour buffer, optimized loading sequences",
      result: "94% on-time delivery despite weather, saved ₹31L in potential penalties",
      metrics: {
        revenue: 3820000,
        penaltiesSaved: 3100000,
        utilization: 85,
        ordersCompleted: 18
      },
      visualData: [
        { month: 'Jun', delays: 23, penalties: 4500000 },
        { month: 'Jul', delays: 18, penalties: 3200000 },
        { month: 'Aug', delays: 8, penalties: 1200000 },
        { month: 'Sep', delays: 6, penalties: 800000 }
      ]
    }
  ];

  // Auto-play stories
  useEffect(() => {
    if (!isPlaying) return;
    
    const timer = setInterval(() => {
      setActiveStory((prev) => (prev + 1) % successStories.length);
    }, 8000);
    
    return () => clearInterval(timer);
  }, [isPlaying, successStories.length]);

  const currentStory = successStories[activeStory];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white p-6">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-400 via-red-500 to-orange-400 bg-clip-text text-transparent mb-4">
          SAIL Performance Intelligence
        </h1>
        <p className="text-xl text-gray-300 max-w-4xl mx-auto">
          Real-time analytics and optimization insights for steel logistics operations
        </p>
      </div>

      {/* Success Stories */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-orange-500/30 p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-orange-400">AI Success Stories</h2>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-4 py-2 bg-orange-500 rounded-lg hover:bg-orange-600 transition-all"
            >
              {isPlaying ? '⏸️ Pause' : '▶️ Play'}
            </button>
            <div className="flex space-x-2">
              {successStories.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveStory(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    activeStory === index ? 'bg-orange-500 scale-125' : 'bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Current Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl p-6 border border-orange-500/50">
              <h3 className="text-xl font-bold text-white mb-2">{currentStory.title}</h3>
              <p className="text-gray-300 mb-4">{currentStory.scenario}</p>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-xs">⚠️</span>
                  </div>
                  <div>
                    <h4 className="text-red-400 font-semibold">Challenge</h4>
                    <p className="text-gray-300 text-sm">{currentStory.problem}</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-xs">🤖</span>
                  </div>
                  <div>
                    <h4 className="text-green-400 font-semibold">AI Solution</h4>
                    <p className="text-gray-300 text-sm">{currentStory.aiSolution}</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-xs">💰</span>
                  </div>
                  <div>
                    <h4 className="text-blue-400 font-semibold">Result</h4>
                    <p className="text-gray-300 text-sm">{currentStory.result}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-lg font-bold text-green-400">
                  ₹{(currentStory.metrics.revenue / 100000).toFixed(1)}L
                </div>
                <div className="text-gray-400 text-xs">Revenue</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-lg font-bold text-orange-400">
                  ₹{(currentStory.metrics.penaltiesSaved / 100000).toFixed(1)}L
                </div>
                <div className="text-gray-400 text-xs">Saved</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-lg font-bold text-blue-400">
                  {currentStory.metrics.utilization}%
                </div>
                <div className="text-gray-400 text-xs">Utilization</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-center">
                <div className="text-lg font-bold text-purple-400">
                  {currentStory.metrics.ordersCompleted}
                </div>
                <div className="text-gray-400 text-xs">Orders</div>
              </div>
            </div>
          </div>

          {/* Visual Timeline */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h4 className="text-lg font-bold text-orange-400 mb-4">Optimization Timeline</h4>
            <div className="space-y-3">
              {currentStory.visualData.map((step: any, index: number) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{index + 1}</span>
                  </div>
                  <div className="flex-1 bg-gray-700 rounded-lg p-3">
                    {step.time && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-sm">{step.time}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-400">{step.wagons} wagons</span>
                          <span className={`px-2 py-1 rounded text-xs ${
                            step.status === 'loaded' ? 'bg-green-500' : 
                            step.status === 'loading' ? 'bg-orange-500' : 'bg-gray-500'
                          }`}>
                            {step.status}
                          </span>
                          <span className="text-orange-400 font-bold text-sm">{step.utilization}%</span>
                        </div>
                      </div>
                    )}
                    {step.before && (
                      <div className="grid grid-cols-2 gap-3 text-center">
                        <div>
                          <div className="text-red-400 text-xs">Before</div>
                          <div className="text-lg font-bold text-red-400">{step.before}%</div>
                        </div>
                        <div>
                          <div className="text-green-400 text-xs">After</div>
                          <div className="text-lg font-bold text-green-400">{step.after}%</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Impact Feed */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-orange-500/30 p-6 mb-8">
        <h3 className="text-xl font-bold text-orange-400 mb-4">Live Impact Feed</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            "🚀 AI optimized 8 wagons for Tata Motors - 91% utilization",
            "💰 ₹2.8L penalties avoided - Maruti Suzuki delivery 3 hours early",
            "🎯 12 empty wagons repurposed for Adani Infra emergency",
            "⏱️ Planning time reduced from 4 hours to 8 minutes",
            "📈 94% SLA compliance this week - best performance",
            "🔧 Predictive maintenance saved ₹4.2L in downtime",
            "🚂 6 orders combined into single train - 87% utilization",
            "🌧️ Monsoon routing avoided 18-hour Kolkata delay"
          ].map((message, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors">
              <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs">⚡</span>
              </div>
              <div className="text-gray-300 text-sm">{message}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dash Analytics Dashboard */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-orange-500/30 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-orange-400">Advanced Analytics Dashboard</h2>
          <div className="flex space-x-2">
            <input
              type="text"
              value={dashUrl}
              onChange={(e) => setDashUrl(e.target.value)}
              placeholder="Dash App URL"
              className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1 text-white text-sm"
            />
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-1 bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors text-sm"
            >
              Refresh
            </button>
          </div>
        </div>
        
        <div className="h-[800px] bg-black rounded-lg overflow-hidden">
          <iframe 
            src={dashUrl}
            width="100%"
            height="100%"
            className="border-0"
            title="SAIL Analytics Dashboard"
            onError={() => setDashUrl('http://localhost:8050')}
          />
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalytics;