
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Droplets, BarChart3, TrendingUp, TrendingDown, Info, Download } from 'lucide-react';
import { BaselineResult } from '../../types';
import { StatCard } from '../ui/StatCard';
import { Card } from '../ui/Card';

interface ResultsSectionProps {
  result: BaselineResult | null;
}

const sectionVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const Insight: React.FC<{icon: React.ReactNode, text: React.ReactNode}> = ({ icon, text }) => (
    <div className="flex items-start space-x-3 bg-slate-800/50 p-3 rounded-lg">
        <div className="flex-shrink-0 text-teal-400 mt-0.5">{icon}</div>
        <p className="text-sm text-slate-300">{text}</p>
    </div>
);

export const ResultsSection: React.FC<ResultsSectionProps> = ({ result }) => {
  const chartData = useMemo(() => {
    if (!result) return [];

    const actualUsageBuckets = new Map<number, number[]>();
    for (const r of result.readings) {
      const month = r.date.getMonth();
      if (!actualUsageBuckets.has(month)) {
        actualUsageBuckets.set(month, []);
      }
      actualUsageBuckets.get(month)!.push(r.volume);
    }

    const actualAvgByMonth: { [month: number]: number } = {};
    for (const [month, volumes] of actualUsageBuckets.entries()) {
      const avg = volumes.length > 0 ? volumes.reduce((a, b) => a + b, 0) / volumes.length : 0;
      actualAvgByMonth[month] = Number(avg.toFixed(2));
    }

    return result.byMonth.map((m) => ({
      name: m.label,
      'Baseline': m.avg,
      'Actual Usage': actualAvgByMonth[m.month] || 0,
    }));
  }, [result]);

  const keyInsights = useMemo(() => {
      if (!result) return null;
      const validMonths = result.byMonth.filter(m => m.avg > 0);
      if (validMonths.length === 0) return null;

      const peakMonth = validMonths.reduce((max, month) => month.avg > max.avg ? month : max);
      const lowMonth = validMonths.reduce((min, month) => month.avg < min.avg ? month : min);

      return { peakMonth, lowMonth };
  }, [result]);

  const handleDownload = () => {
    if (!result) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(result, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = "nexus-water-baseline-data.json";
    link.click();
  };

  return (
    <AnimatePresence>
      {result && (
        <motion.div
          initial="hidden"
          animate="visible"
          exit="hidden"
          variants={sectionVariants}
          className="space-y-6"
        >
          <motion.div variants={itemVariants}>
            <Card title="Computed Baseline Results" description="Here is your calculated water baseline based on the data and settings provided.">
                <div className="grid md:grid-cols-3 gap-6 mb-6">
                    <StatCard icon={<Calendar size={24}/>} label="Coverage" value={result.coverageMonths} unit="months" />
                    <StatCard icon={<Droplets size={24}/>} label="Avg Monthly Use" value={result.overallAvgMonthly} unit={`${result.unit}/mo`} />
                    <StatCard icon={<BarChart3 size={24}/>} label="Profile" value="12-Month" unit="Seasonal" />
                </div>
                <div className="w-full h-80">
                    <ResponsiveContainer>
                    <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                        <XAxis dataKey="name" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" unit={` ${result.unit}`} tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value as number)}/>
                        <Tooltip
                        cursor={{fill: 'rgba(100, 116, 139, 0.1)'}}
                        contentStyle={{
                            backgroundColor: 'rgba(15, 23, 42, 0.8)',
                            backdropFilter: 'blur(5px)',
                            border: '1px solid #334155',
                            borderRadius: '0.75rem',
                            color: '#f1f5f9'
                        }}
                        />
                        <Legend wrapperStyle={{color: '#f1f5f9'}}/>
                        <Bar dataKey="Baseline" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Actual Usage" fill="#64748b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>
          </motion.div>
          
          {keyInsights && (
             <motion.div variants={itemVariants}>
                <Card title="Key Insights">
                    <div className="grid md:grid-cols-2 gap-4">
                        <Insight icon={<TrendingUp size={20}/>} text={<>Your peak usage month is <b>{keyInsights.peakMonth.label}</b> with an average of <b>{keyInsights.peakMonth.avg} {result.unit}</b>.</>} />
                        <Insight icon={<TrendingDown size={20}/>} text={<>Your lowest usage month is <b>{keyInsights.lowMonth.label}</b> with an average of <b>{keyInsights.lowMonth.avg} {result.unit}</b>.</>} />
                        <Insight icon={<Info size={20}/>} text={<>Your baseline shows a seasonal pattern, which is typical for residential properties. This profile can be used to identify unusual spikes in future consumption.</>} />
                    </div>
                </Card>
             </motion.div>
          )}

          <motion.div variants={itemVariants}>
            <Card title="Export Baseline Data">
              <p className="text-sm text-slate-400 mb-4">Download your complete baseline analysis, including all readings and monthly averages, as a JSON file.</p>
               <button 
                    onClick={handleDownload}
                    className="flex w-full md:w-auto items-center justify-center gap-3 rounded-xl px-5 py-3 bg-slate-800 text-slate-200 font-bold shadow-lg transform transition-all duration-150 hover:shadow-xl hover:bg-slate-700 active:translate-y-px active:shadow-md border-b-2 border-slate-900"
                >
                    <Download size={18} />
                    <span>Download as JSON</span>
                </button>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
