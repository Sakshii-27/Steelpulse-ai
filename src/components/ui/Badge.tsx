import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "success" | "warning" | "error" | "info" | "default";
  className?: string;
}

export const Badge = ({ 
  children, 
  variant = "default", 
  className = "" 
}: BadgeProps) => {
  const variants = {
    success: "bg-green-500/20 text-green-400 border-green-500/30",
    warning: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    error: "bg-red-500/20 text-red-400 border-red-500/30",
    info: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    default: "bg-slate-700 text-slate-300 border-slate-600",
  };

  return (
    <span className={`
      px-3 py-1 rounded-full text-xs font-bold uppercase border
      ${variants[variant]}
      ${className}
    `}>
      {children}
    </span>
  );
};
