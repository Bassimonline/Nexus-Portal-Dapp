import React from 'react';
import { motion } from 'framer-motion';
import { HardHat } from 'lucide-react';

export const MaintenancePage: React.FC = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 text-center p-4">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-4"
            >
                <HardHat className="w-20 h-20 text-yellow-400 mx-auto animate-bounce" />
                <h1 className="text-4xl font-extrabold text-slate-100">Down for Maintenance</h1>
                <p className="text-lg text-slate-400 max-w-md mx-auto">
                    We're currently performing some scheduled maintenance. We'll be back online shortly. Thank you for your patience!
                </p>
            </motion.div>
        </div>
    );
};
