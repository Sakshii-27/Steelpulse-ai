import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card = ({ children, className = "", hover = true }: CardProps) => {
  return (
    <div className={`
      bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 
      border border-orange-500/20 shadow-2xl transition-all duration-300
      ${hover ? 'hover:border-orange-500/50 hover:scale-[1.02] hover:-translate-y-1' : ''}
      ${className}
    `}>
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`flex justify-between items-start mb-4 ${className}`}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <h3 className={`text-lg font-semibold text-white mb-1 ${className}`}>
    {children}
  </h3>
);

export const CardDescription = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <p className={`text-sm text-slate-400 ${className}`}>
    {children}
  </p>
);
