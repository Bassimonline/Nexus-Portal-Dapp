import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '../ui/Card';
import { StatCard } from '../ui/StatCard';
import { WTRToken, Submission, BaselineResult } from '../../types';
import { Droplets, Wallet, ShieldCheck, ArrowRight, BarChart3 } from 'lucide-react';

interface DashboardPageProps {
    tokens: WTRToken[];
    latestSubmission: Submission | null;
    result: BaselineResult | null;
    onNavigate: (view: string) => void;
}

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

export const DashboardPage: React.FC<DashboardPageProps> = ({ tokens, latestSubmission, result, onNavigate }) => {
    // FIX: Correctly calculate total and active balances based on token policy. The 'amount' property does not exist on WTRToken.
    const totalBalance = tokens.reduce((sum, token) => {
        const amount = token.policy.type === 'fixed' 
            ? token.policy.fixedAmount 
            : token.policy.vestedAmount;
        return sum + (amount || 0);
    }, 0);
    
    const totalActiveBalance = tokens.reduce((sum, token) => {
        let activeAmount = 0;
        if (token.policy.type === 'fixed') {
            activeAmount = token.policy.fixedAmount || 0;
        } else { // 'vested'
            const elapsedMs = Date.now() - token.mintDate.getTime();
            const vestingPeriodMs = (token.policy.vestingPeriodDays || 365) * 24 * 60 * 60 * 1000;
            
            if (vestingPeriodMs <= 0) {
                activeAmount = token.policy.vestedAmount || 0;
            } else {
                const vestingProgress = Math.min(elapsedMs / vestingPeriodMs, 1);
                activeAmount = (token.policy.vestedAmount || 0) * vestingProgress;
            }
        }
        return sum + activeAmount;
    }, 0);

    const isVerificationComplete = latestSubmission?.status === 'Approved';
    const isBaselineComputed = result !== null;

    let ctaText = "Start Verification";
    let ctaTarget = "verification";
    let CtaIcon = ArrowRight;

    if (isVerificationComplete && !isBaselineComputed) {
        ctaText = "Compute Baseline";
        ctaTarget = "baseline";
        CtaIcon = BarChart3;
    } else if (isVerificationComplete && isBaselineComputed) {
        ctaText = "View Your Baseline";
        ctaTarget = "baseline";
        CtaIcon = BarChart3;
    }


    return (
        <motion.div 
            className="space-y-6"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        >
            <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6">
                <StatCard icon={<Wallet size={24}/>} label="Active $WTR Balance" value={totalActiveBalance.toFixed(4)} unit="$WTR" />
                <StatCard icon={<Droplets size={24}/>} label="Total Minted" value={totalBalance.toFixed(2)} unit="$WTR" />
                <StatCard icon={<ShieldCheck size={24}/>} label="Last Submission" value={latestSubmission?.status || 'None'} />
            </motion.div>
            
            <motion.div variants={itemVariants}>
                <Card>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div>
                            <h2 className="text-xl font-bold text-slate-100">Welcome to the Nexus Portal</h2>
                            <p className="text-slate-400 mt-1">
                                This is your hub for managing your water data and tokenized assets.
                            </p>
                        </div>
                        <button
                            onClick={() => onNavigate(ctaTarget)}
                            className="flex items-center justify-center gap-2 px-6 py-3 w-full md:w-auto rounded-xl text-white font-bold shadow-lg bg-teal-500 border-b-4 border-teal-700 transform transition-all duration-150 hover:bg-teal-600 active:bg-teal-600 active:translate-y-1 active:shadow-md active:border-b-0"
                        >
                            {ctaText} <CtaIcon size={18} />
                        </button>
                    </div>
                </Card>
            </motion.div>

             <motion.div variants={itemVariants}>
                <Card title="Your Next Steps">
                    <ul className="space-y-4">
                        <li className="flex items-start space-x-3">
                            <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm ${isVerificationComplete ? 'bg-teal-500 text-white' : 'bg-slate-700 text-slate-300'}`}>1</div>
                            <div>
                                <h3 className="font-semibold text-slate-200">Verify Your Data</h3>
                                <p className="text-sm text-slate-400">Connect a utility API or upload a document to begin the verification process.</p>
                            </div>
                        </li>
                         <li className="flex items-start space-x-3">
                            <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm ${isBaselineComputed ? 'bg-teal-500 text-white' : 'bg-slate-700 text-slate-300'}`}>2</div>
                            <div>
                                <h3 className="font-semibold text-slate-200">Compute Baseline & Mint Tokens</h3>
                                <p className="text-sm text-slate-400">Once your data is approved, compute your water usage baseline to mint your first $WTR tokens.</p>
                            </div>
                        </li>
                         <li className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm bg-slate-700 text-slate-300">3</div>
                            <div>
                                <h3 className="font-semibold text-slate-200">Manage Your Wallet</h3>
                                <p className="text-sm text-slate-400">View your tokens, see their retirement progress, and prepare for future marketplace actions.</p>
                            </div>
                        </li>
                    </ul>
                </Card>
             </motion.div>
        </motion.div>
    );
};