import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, CheckCircle, Power, AlertTriangle, Loader, KeyRound, XCircle, Download } from 'lucide-react';
import { Card } from '../ui/Card';
import { hashArrayBuffer } from '../../utils/cryptoUtils';
import { Submission, SubmissionStatus } from '../../types';
import { downloadSampleCSV } from '../../utils/sampleData';

interface DataVerificationSectionProps {
  onConnectUtility: (token: string) => void;
  onNewSubmission: (submission: Submission) => void;
  isUtilityConnected: boolean;
  latestSubmission: Submission | null;
  allowedFileTypes: string[];
  isConnecting: boolean;
  connectionProgress: string[];
  apiError: string;
  walletAddress: string;
}

const StatusIcon: React.FC<{ status: SubmissionStatus }> = ({ status }) => {
    switch(status) {
        case 'Processing': return <Loader className="w-5 h-5 text-blue-400 animate-spin" />;
        case 'Pending': return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
        case 'Approved': return <CheckCircle className="w-5 h-5 text-teal-400" />;
        case 'Rejected':
        case 'Failed':
            return <AlertTriangle className="w-5 h-5 text-red-400" />;
        default: return null;
    }
}

const ProcessingStep: React.FC<{ text: string, done: boolean, isError?: boolean }> = ({ text, done, isError }) => {
    let Icon;
    let colorClass;

    if (isError) {
        Icon = XCircle;
        colorClass = 'text-red-400';
    } else if (done) {
        Icon = CheckCircle;
        colorClass = 'text-teal-400';
    } else {
        Icon = Loader;
        colorClass = 'text-slate-400 animate-spin';
    }

    return (
        <div className={`flex items-center space-x-2 text-sm ${isError ? 'text-red-300' : done ? 'text-slate-300' : 'text-slate-400'}`}>
            <Icon size={16} className={colorClass} />
            <span>{text}</span>
        </div>
    );
};


const ApiTokenConnect: React.FC<{ 
    onConnect: (token: string) => void;
    isConnecting: boolean;
    connectionProgress: string[];
    apiError: string;
}> = ({ onConnect, isConnecting, connectionProgress, apiError }) => {
    const [token, setToken] = useState('');

    const handleConnect = () => {
        if (!token || isConnecting) return;
        onConnect(token);
    };

    if (isConnecting) {
        return (
            <div className="p-4 bg-slate-800/50 rounded-lg">
                <h4 className="font-semibold text-slate-200 mb-3">Connecting to Utility API...</h4>
                <div className="space-y-2">
                    {connectionProgress.map((step, index) => {
                        const isLastError = apiError && index === connectionProgress.length - 1;
                        return <ProcessingStep key={index} text={step} done={!isLastError} isError={isLastError} />;
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <p className="text-slate-400 text-sm">Enter your Access Token from a provider like <a href="https://utilityapi.com" target="_blank" rel="noopener noreferrer" className="text-teal-400 hover:underline font-semibold">UtilityAPI</a> to securely fetch your data.</p>
            {apiError && !isConnecting && (
                 <div className="bg-red-500/10 text-red-300 p-3 rounded-lg text-sm flex items-start gap-2">
                    <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0"/>
                    <span>{apiError}</span>
                 </div>
            )}
            <div>
                 <label htmlFor="api-token" className="block text-sm font-medium text-slate-300 mb-2">Access Token</label>
                 <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                      <KeyRound size={20} />
                    </div>
                    <input 
                        id="api-token"
                        type="password"
                        value={token} 
                        onChange={e => setToken(e.target.value)}
                        placeholder="paste your token here"
                        className="block w-full rounded-lg bg-slate-800/50 border-2 border-slate-700 shadow-inner focus:border-teal-500 focus:ring-2 focus:ring-teal-500/50 text-slate-100 text-base py-3 px-4 pl-12"
                    />
                 </div>
            </div>
            <button 
                onClick={handleConnect}
                disabled={!token || isConnecting}
                className="flex w-full items-center justify-center gap-3 rounded-xl px-4 py-3 bg-blue-600 text-white font-bold shadow-lg transform transition-all duration-150 hover:shadow-xl active:translate-y-1 active:shadow-md border-b-4 border-blue-800 active:border-b-0 disabled:bg-slate-500 disabled:border-slate-600 disabled:cursor-not-allowed disabled:translate-y-0"
            >
                <Power className="w-5 h-5" />
                <span>Connect Account</span>
            </button>
        </div>
    );
};

export const DataVerificationSection: React.FC<DataVerificationSectionProps> = ({ 
    onConnectUtility, 
    onNewSubmission, 
    isUtilityConnected, 
    latestSubmission, 
    allowedFileTypes,
    isConnecting,
    connectionProgress,
    apiError,
    walletAddress
}) => {
  const [activeTab, setActiveTab] = useState<'api' | 'upload'>('api');
  const [processingSteps, setProcessingSteps] = useState<string[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const newSubmission: Submission = {
      id: `sub-${Date.now()}`,
      walletAddress: walletAddress,
      fileName: file.name,
      fileHash: '',
      fileType: file.type,
      status: 'Processing',
      ocrResult: {},
      fraudScore: 0,
      timestamp: new Date(),
    };
    onNewSubmission(newSubmission);

    const steps = ["Hashing file...", "Scanning for malware...", "Performing OCR...", "Analyzing for fraud...", "Pending admin review"];
    setProcessingSteps([]);
    for (let i = 0; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 750));
        setProcessingSteps(prev => [...prev, steps[i]]);
    }
    
    let finalStatus: SubmissionStatus = 'Pending';
    let fileHash = '';
    let fileContent: string | undefined = undefined;
    let previewUrl: string | undefined = undefined;

    try {
        const buffer = await file.arrayBuffer();
        fileHash = await hashArrayBuffer(buffer);
        if (file.type === 'text/csv') {
            fileContent = new TextDecoder().decode(buffer);
        } else if (file.type.startsWith('image/')) {
            const blob = new Blob([buffer], { type: file.type });
            previewUrl = URL.createObjectURL(blob);
        } else if (file.type === 'application/pdf') {
            const blob = new Blob([buffer], { type: 'application/pdf' });
            previewUrl = URL.createObjectURL(blob);
        }
    } catch(e) {
        finalStatus = 'Failed';
    }

    onNewSubmission({ 
        ...newSubmission, 
        status: finalStatus,
        fileHash,
        fileContent,
        previewUrl,
        fraudScore: Math.round(5 + Math.random() * 20), // Simulate a low fraud score
        ocrResult: { // Simulate OCR
            accountNumber: `ACCT-${Math.floor(100000 + Math.random() * 900000)}`,
            billingPeriod: `${new Date().getFullYear()}-${String(new Date().getMonth()).padStart(2,'0')}`,
            usage: `${Math.floor(1000 + Math.random() * 5000)} gal`,
        }
    });

  }, [onNewSubmission, walletAddress]);

  const acceptConfig = useMemo(() => {
    return allowedFileTypes.reduce((acc, mimeType) => {
        acc[mimeType] = [];
        return acc;
    }, {} as {[key: string]: string[]});
  }, [allowedFileTypes]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptConfig,
    maxFiles: 1,
    multiple: false,
    onDragEnter: () => {},
    onDragOver: () => {},
    onDragLeave: () => {}
  });
  
  const renderContent = () => {
    if (isUtilityConnected) {
      return (
        <div className="text-center p-8 bg-slate-800/50 rounded-xl">
          <CheckCircle className="w-12 h-12 text-teal-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-100">Utility Connected Successfully</h3>
          <p className="text-slate-400">We have fetched your historical water usage data. Proceed to the next step to compute your baseline.</p>
        </div>
      );
    }
    
    if (latestSubmission) {
      return (
         <div className="text-left p-6 bg-slate-800/50 rounded-xl space-y-3">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-100">Submission Status</h3>
                <div className="flex items-center space-x-2 font-medium">
                   <StatusIcon status={latestSubmission.status} />
                   <span>{latestSubmission.status}</span>
                </div>
            </div>
            <p className="text-sm text-slate-400 break-all"><b>File:</b> {latestSubmission.fileName}</p>
            <p className="text-xs text-slate-500 font-mono break-all"><b>SHA-256:</b> {latestSubmission.fileHash || 'Calculating...'}</p>
            {latestSubmission.status === 'Processing' && (
                <div className="pt-2 space-y-2">
                    {processingSteps.map((step, index) => (
                        <ProcessingStep key={index} text={step} done={true} />
                    ))}
                </div>
            )}
            {latestSubmission.status === 'Pending' && <p className="text-sm text-yellow-400 pt-2">Your document has been submitted and is awaiting review by an administrator.</p>}
            {latestSubmission.status === 'Approved' && <p className="text-sm text-teal-400 pt-2">Your document has been approved! We've loaded your data and minted your $WTR tokens.</p>}
            {latestSubmission.status === 'Rejected' && <p className="text-sm text-red-400 pt-2">Your submission was rejected. Please try uploading a clearer document or contact support.</p>}
         </div>
      );
    }
    
    return (
       <>
         <div className="flex border-b border-slate-700/80 mb-4">
            <button onClick={() => setActiveTab('api')} className={`px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'api' ? 'border-b-2 border-teal-500 text-teal-400' : 'text-slate-400 hover:text-white'}`}>API Connection</button>
            <button onClick={() => setActiveTab('upload')} className={`px-4 py-2 text-sm font-semibold transition-colors ${activeTab === 'upload' ? 'border-b-2 border-teal-500 text-teal-400' : 'text-slate-400 hover:text-white'}`}>Manual Upload</button>
         </div>
         {activeTab === 'api' ? (
            <ApiTokenConnect 
                onConnect={onConnectUtility} 
                isConnecting={isConnecting}
                connectionProgress={connectionProgress}
                apiError={apiError}
            />
         ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">Upload your water usage CSV file</p>
                <button
                  onClick={downloadSampleCSV}
                  className="flex items-center space-x-2 px-3 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>Download Sample CSV</span>
                </button>
              </div>
              <div {...getRootProps()} className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-600 rounded-xl cursor-pointer bg-slate-800/50 hover:bg-slate-800 transition-colors">
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-10 h-10 mb-3 text-slate-500" />
                  <p className="mb-2 text-sm text-slate-400">
                      {isDragActive ? "Drop the files here..." : <><span className="font-semibold text-slate-300">Click to upload</span> or drag and drop</>}
                  </p>
                  <p className="text-xs text-slate-500">{allowedFileTypes.map(t => t.split('/')[1].toUpperCase()).join(', ')} files</p>
                </div>
              </div>
            </div>
         )}
       </>
    );
  }

  return (
    <Card
      step={2}
      title="Verify Water Data"
      description="Connect your utility account via API (recommended) or manually upload a water bill document."
    >
        {renderContent()}
    </Card>
  );
};