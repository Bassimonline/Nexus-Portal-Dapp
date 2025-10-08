
import React from 'react';
import { Users, Home } from 'lucide-react';
import { Card } from '../ui/Card';

interface OccupancySectionProps {
    occupants: number;
    setOccupants: (n: number) => void;
    propertySize: number;
    setPropertySize: (n: number) => void;
}

const InputField: React.FC<{ icon: React.ReactNode, label: string, value: number, onChange: (val: number) => void, unit: string, placeholder: string }> = ({ icon, label, value, onChange, unit, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
        <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                {icon}
            </div>
            <input
                type="number"
                value={value || ''}
                onChange={e => onChange(parseInt(e.target.value, 10) || 0)}
                placeholder={placeholder}
                className="block w-full rounded-lg bg-slate-800/50 border-2 border-slate-700 shadow-inner focus:border-teal-500 focus:ring-2 focus:ring-teal-500/50 text-slate-100 text-base py-3 px-4 pl-12"
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 text-sm">
                {unit}
            </div>
        </div>
    </div>
);

export const OccupancySection: React.FC<OccupancySectionProps> = ({ occupants, setOccupants, propertySize, setPropertySize }) => {
    return (
        <Card
            step={3}
            title="Add Property Details"
            description="Provide optional context about your property to help create a more accurate and comparable baseline."
        >
            <div className="grid md:grid-cols-2 gap-6">
                <InputField
                    label="Number of Occupants"
                    icon={<Users size={20} />}
                    value={occupants}
                    onChange={setOccupants}
                    unit="people"
                    placeholder="e.g., 4"
                />
                <InputField
                    label="Property Size"
                    icon={<Home size={20} />}
                    value={propertySize}
                    onChange={setPropertySize}
                    unit="sq. ft."
                    placeholder="e.g., 2000"
                />
            </div>
             <p className="text-xs text-slate-500 mt-4 text-center">This information helps normalize your data and will be used for future efficiency insights.</p>
        </Card>
    );
};