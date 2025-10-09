"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Zap, TrendingUp, Clock, Target, AlertCircle, TrendingDown, 
  Brain, Boxes, Truck, Trophy, Shield, DollarSign, Package,
  ArrowRight, Calendar, FileText, Mail
} from "lucide-react";
import { useRouter } from 'next/navigation';

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "hero" | "cta" | "outline" | "magnetic";
  size?: "default" | "sm" | "lg" | "xl";
  children: React.ReactNode;
}

// Button Component with proper TypeScript
const Button = ({ 
  children, 
  variant = "magnetic", 
  size = "default", 
  className = "", 
  ...props 
}: ButtonProps) => {
  const baseStyles = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:pointer-events-none disabled:opacity-50";
  
  // Define variants with proper typing
  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    default: "bg-orange-500 text-white hover:bg-orange-600 shadow-lg hover:shadow-[0_0_30px_rgba(255,107,0,0.4)]",
    hero: "bg-gradient-to-r from-orange-500 to-orange-700 text-white hover:shadow-[0_0_40px_rgba(255,107,0,0.5)] hover:scale-105 font-bold",
    cta: "bg-gradient-to-br from-green-400 to-green-600 text-white hover:shadow-[0_0_40px_rgba(0,255,136,0.4)] hover:scale-105 font-bold",
    outline: "border-2 border-orange-500/30 bg-transparent text-white hover:bg-orange-500/10 hover:border-orange-500",
    magnetic: "relative bg-slate-700 text-white border border-orange-500/20 hover:border-orange-500 hover:bg-slate-600 hover:shadow-[0_0_30px_rgba(255,107,0,0.3)]",
  };
  
  // Define sizes with proper typing
  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    default: "h-11 px-6 py-2",
    sm: "h-9 px-4 text-xs",
    lg: "h-14 px-10 text-base",
    xl: "h-16 px-12 text-lg",
  };
  
  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Navigation Component
const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter(); // Add this

  const handleLogin = () => {
    router.push('/Injestion'); // Navigate to Injestion page
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-slate-900/95 backdrop-blur-xl shadow-lg border-b border-orange-500/10" : "bg-transparent"}`}>
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-700 rounded-lg flex items-center justify-center animate-pulse">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold">
              <span className="text-orange-500">SteelPulse</span>
              <span className="text-white"> AI</span>
            </h1>
          </div>
          <Button variant="hero" size="lg" onClick={handleLogin}>Login</Button> {/* Add onClick */}
        </div>
      </div>
    </nav>
  );
};

// Hero Section Component
const HeroSection = () => {
  const [displayedText, setDisplayedText] = useState("");
  const fullText = "Let AI plan the route before delays plan your losses";
  const [currentIndex, setCurrentIndex] = useState(0);
  const router = useRouter(); // Add this

  const handleLogin = () => {
    router.push('/Injestion'); // Navigate to Injestion page
  };

  useEffect(() => {
    if (currentIndex < fullText.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(fullText.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex]);

  const metrics = [
    { icon: Target, value: "92%", label: "Wagon Utilization", gradient: "from-green-400 to-green-600" },
    { icon: TrendingUp, value: "₹67L", label: "Saved Monthly", gradient: "from-orange-500 to-orange-700" },
    { icon: Clock, value: "94%", label: "On-Time Delivery", gradient: "from-blue-400 to-blue-600" },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/railway.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/70 to-slate-900/80" />
        <div className="absolute top-0 left-0 right-0 h-[500px] bg-[radial-gradient(ellipse_at_top,_rgba(255,107,0,0.1),_transparent_70%)]" />
      </div>

      <div className="container mx-auto px-6 py-20 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="inline-block min-h-[1.2em] bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 bg-clip-text text-transparent">
              {displayedText}
              <span className="inline-block w-1 h-[0.9em] bg-orange-500 ml-1 animate-pulse" />
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-orange-100 mb-12 max-w-3xl mx-auto font-medium">
            Achieve 92%+ wagon utilization and save crores in penalties with intelligent AI optimization
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button variant="hero" size="xl" onClick={handleLogin}>Sign Up</Button> {/* Add onClick */}
            <Button variant="outline" size="xl">View Case Study</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {metrics.map((metric, index) => (
              <div key={index} className="bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-orange-500/30 hover:border-orange-500/60 transition-all duration-300 hover:scale-105 shadow-2xl" style={{ animation: `float 3s ease-in-out infinite ${index * 0.2}s` }}>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.gradient} flex items-center justify-center mb-4 mx-auto`}>
                  <metric.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">{metric.value}</div>
                <div className="text-sm text-orange-200 font-medium">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Problem Statement Component
const ProblemStatement = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) setIsVisible(true); },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 bg-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,_rgba(239,68,68,0.05),_transparent_50%)]" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="inline-flex items-center gap-2 bg-red-500/10 text-red-500 px-4 py-2 rounded-full mb-4">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm font-semibold">The Industry Challenge</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
              Traditional Logistics is <span className="text-red-500">Costing You Crores</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Manual planning and inefficient wagon utilization leads to massive penalties and revenue loss
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className={`bg-slate-800/50 rounded-2xl p-8 border-2 border-red-500/30 transition-all duration-700 ${isVisible ? "opacity-100 -translate-x-0" : "opacity-0 -translate-x-12"}`}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-red-500">Before</h3>
                  <p className="text-sm text-gray-400">Traditional Methods</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { label: "Wagon Utilization", value: "58%" },
                  { label: "Monthly Penalties", value: "₹85L+" },
                  { label: "Manual Planning Time", value: "6+ hrs" },
                  { label: "Delivery Delays", value: "32%" }
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center p-4 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-300">{item.label}</span>
                    <span className="text-2xl font-bold text-red-500">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`bg-slate-800/50 rounded-2xl p-8 border-2 border-green-500/50 relative overflow-hidden transition-all duration-700 ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"}`}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-green-400/10 rounded-full blur-3xl" />
              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-green-400">After</h3>
                  <p className="text-sm text-gray-400">With Steel Pulse AI</p>
                </div>
              </div>
              <div className="space-y-4 relative z-10">
                {[
                  { label: "Wagon Utilization", value: "92%" },
                  { label: "Monthly Savings", value: "₹67L+" },
                  { label: "Auto Planning Time", value: "15 min" },
                  { label: "On-Time Delivery", value: "94%" }
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center p-4 bg-slate-900/50 rounded-lg">
                    <span className="text-gray-300">{item.label}</span>
                    <span className="text-2xl font-bold text-green-400">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Solution Showcase Component
const SolutionShowcase = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) setIsVisible(true); },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const features = [
    { icon: Brain, title: "AI Optimization Engine", description: "LSTM-powered forecasting predicts demand patterns and optimizes loading sequences in real-time", gradient: "from-orange-500 to-orange-700", delay: 0 },
    { icon: Boxes, title: "Smart Rake Formation", description: "Intelligent wagon sequencing maximizes utilization while meeting delivery constraints", gradient: "from-blue-400 to-blue-600", delay: 200 },
    { icon: Truck, title: "Road Intelligence", description: "Real-time tracking and dynamic rerouting ensures optimal first-mile and last-mile delivery", gradient: "from-green-400 to-green-600", delay: 400 },
  ];

  return (
    <section ref={sectionRef} className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,_rgba(255,107,0,0.08),_transparent_60%)]" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-full mb-4">
              <Brain className="w-4 h-4" />
              <span className="text-sm font-semibold">Powered by Advanced AI</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
              Three Pillars of <span className="text-orange-500">Intelligent Logistics</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Our AI-driven platform transforms complex logistics into simple, profitable outcomes
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className={`group bg-slate-800/50 rounded-2xl p-8 border border-orange-500/20 hover:border-orange-500/50 transition-all duration-500 hover:scale-105 hover:-translate-y-2 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: `${feature.delay}ms` }}>
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-500`} />
                <div className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 group-hover:text-orange-500 transition-colors text-white">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                <div className="mt-6 p-4 bg-slate-900/50 rounded-lg border border-orange-500/10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-2 bg-slate-700 rounded flex-1 mr-2 overflow-hidden">
                      <div className={`h-full bg-gradient-to-r ${feature.gradient}`} style={{ width: "75%" }} />
                    </div>
                    <span className="text-xs text-gray-400">Active</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-900/50 p-2 rounded">
                      <div className="text-gray-400">Efficiency</div>
                      <div className="font-bold text-green-400">92%</div>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded">
                      <div className="text-gray-400">Status</div>
                      <div className="font-bold text-blue-400">Live</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Success Stories Component
const SuccessStories = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const stories = [
    { icon: Trophy, title: "₹67 Lakh Miracle", company: "Tata Motors", result: "Saved ₹67L in demurrage penalties in one quarter", metric: "92%", metricLabel: "Wagon Utilization", quote: "Steel Pulse AI transformed our logistics from a cost center to a profit driver", gradient: "from-yellow-400 to-orange-500" },
    { icon: Zap, title: "Rake Revolution", company: "JSW Steel", result: "Weekend optimization increased throughput by 40%", metric: "15min", metricLabel: "Planning Time", quote: "What took hours now takes minutes. The AI handles complexity we couldn't manage manually", gradient: "from-orange-500 to-orange-700" },
    { icon: Shield, title: "SLA Champions", company: "Hindalco Industries", result: "Achieved 94% on-time delivery during monsoon season", metric: "94%", metricLabel: "On-Time Delivery", quote: "Even in challenging weather, Steel Pulse kept our supply chain running smoothly", gradient: "from-green-400 to-green-600" },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stories.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 bg-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,107,0,0.05),_transparent_70%)]" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-green-400/10 text-green-400 px-4 py-2 rounded-full mb-4">
              <Trophy className="w-4 h-4" />
              <span className="text-sm font-semibold">Proven Results</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
              Real Impact for <span className="text-orange-500">Industry Leaders</span>
            </h2>
          </div>

          <div className="relative h-[500px] mb-8">
            {stories.map((story, index) => (
              <div key={index} className={`absolute inset-0 transition-all duration-700 transform ${index === activeIndex ? "opacity-100 scale-100 z-10" : "opacity-0 scale-95 z-0 pointer-events-none"}`}>
                <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl p-10 border border-orange-500/20 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-8">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${story.gradient} flex items-center justify-center shadow-lg`}>
                        <story.icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-right">
                        <div className="text-4xl font-bold text-orange-500 mb-1">{story.metric}</div>
                        <div className="text-sm text-gray-400">{story.metricLabel}</div>
                      </div>
                    </div>
                    <h3 className="text-3xl font-bold mb-2 text-white">{story.title}</h3>
                    <div className="text-orange-500 font-semibold mb-4">{story.company}</div>
                    <p className="text-xl text-gray-300 mb-6">{story.result}</p>
                    <blockquote className="text-lg text-gray-400 italic border-l-4 border-orange-500 pl-4">
                      "{story.quote}"
                    </blockquote>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-3">
            {stories.map((_, index) => (
              <button key={index} onClick={() => setActiveIndex(index)} className={`h-2 rounded-full transition-all duration-300 ${index === activeIndex ? "w-12 bg-orange-500" : "w-2 bg-slate-700 hover:bg-orange-500/50"}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Impact Counter Component
const ImpactCounter = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [counts, setCounts] = useState({ revenue: 0, savings: 0, utilization: 0, orders: 0 });
  const sectionRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  const targets = { revenue: 340, savings: 267, utilization: 92, orders: 15000 };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && !hasAnimated.current) { setIsVisible(true); hasAnimated.current = true; } },
      { threshold: 0.3 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 2000;
    const steps = 60;
    const stepDuration = duration / steps;

    const intervals = Object.keys(targets).map((key) => {
      const target = targets[key as keyof typeof targets];
      const increment = target / steps;
      let current = 0;

      return setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(intervals[Object.keys(targets).indexOf(key)]);
        }
        setCounts((prev) => ({ ...prev, [key]: Math.floor(current) }));
      }, stepDuration);
    });

    return () => intervals.forEach(clearInterval);
  }, [isVisible]);

  const metrics = [
    { icon: TrendingUp, label: "Revenue Increase", value: `₹${counts.revenue}Cr+`, gradient: "from-green-400 to-green-600", suffix: "/year" },
    { icon: DollarSign, label: "Cost Savings", value: `₹${counts.savings}Cr+`, gradient: "from-orange-500 to-orange-700", suffix: "/year" },
    { icon: Target, label: "Avg Utilization", value: `${counts.utilization}%`, gradient: "from-blue-400 to-blue-600", suffix: "efficiency" },
    { icon: Package, label: "Orders Processed", value: `${counts.orders.toLocaleString()}+`, gradient: "from-yellow-400 to-orange-500", suffix: "/month" },
  ];

  return (
    <section ref={sectionRef} className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
              Real-Time <span className="text-orange-500">Impact Metrics</span>
            </h2>
            <p className="text-xl text-gray-400">Live data from our platform across all clients</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <div key={index} className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-orange-500/20 hover:border-orange-500/50 transition-all duration-300 hover:scale-105 ${isVisible ? "opacity-100 scale-100" : "opacity-0 scale-90"}`} style={{ transitionDelay: `${index * 100}ms` }}>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.gradient} flex items-center justify-center mb-4`}>
                  <metric.icon className="w-6 h-6 text-white" />
                </div>
                <div className="mb-2">
                  <div className="text-3xl font-bold text-orange-500">{metric.value}</div>
                  <div className="text-xs text-gray-400 mt-1">{metric.suffix}</div>
                </div>
                <div className="text-sm text-gray-300 font-medium">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Final CTA Component
const FinalCTA = () => {
  const router = useRouter(); // Add this

  const handleLogin = () => {
    router.push('/Injestion'); // Navigate to Injestion page
  };
  return (
    <section className="py-32 bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-green-400/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-white">
              Ready to Transform Your <span className="text-orange-500">Steel Logistics?</span>
            </h2>
            <p className="text-2xl text-gray-300 mb-4 max-w-3xl mx-auto">
              Join industry leaders saving crores with AI-powered optimization
            </p>
            <p className="text-lg text-gray-400">Start your transformation journey today. No commitments, just results.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              { icon: Calendar, title: "Login", description: "Access your dashboard and start optimizing", variant: "hero" as const, gradient: "from-orange-500 to-orange-700" },
              { icon: FileText, title: "Case Studies", description: "Download detailed reports of client success stories", variant: "cta" as const, gradient: "from-green-400 to-green-600" },
              { icon: Mail, title: "Contact Sales", description: "Discuss custom solutions for your organization", variant: "outline" as const, gradient: "from-blue-400 to-blue-600" },
            ].map((item, index) => (
              <div key={index} className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-orange-500/20 hover:border-orange-500/50 transition-all duration-300 hover:scale-105">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center mb-4`}>
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">{item.title}</h3>
                <p className="text-sm text-gray-400 mb-4">{item.description}</p>
                <Button variant={item.variant} className="w-full group">
                  {item.title === "Login" ? "Login Now" : item.title === "Case Studies" ? "Get Reports" : "Get in Touch"}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            ))}
          </div>

          <div className="text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-8 text-sm text-gray-400">
              {["ISO 27001 Certified", "99.9% Uptime SLA", "Enterprise Support", "Dedicated Success Manager"].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Main Page Component
export default function Page() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <Navigation />
      <main>
        <HeroSection />
        <ProblemStatement />
        <SolutionShowcase />
        <SuccessStories />
        <ImpactCounter />
        <FinalCTA />
      </main>
      
      <footer className="bg-slate-900 border-t border-orange-500/10 py-8">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-gray-400 text-sm">© 2025 Steel Pulse AI. All rights reserved.</div>
            <div className="flex gap-6 text-sm text-gray-400">
              <a href="#" className="hover:text-orange-500 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-orange-500 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-orange-500 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}
