import React from 'react';

interface CardProps {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, active = false, onClick, className = '' }) => {
  const isInteractive = !!onClick;
  
  return (
    <div
      onClick={onClick}
      className={`glass-card ${isInteractive ? 'interactive' : ''} ${active ? 'active' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
