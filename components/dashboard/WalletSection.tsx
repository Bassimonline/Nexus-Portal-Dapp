import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Wallet, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { QRCodeDisplay } from '../ui/QRCodeDisplay';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { xummWallet, XummSignInResult, XummPayloadResult } from '../../utils/xummWallet';
import { UserStorage } from '../../utils/userStorage';

interface WalletSectionProps {
    onConnectXaman: (walletAddress: string) => void;
}

type ConnectionState = 'idle' | 'generating' | 'waiting' | 'success' | 'error';

const WalletButton: React.FC<{ onClick: () => void; children: React.ReactNode; icon: React.ReactNode; disabled?: boolean }> = ({ onClick, children, icon, disabled = false }) => (
  <button 
    onClick={onClick} 
    disabled={disabled}
    className={`flex w-full items-center justify-center gap-3 rounded-xl px-4 py-3 font-bold shadow-lg transform transition-all duration-150 border-b-4 active:border-b-0 ${
      disabled 
        ? 'bg-slate-600 text-slate-400 border-slate-700 cursor-not-allowed' 
        : 'bg-slate-50 text-slate-900 border-slate-300 hover:shadow-xl active:translate-y-1 active:shadow-md'
    }`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

export const WalletSection: React.FC<WalletSectionProps> = ({ onConnectXaman }) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [qrData, setQrData] = useState<XummPayloadResult | null>(null);
  const [error, setError] = useState<string>('');
  const [connectedAccount, setConnectedAccount] = useState<string>('');

  const handleConnect = async () => {
    setConnectionState('generating');
    setError('');
    
    try {
      // Test XUMM connection first
      const isConnected = await xummWallet.ping();
      if (!isConnected) {
        throw new Error('Unable to connect to XUMM service');
      }

      // Create sign-in payload
      const payload = await xummWallet.createSignInPayload();
      setQrData(payload);
      setConnectionState('waiting');

      // Subscribe to payload updates
      await xummWallet.subscribeToPayload(payload.uuid, (result: XummSignInResult) => {
        if (result.success && result.account) {
          setConnectedAccount(result.account);
          setConnectionState('success');
          
          // Create and save user session
          UserStorage.createSession(result.account, result.account);
          
          // Call the parent callback after a brief delay to show success state
          setTimeout(() => {
            onConnectXaman(result.account);
          }, 2000);
        } else if (result.error) {
          setError(result.error);
          setConnectionState('error');
        }
      });

    } catch (err: any) {
      setError(err.message || 'Failed to initialize XUMM connection');
      setConnectionState('error');
    }
  };

  const handleRetry = () => {
    setConnectionState('idle');
    setQrData(null);
    setError('');
    setConnectedAccount('');
  };

  // Check for existing wallet connection on component mount
  useEffect(() => {
    const currentSession = UserStorage.getCurrentSession();
    if (currentSession && UserStorage.isSessionValid()) {
      setConnectedAccount(currentSession.walletAddress);
      setConnectionState('success');
      // Auto-connect with saved session
      setTimeout(() => {
        onConnectXaman(currentSession.walletAddress);
      }, 1000);
    }
  }, [onConnectXaman]);

  const renderContent = () => {
    switch (connectionState) {
      case 'generating':
        return (
          <div className="flex flex-col items-center py-8 space-y-4">
            <LoadingSpinner size="lg" className="text-blue-400" />
            <p className="text-slate-300">Generating QR code...</p>
          </div>
        );

      case 'waiting':
        return (
          <div className="flex flex-col items-center space-y-6">
            {qrData && <QRCodeDisplay qrCodeUrl={qrData.qrCodeUrl} />}
            <div className="flex items-center space-x-2 text-blue-400">
              <LoadingSpinner size="sm" />
              <span>Waiting for wallet signature...</span>
            </div>
            <button
              onClick={handleRetry}
              className="text-slate-400 hover:text-slate-300 text-sm underline"
            >
              Cancel and try again
            </button>
          </div>
        );

      case 'success':
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center py-8 space-y-4"
          >
            <CheckCircle className="w-16 h-16 text-green-400" />
            <h3 className="text-xl font-bold text-green-400">Wallet Connected!</h3>
            <p className="text-slate-300 text-center">
              Connected to: <span className="font-mono text-blue-400">{connectedAccount}</span>
            </p>
            <p className="text-sm text-slate-400">Redirecting to dashboard...</p>
          </motion.div>
        );

      case 'error':
        return (
          <div className="flex flex-col items-center py-8 space-y-4">
            <AlertCircle className="w-16 h-16 text-red-400" />
            <h3 className="text-xl font-bold text-red-400">Connection Failed</h3>
            <p className="text-slate-300 text-center">{error}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        );

      default:
        return (
          <div>
            <WalletButton 
              onClick={handleConnect} 
              icon={<img src="https://xumm.app/assets/icons/apple-touch-icon.png" alt="Xaman" className="w-6 h-6 rounded-md"/>}
            >
              Connect Xaman Wallet
            </WalletButton>
          </div>
        );
    }
  };

  return (
    <Card
      step={1}
      title="Connect a Wallet"
      description="Connect your Xaman wallet to create a secure identity on the Nexus platform. This is the first step to creating your water baseline."
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={connectionState}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}