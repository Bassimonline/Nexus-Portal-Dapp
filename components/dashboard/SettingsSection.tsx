
import React from 'react';
import { ReadingUnit } from '../../types';
import { Card } from '../ui/Card';

interface SettingsSectionProps {
    unit: ReadingUnit;
    setUnit: (unit: ReadingUnit) => void;
    months: number;
    setMonths: (months: number) => void;
    onCompute: () => void;
    isDisabled: boolean;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({ unit, setUnit, months, setMonths, onCompute, isDisabled }) => {
    return (
        <Card
            step={4}
            title="Configure & Compute Baseline"
            description="Adjust the settings for your baseline calculation, then click compute to generate your personalized water usage profile."
        >
            <div className="grid md:grid-cols-2 gap-6 items-start">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Preferred Unit</label>
                    <select 
                        value={unit} 
                        onChange={e => setUnit(e.target.value as ReadingUnit)} 
                        className="block w-full rounded-lg bg-slate-800/50 border-2 border-slate-700 shadow-inner focus:border-teal-500 focus:ring-2 focus:ring-teal-500/50 text-slate-100 text-base py-3 px-4"
                    >
                        <option value="gal">Gallons (gal)</option>
                        <option value="L">Liters (L)</option>
                        <option value="m3">Cubic meters (m³)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Baseline Window</label>
                    <input 
                        type="number" 
                        min={12} 
                        max={36} 
                        step={1} 
                        value={months} 
                        onChange={e => setMonths(Number(e.target.value))} 
                        className="block w-full rounded-lg bg-slate-800/50 border-2 border-slate-700 shadow-inner focus:border-teal-500 focus:ring-2 focus:ring-teal-500/50 text-slate-100 text-base py-3 px-4"
                    />
                    <p className="text-xs text-slate-500 mt-2">Months of history (24-36 recommended)</p>
                </div>
            </div>
            <div className="pt-6">
                <button 
                    onClick={onCompute}
                    disabled={isDisabled}
                    className="w-full h-12 rounded-xl px-5 text-white font-bold shadow-lg bg-teal-500 border-b-4 border-teal-700 transform transition-all duration-150 hover:bg-teal-600 active:bg-teal-600 active:translate-y-1 active:shadow-md active:border-b-0 disabled:bg-slate-500 disabled:border-slate-600 disabled:cursor-not-allowed disabled:translate-y-0"
                >
                    Compute Baseline
                </button>
            </div>
        </Card>
    );
};