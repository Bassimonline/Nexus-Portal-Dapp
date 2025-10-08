import React from 'react';
import { motion } from 'framer-motion';
import { Toggle } from '../ui/Toggle';

const NexusLogo: React.FC = () => (
  <img src="https://nexuswater.kinsta.cloud/wp-content/uploads/2025/03/NEXUS-e1743263486416.png" alt="Nexus Logo" className="h-14 w-auto" />
);


interface HeaderProps {
    walletAddress: string | null;
    onDisconnect: () => void;
    viewMode: 'user' | 'admin';
    setViewMode: (mode: 'user' | 'admin') => void;
    appLaunched: boolean;
    onLaunchApp: () => void;
    isAdminAuthenticated?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ walletAddress, onDisconnect, viewMode, setViewMode, appLaunched, onLaunchApp, isAdminAuthenticated = false }) => {

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.querySelector(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center">
            <NexusLogo />
          </div>
          <nav className="flex items-center space-x-4">
            <motion.a whileHover={{ y: -2 }} transition={{ type: 'spring', stiffness: 300 }} href="#features" onClick={(e) => handleScroll(e, "#features")} className="hidden md:block px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white transition-colors">Features</motion.a>
            <motion.a whileHover={{ y: -2 }} transition={{ type: 'spring', stiffness: 300 }} href="#how-it-works" onClick={(e) => handleScroll(e, "#how-it-works")} className="hidden md:block px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white transition-colors">How It Works</motion.a>
            <motion.a whileHover={{ y: -2 }} transition={{ type: 'spring', stiffness: 300 }} href="#faq" onClick={(e) => handleScroll(e, "#faq")} className="hidden md:block px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:text-white transition-colors">FAQ</motion.a>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLaunchApp}
              className="px-4 py-2 rounded-lg bg-teal-500 text-white font-semibold hover:bg-teal-600 transition-colors text-sm"
            >
                Launch Portal
            </motion.button>
          </nav>
        </div>
      </div>
    </header>
  );
};