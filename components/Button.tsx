import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}) => {
  const baseStyle = "px-6 py-3 rounded-2xl font-bold transition-all transform hover:scale-105 active:scale-95 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]";
  
  const variants = {
    primary: "bg-matcha-500 text-white hover:bg-matcha-300 border-2 border-matcha-700",
    secondary: "bg-cream text-stone-700 border-2 border-stone-300 hover:bg-white",
    danger: "bg-red-400 text-white border-2 border-red-600 hover:bg-red-300",
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};