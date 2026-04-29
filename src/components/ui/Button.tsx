import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "hero" | "cta" | "outline" | "magnetic";
  size?: "default" | "sm" | "lg" | "xl";
  children: React.ReactNode;
}

export const Button = ({ 
  children, 
  variant = "magnetic", 
  size = "default", 
  className = "", 
  ...props 
}: ButtonProps) => {
  const baseStyles = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:pointer-events-none disabled:opacity-50";
  
  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    default: "bg-orange-500 text-white hover:bg-orange-600 shadow-lg hover:shadow-[0_0_30px_rgba(255,107,0,0.4)]",
    hero: "bg-gradient-to-r from-orange-500 to-orange-700 text-white hover:shadow-[0_0_40px_rgba(255,107,0,0.5)] hover:scale-105 font-bold",
    cta: "bg-gradient-to-br from-green-400 to-green-600 text-white hover:shadow-[0_0_40px_rgba(0,255,136,0.4)] hover:scale-105 font-bold",
    outline: "border-2 border-orange-500/30 bg-transparent text-white hover:bg-orange-500/10 hover:border-orange-500",
    magnetic: "relative bg-slate-700 text-white border border-orange-500/20 hover:border-orange-500 hover:bg-slate-600 hover:shadow-[0_0_30px_rgba(255,107,0,0.3)]",
  };
  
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
