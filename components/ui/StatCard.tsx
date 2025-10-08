
import React from 'react';
import { motion } from 'framer-motion';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit?: string;
}

const statCardVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 }
};

export const StatCard: React.FC<StatCardProps> = ({ icon, label, value, unit }) => {
  return (
    <motion.div 
      variants={statCardVariants}
      className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 flex items-center space-x-4 shadow-lg"
    >
      <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-teal-500/10 rounded-full text-teal-400">
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-400 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-100">
          {value} <span className="text-lg font-medium text-slate-400">{unit}</span>
        </p>
      </div>
    </motion.div>
  );
};