import React from 'react';
import { motion } from 'framer-motion';
import { FileCheck, Users, Settings, User, LogOut } from 'lucide-react';
import { NavItem } from '../ui/NavItem';

interface AdminSidebarProps {
    activeView: string;
    setActiveView: (view: string) => void;
    onDisconnect: () => void;
    onLogoutAdmin?: () => void;
}

const NexusLogo: React.FC = () => (
    <img src="https://nexuswater.kinsta.cloud/wp-content/uploads/2025/03/NEXUS-e1743263486416.png" alt="Nexus Logo" className="h-14 w-auto" />
);

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeView, setActiveView, onDisconnect, onLogoutAdmin }) => {
    return (
        <aside className="w-64 flex-shrink-0 bg-slate-900/80 backdrop-blur-lg border-r border-slate-800/50 flex flex-col h-screen sticky top-0">
            <div className="h-20 flex items-center px-6 border-b border-slate-800/50">
                <NexusLogo />
            </div>
            <div className="flex-1 p-4">
                <p className="px-4 pt-2 pb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Admin Menu</p>
                <nav className="space-y-2">
                    <ul>
                        <NavItem
                            icon={<FileCheck size={20} />}
                            label="Submissions"
                            isActive={activeView === 'submissions'}
                            onClick={() => setActiveView('submissions')}
                        />
                        <NavItem
                            icon={<Users size={20} />}
                            label="User Management"
                            isActive={activeView === 'users'}
                            onClick={() => setActiveView('users')}
                        />
                        <NavItem
                            icon={<Settings size={20} />}
                            label="System Settings"
                            isActive={activeView === 'settings'}
                            onClick={() => setActiveView('settings')}
                        />
                    </ul>
                </nav>
            </div>
            <div className="p-4 border-t border-slate-800/50 space-y-4">
                {onLogoutAdmin && (
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onLogoutAdmin}
                        className="w-full flex items-center justify-center px-3 py-2 bg-slate-800/50 hover:bg-slate-700/50 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
                    >
                        <User size={16} className="mr-2" />
                        Back to User View
                    </motion.button>
                )}
                <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onDisconnect} 
                    className="w-full flex items-center justify-center px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                    <LogOut size={16} className="mr-2"/>
                    Disconnect
                </motion.button>
            </div>
        </aside>
    );
};