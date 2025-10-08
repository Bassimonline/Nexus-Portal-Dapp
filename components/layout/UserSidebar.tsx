import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, ShieldCheck, BarChart3, Wallet, UserCog, LogOut } from 'lucide-react';
import { NavItem } from '../ui/NavItem';

interface UserSidebarProps {
    activeView: string;
    setActiveView: (view: string) => void;
    walletAddress: string | null;
    onDisconnect: () => void;
}

const NexusLogo: React.FC = () => (
    <img src="https://nexuswater.kinsta.cloud/wp-content/uploads/2025/03/NEXUS-e1743263486416.png" alt="Nexus Logo" className="h-14 w-auto" />
);

export const UserSidebar: React.FC<UserSidebarProps> = ({ activeView, setActiveView, walletAddress, onDisconnect }) => {
    const truncateAddress = (addr: string) => `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;

    return (
        <aside className="w-64 flex-shrink-0 bg-slate-900/80 backdrop-blur-lg border-r border-slate-800/50 flex flex-col h-screen sticky top-0">
            <div className="h-20 flex items-center px-6 border-b border-slate-800/50">
                <NexusLogo />
            </div>
            <nav className="flex-1 p-4 space-y-2">
                <ul>
                    <NavItem
                        icon={<LayoutDashboard size={20} />}
                        label="Dashboard"
                        isActive={activeView === 'dashboard'}
                        onClick={() => setActiveView('dashboard')}
                    />
                    <NavItem
                        icon={<ShieldCheck size={20} />}
                        label="Verification"
                        isActive={activeView === 'verification'}
                        onClick={() => setActiveView('verification')}
                    />
                     <NavItem
                        icon={<BarChart3 size={20} />}
                        label="Baseline"
                        isActive={activeView === 'baseline'}
                        onClick={() => setActiveView('baseline')}
                    />
                    <NavItem
                        icon={<Wallet size={20} />}
                        label="Wallet"
                        isActive={activeView === 'wallet'}
                        onClick={() => setActiveView('wallet')}
                    />
                </ul>
            </nav>
            <div className="p-4 border-t border-slate-800/50 space-y-4">
                {walletAddress && (
                    <div className="text-left">
                        <div className="p-3 bg-slate-800 rounded-lg">
                           <span className="text-xs text-slate-400">Connected Wallet</span>
                           <p className="text-sm font-medium text-teal-400 font-mono break-all">{truncateAddress(walletAddress)}</p>
                        </div>
                        <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onDisconnect} 
                            className="w-full mt-2 flex items-center justify-center px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                            <LogOut size={16} className="mr-2"/>
                            Disconnect
                        </motion.button>
                    </div>
                )}
            </div>
        </aside>
    );
};