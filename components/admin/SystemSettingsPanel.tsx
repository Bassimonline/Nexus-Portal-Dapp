import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Toggle } from '../ui/Toggle';
import { SystemSettings, MintingPolicy } from '../../types';
import { Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SystemSettingsPanelProps {
    settings: SystemSettings;
    onSave: (newSettings: SystemSettings) => void;
}

const FormField: React.FC<{ label: string, description: string, children: React.ReactNode }> = ({ label, description, children }) => (
    <div className="grid md:grid-cols-3 gap-4 items-start py-4 border-b border-slate-700/60 last:border-b-0">
        <div className="md:col-span-1">
            <h3 className="font-semibold text-slate-200">{label}</h3>
            <p className="text-sm text-slate-400">{description}</p>
        </div>
        <div className="md:col-span-2">
            {children}
        </div>
    </div>
);

const itemVariants = {
    hidden: { opacity: 0, x: -10, height: 0 },
    visible: { opacity: 1, x: 0, height: 'auto', transition: { duration: 0.3 } },
    exit: { opacity: 0, x: 10, height: 0, transition: { duration: 0.2 } },
};

export const SystemSettingsPanel: React.FC<SystemSettingsPanelProps> = ({ settings, onSave }) => {
    const [formState, setFormState] = useState(settings);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setFormState(settings);
    }, [settings]);

    const handleChange = (field: keyof SystemSettings, value: any) => {
        setFormState(prev => ({ ...prev, [field]: value }));
    };

    const handlePolicyChange = (field: keyof MintingPolicy, value: any) => {
        setFormState(prev => ({
            ...prev,
            mintingPolicy: {
                ...prev.mintingPolicy,
                [field]: value
            }
        }));
    };
    
    const handleFileTypesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const types = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
        handleChange('allowedFileTypes', types);
    };

    const handleSave = () => {
        onSave(formState);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <Card
            title="System Settings"
            description="Manage global settings for the DApp portal."
        >
            <div className="space-y-4">
                <FormField label="Maintenance Mode" description="Put the user portal into maintenance mode. Admins can still access the panel.">
                    <Toggle 
                        enabled={formState.maintenanceMode}
                        onChange={(val) => handleChange('maintenanceMode', val)}
                        label={formState.maintenanceMode ? 'Enabled' : 'Disabled'}
                    />
                </FormField>
                
                <FormField label="Token Minting Policy" description="Define how $WTR tokens are minted for approved submissions.">
                    <div className="space-y-4">
                        <div className="flex rounded-lg bg-slate-800/50 p-1">
                            <button
                                onClick={() => handlePolicyChange('type', 'fixed')}
                                className={`w-1/2 rounded-md py-2 text-sm font-semibold transition-colors ${formState.mintingPolicy.type === 'fixed' ? 'bg-teal-500 text-white shadow' : 'text-slate-300 hover:bg-slate-700/50'}`}
                            >
                                Fixed
                            </button>
                            <button
                                onClick={() => handlePolicyChange('type', 'vested')}
                                className={`w-1/2 rounded-md py-2 text-sm font-semibold transition-colors ${formState.mintingPolicy.type === 'vested' ? 'bg-blue-500 text-white shadow' : 'text-slate-300 hover:bg-slate-700/50'}`}
                            >
                                Vested
                            </button>
                        </div>
                        <AnimatePresence mode="wait">
                            {formState.mintingPolicy.type === 'fixed' ? (
                                <motion.div key="fixed" variants={itemVariants} initial="hidden" animate="visible" exit="exit" className="bg-slate-800/50 p-4 rounded-lg">
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Fixed Amount per Submission</label>
                                    <input 
                                        type="number" 
                                        min={1} 
                                        value={formState.mintingPolicy.fixedAmount}
                                        onChange={(e) => handlePolicyChange('fixedAmount', Number(e.target.value))}
                                        className="block w-full max-w-xs rounded-lg bg-slate-700/50 border-2 border-slate-600 shadow-inner focus:border-teal-500 focus:ring-2 focus:ring-teal-500/50 text-slate-100 py-2 px-3"
                                    />
                                    <p className="text-xs text-slate-500 mt-2">A flat amount of tokens minted instantly upon approval.</p>
                                </motion.div>
                            ) : (
                                <motion.div key="vested" variants={itemVariants} initial="hidden" animate="visible" exit="exit" className="bg-slate-800/50 p-4 rounded-lg space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-2">Total Vested Amount</label>
                                        <input 
                                            type="number" 
                                            min={1} 
                                            value={formState.mintingPolicy.vestedAmount}
                                            onChange={(e) => handlePolicyChange('vestedAmount', Number(e.target.value))}
                                            className="block w-full max-w-xs rounded-lg bg-slate-700/50 border-2 border-slate-600 shadow-inner focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 text-slate-100 py-2 px-3"
                                        />
                                        <p className="text-xs text-slate-500 mt-2">Total tokens allocated, released over time.</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-2">Vesting Period</label>
                                         <div className="relative max-w-xs">
                                            <input 
                                                type="number" 
                                                min={1} 
                                                value={formState.mintingPolicy.vestingPeriodDays}
                                                onChange={(e) => handlePolicyChange('vestingPeriodDays', Number(e.target.value))}
                                                className="block w-full rounded-lg bg-slate-700/50 border-2 border-slate-600 shadow-inner focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 text-slate-100 py-2 px-3 pr-16"
                                            />
                                             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 text-sm">
                                                days
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-2">Release Frequency</label>
                                        <select 
                                            value={formState.mintingPolicy.releaseFrequency}
                                            onChange={(e) => handlePolicyChange('releaseFrequency', e.target.value)}
                                            className="block w-full max-w-xs rounded-lg bg-slate-700/50 border-2 border-slate-600 shadow-inner focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 text-slate-100 py-2 px-3"
                                        >
                                            <option value="hourly">Hourly</option>
                                            <option value="daily">Daily</option>
                                            <option value="weekly">Weekly</option>
                                            <option value="monthly">Monthly</option>
                                        </select>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </FormField>

                <FormField label="Fraud Score Threshold" description="Submissions with a fraud score above this value will be highlighted for review.">
                     <div className="flex items-center gap-4">
                        <input 
                            type="range" 
                            min={0} 
                            max={100} 
                            value={formState.fraudScoreThreshold}
                            onChange={(e) => handleChange('fraudScoreThreshold', Number(e.target.value))}
                            className="w-full"
                        />
                        <span className="font-bold text-slate-200 w-12 text-center">{formState.fraudScoreThreshold}</span>
                     </div>
                </FormField>
                
                <FormField label="Allowed File Types" description="Comma-separated list of MIME types allowed for manual uploads (e.g., application/pdf, image/png).">
                     <input 
                        type="text" 
                        value={formState.allowedFileTypes.join(', ')}
                        onChange={handleFileTypesChange}
                        placeholder="application/pdf, image/png"
                        className="block w-full rounded-lg bg-slate-800/50 border-2 border-slate-700 shadow-inner focus:border-teal-500 focus:ring-2 focus:ring-teal-500/50 text-slate-100 py-2 px-3 font-mono text-sm"
                    />
                </FormField>
            </div>
            <div className="pt-6 mt-4 border-t border-slate-700/60 flex justify-end">
                <button 
                    onClick={handleSave}
                    className="flex items-center justify-center gap-2 px-6 py-2 rounded-lg text-white font-semibold shadow-md bg-teal-500 border-b-2 border-teal-700 transition-colors hover:bg-teal-600 disabled:bg-slate-500"
                    disabled={saved}
                >
                    <Save size={16} />
                    {saved ? 'Settings Saved!' : 'Save Settings'}
                </button>
            </div>
        </Card>
    );
};