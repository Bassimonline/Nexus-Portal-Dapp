
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  step?: number;
  description?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, step, description }) => {
  return (
    <section
      className={`bg-slate-900/50 backdrop-blur-lg border border-slate-700/60 rounded-2xl p-6 shadow-2xl space-y-4 ${className}`}
    >
      {title && (
        <div className="space-y-1 border-b border-slate-700/80 pb-4 mb-4">
          <h2 className="text-xl font-bold text-slate-100 flex items-center">
            {step && <span className="flex items-center justify-center bg-teal-500 text-white rounded-full w-7 h-7 text-sm font-bold mr-3">{step}</span>}
            {title}
          </h2>
          {description && <p className="text-sm text-slate-400 pl-10">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
};