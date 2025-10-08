import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../ui/Card';
import { WTRToken } from '../../types';
import { Wallet, Droplets, Zap, Store, Layers, Check, Clock } from 'lucide-react';

const TokenCard: React.FC<{ token: WTRToken }> = ({ token }) => {
  const { policy, mintDate } = token;

  if (policy.type === 'fixed') {
    return (
      <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-700/60">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-slate-400">
            Minted on {mintDate.toLocaleDateString()}
          </span>
          <span className="text-sm font-bold text-teal-400 bg-teal-500/10 px-2 py-1 rounded-full flex items-center gap-1.5">
            <Check size={14} /> Fixed
          </span>
        </div>
        <p className="text-xl font-bold text-slate-100">{policy.fixedAmount.toFixed(2)} <span className="text-lg font-medium text-slate-400">$WTR</span></p>
        <p className="text-xs text-slate-500 mt-1">This is a one-time, fully unlocked token mint.</p>
      </div>
    );
  }

  // Vested Token Logic
  const [elapsed, setElapsed] = useState(Date.now() - mintDate.getTime());

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed(Date.now() - mintDate.getTime());
    }, 1000);
    return () => clearInterval(timer);
  }, [mintDate]);

  const vestingPeriodMs = (policy.vestingPeriodDays || 365) * 24 * 60 * 60 * 1000;
  const vestingProgress = vestingPeriodMs > 0 ? Math.min(elapsed / vestingPeriodMs, 1) : 1;
  const vestedAmount = (policy.vestedAmount || 0) * vestingProgress;
  const remainingDays = Math.max(0, policy.vestingPeriodDays - (elapsed / (1000 * 60 * 60 * 24)));

  return (
    <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-700/60">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-slate-400">
          Minted on {mintDate.toLocaleDateString()}
        </span>
        <span className="text-sm font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded-full flex items-center gap-1.5">
            <Clock size={14} /> Vested
        </span>
      </div>
      <div className="mb-2">
         <p className="text-xl font-bold text-slate-100">{vestedAmount.toFixed(4)} <span className="text-lg font-medium text-slate-400">/ {policy.vestedAmount.toFixed(2)} $WTR</span></p>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-2.5">
        <motion.div
          className="bg-blue-500 h-2.5 rounded-full"
          initial={{ width: `${vestingProgress * 100}%` }}
          animate={{ width: `${vestingProgress * 100}%` }}
          transition={{ duration: 1, ease: "linear" }}
        />
      </div>
      <p className="text-xs text-slate-500 mt-1 text-right">
        {remainingDays.toFixed(0)} days remaining
      </p>
    </div>
  );
};


const ActionButton: React.FC<{icon: React.ReactNode, title: string, subtitle: string, onClick?: () => void, comingSoon?: boolean}> = ({ icon, title, subtitle, onClick, comingSoon }) => (
    <button
        onClick={onClick}
        disabled={comingSoon}
        className="flex items-center w-full text-left p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors disabled:cursor-not-allowed group"
    >
        <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-slate-700/50 rounded-lg text-slate-400 mr-4 group-hover:bg-teal-500/20 group-hover:text-teal-300 transition-colors">
            {icon}
        </div>
        <div className="flex-grow">
            <h4 className="font-bold text-slate-100">{title}</h4>
            <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
        {comingSoon && <span className="text-xs font-semibold bg-slate-700 text-slate-300 px-2 py-1 rounded-full">Coming Soon</span>}
    </button>
)

interface TokenWalletSectionProps {
  tokens: WTRToken[];
}

export const TokenWalletSection: React.FC<TokenWalletSectionProps> = ({ tokens }) => {
    const totalAllocatedBalance = tokens.reduce((sum, token) => {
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

  return (
    <Card title="$WTR Token Wallet" description="Your minted $WTR tokens, representing verified water savings.">
        <div className="grid md:grid-cols-2 gap-6 mb-6 bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-teal-500/10 rounded-full text-teal-400">
                    <Wallet size={24} />
                </div>
                <div>
                    <p className="text-sm text-slate-400 font-medium">Active (Released) Balance</p>
                    <p className="text-2xl font-bold text-slate-100">
                    {totalActiveBalance.toFixed(4)} <span className="text-lg font-medium text-slate-400">$WTR</span>
                    </p>
                </div>
            </div>
            <div className="flex items-center space-x-4">
                 <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-slate-700/50 rounded-full text-slate-400">
                    <Droplets size={24} />
                </div>
                <div>
                    <p className="text-sm text-slate-400 font-medium">Total Allocated</p>
                    <p className="text-2xl font-bold text-slate-100">
                    {totalAllocatedBalance.toFixed(2)} <span className="text-lg font-medium text-slate-400">$WTR</span>
                    </p>
                </div>
            </div>
        </div>

        <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-200 mb-3">Token Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                 <ActionButton
                    icon={<Layers size={20} />}
                    title="Retire for Offset"
                    subtitle="Permanently retire tokens to claim an offset."
                    onClick={() => alert("This will permanently retire your tokens from circulation. (Simulation)")}
                />
                <ActionButton
                    icon={<Zap size={20} />}
                    title="Stake for Rewards"
                    subtitle="Lock up tokens to earn yield."
                    comingSoon
                />
                <ActionButton
                    icon={<Store size={20} />}
                    title="Enter Marketplace"
                    subtitle="Buy or sell $WTR tokens."
                    comingSoon
                />
            </div>
        </div>

        <div>
            <h3 className="text-lg font-semibold text-slate-200 mb-3">Minted Tokens</h3>
            <div className="space-y-4">
                {tokens.length > 0 ? (
                    tokens
                        .sort((a,b) => b.mintDate.getTime() - a.mintDate.getTime())
                        .map(token => <TokenCard key={token.id} token={token} />)
                ) : (
                    <p className="text-center text-slate-400 py-4">No tokens minted yet.</p>
                )}
            </div>
        </div>
    </Card>
  );
};