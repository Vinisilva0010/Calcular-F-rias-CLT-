import React from 'react';

interface CardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-xl shadow-2xl p-6 md:p-8 w-full ${className}`}>
      <h2 className="text-2xl md:text-3xl font-bold text-gray-100 mb-6 text-center">{title}</h2>
      {children}
    </div>
  );
};

export default Card;
