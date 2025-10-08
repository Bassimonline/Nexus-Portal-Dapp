
import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Users, FileCheck, Wallet } from 'lucide-react';

import { Reading, ReadingUnit, BaselineResult, Submission, WTRToken, User, UserStatus, SystemSettings } from './types';
import { parseCSV } from './utils/csvParser';
import { computeBaselines } from './utils/baselineComputer';
import { getMockUsers, getMockSubmissions, getMockTokensForUsers } from './utils/mockData';
import * as utilityApi from './utils/utilityApi';
import { UserStorage } from './utils/userStorage';
import { AdminLogin } from "./components/admin/AdminLogin";

import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { UserSidebar } from './components/layout/UserSidebar';
import { AdminSidebar } from './components/layout/AdminSidebar';

import { WalletSection } from './components/dashboard/WalletSection';
import { DataVerificationSection } from './components/dashboard/DataVerificationSection';
import { OccupancySection } from "./components/dashboard/OccupancySection";
import { SettingsSection } from './components/dashboard/SettingsSection';
import { ResultsSection } from './components/dashboard/ResultsSection';
import { AdminPanel } from './components/dashboard/AdminPanel';
import { TokenWalletSection } from "./components/dashboard/TokenWalletSection";
import { LandingPage } from "./components/landing/LandingPage";
import { DashboardPage } from "./components/dashboard/DashboardPage";
import { UserManagementPanel } from "./components/admin/UserManagementPanel";
import { SystemSettingsPanel } from "./components/admin/SystemSettingsPanel";
import { MaintenancePage } from "./components/ui/MaintenancePage";
import { StatCard } from "./components/ui/StatCard";

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
};

const calculateActiveBalance = (tokens: WTRToken[]): number => {
    return tokens.reduce((sum, token) => {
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
};

export default function App() {
  const [appLaunched, setAppLaunched] = useState(false);
  const [viewMode, setViewMode] = useState<'user' | 'admin'>('user');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [currentRoute, setCurrentRoute] = useState('/');
  const [portalView, setPortalView] = useState('dashboard');
  const [adminView, setAdminView] = useState('submissions');
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  
  const [users, setUsers] = useState<User[]>(getMockUsers(15));

  const [submissions, setSubmissions] = useState<Submission[]>(() => getMockSubmissions(users));
  const [tokens, setTokens] = useState<WTRToken[]>(() => getMockTokensForUsers(submissions.filter(s => s.status === 'Approved')));
  
  const [readings, setReadings] = useState<Reading[]>([]);
  
  const [occupants, setOccupants] = useState<number>(0);
  const [propertySize, setPropertySize] = useState<number>(0);

  const [unit, setUnit] = useState<ReadingUnit>("gal");
  const [months, setMonths] = useState<number>(24);
  const [result, setResult] = useState<BaselineResult | null>(null);
  const [error, setError] = useState<string>("");

  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionProgress, setConnectionProgress] = useState<string[]>([]);
  
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
      maintenanceMode: false,
      mintingPolicy: {
        type: 'fixed',
        fixedAmount: 100,
        vestedAmount: 1200,
        vestingPeriodDays: 365,
        releaseFrequency: 'daily',
      },
      fraudScoreThreshold: 75,
      allowedFileTypes: ['application/pdf', 'image/png', 'image/jpeg', 'text/csv'],
  });

  // Memoized selectors for the logged-in user
  const userSubmissions = useMemo(() => submissions.filter(s => s.walletAddress === walletAddress), [submissions, walletAddress]);
  const userTokens = useMemo(() => tokens.filter(t => t.ownerAddress === walletAddress), [tokens, walletAddress]);
  const latestSubmission = useMemo(() => userSubmissions.length > 0 ? userSubmissions.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime())[0] : null, [userSubmissions]);
  const dataAvailable = readings.length > 0;

  // Memoized selectors for the admin panel
  const totalActiveSupply = useMemo(() => calculateActiveBalance(tokens), [tokens]);
  const totalUsers = useMemo(() => users.length, [users]);
  const pendingSubmissionsCount = useMemo(() => submissions.filter(s => s.status === 'Pending').length, [submissions]);


  const handleConnectWallet = (walletAddress: string) => {
    setWalletAddress(walletAddress);
    if (!users.find(u => u.walletAddress === walletAddress)) {
      const newUser: User = {
        id: `user-${Date.now()}`,
        walletAddress: walletAddress,
        joinDate: new Date(),
        status: 'Active',
        submissionCount: 0,
      };
      setUsers(prev => [...prev, newUser]);
      
      // Save user to persistent storage
      UserStorage.saveUser(newUser);
    }
    
    // Load any existing approved submissions for this wallet
    loadApprovedSubmissionData(walletAddress);
    
    setPortalView('dashboard');
  };

  // Effect to handle URL routing
  useEffect(() => {
    const handleRouteChange = () => {
      const path = window.location.pathname;
      setCurrentRoute(path);
      
      if (path === '/login') {
        setAppLaunched(true);
      } else if (path === '/admin') {
        if (isAdminAuthenticated) {
          setViewMode('admin');
          setAppLaunched(true);
        } else {
          // Redirect to login if trying to access admin without auth
          window.history.pushState({}, '', '/login');
          setCurrentRoute('/login');
          setAppLaunched(true);
        }
      }
    };

    // Handle initial load
    handleRouteChange();
    
    // Listen for back/forward navigation
    window.addEventListener('popstate', handleRouteChange);
    
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, [isAdminAuthenticated]);

  // Navigation helper function
  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentRoute(path);
  };

  // Effect to automatically load approved data when submissions change or wallet connects
  useEffect(() => {
    if (walletAddress && submissions.length > 0) {
      loadApprovedSubmissionData(walletAddress);
    }
  }, [walletAddress, submissions]);

  // Function to load approved submission data for a wallet
  const loadApprovedSubmissionData = (walletAddress: string) => {
    console.log('🔍 Loading approved data for wallet:', walletAddress);
    console.log('📋 Total submissions:', submissions.length);
    console.log('📝 All submissions:', submissions.map(s => ({
      id: s.id,
      wallet: s.walletAddress,
      status: s.status,
      fileType: s.fileType,
      hasContent: !!s.fileContent
    })));
    
    const approvedSubmissions = submissions.filter(s => 
      s.walletAddress === walletAddress && 
      s.status === 'Approved' && 
      s.fileType.includes('csv') && 
      s.fileContent
    );

    console.log('✅ Approved CSV submissions found:', approvedSubmissions.length);
    console.log('📄 Approved submissions:', approvedSubmissions);

    if (approvedSubmissions.length > 0) {
      // Use the most recent approved submission
      const latestApproved = approvedSubmissions.sort((a, b) => 
        b.timestamp.getTime() - a.timestamp.getTime()
      )[0];

      console.log('📊 Loading data from submission:', latestApproved.fileName);

      try {
        const parsedReadings = parseCSV(latestApproved.fileContent!);
        setReadings(parsedReadings);
        setError(''); // Clear any previous errors
        console.log(`✅ Successfully loaded ${parsedReadings.length} readings from approved submission`);
      } catch (e) {
        console.error("❌ Could not parse CSV from approved submission", e);
        setError("Failed to load data from approved submission.");
      }
    } else {
      console.log('⚠️ No approved CSV submissions found for this wallet');
      setError("No approved CSV submissions found. Please upload and get approval for a CSV file first.");
    }
  };

  const handleDisconnect = () => {
    setWalletAddress(null);
    setReadings([]);
    setResult(null);
    setError("");
    setViewMode('user');
    setIsAdminAuthenticated(false);
    setOccupants(0);
    setPropertySize(0);
    setAppLaunched(false); // Return to landing page
    navigateTo('/');
    // Clear user session
    UserStorage.clearSession();
  };

  const handleAdminLogin = (success: boolean) => {
    if (success) {
      setIsAdminAuthenticated(true);
      setViewMode('admin');
      setAppLaunched(true);
      navigateTo('/admin');
    }
  };

  const handleLogoutAdmin = () => {
    setIsAdminAuthenticated(false);
    setViewMode('user');
    setAppLaunched(false);
    navigateTo('/');
  };
  
  const handleStartApiConnection = async (token: string) => {
      setError("");
      setResult(null);
      setReadings([]);
      setIsConnecting(true);
      setConnectionProgress([]);

      const updateProgress = (message: string) => setConnectionProgress(prev => [...prev, message]);

      try {
        updateProgress("Step 1/6: Creating authorization form...");
        const formUid = await utilityApi.createForm(token);

        updateProgress("Step 2/6: Simulating authorization...");
        const referral = await utilityApi.testSubmit(token, formUid);

        updateProgress("Step 3/6: Fetching meter details...");
        const meterUid = await utilityApi.getAuthorizations(token, referral);

        updateProgress("Step 4/6: Starting historical data collection...");
        await utilityApi.startHistoricalCollection(token, meterUid);

        updateProgress("Step 5/6: Collecting data (this may take a moment)...");
        await utilityApi.pollMeterStatus(token, meterUid, (status) => {
            setConnectionProgress(prev => {
                const newProgress = [...prev];
                newProgress[newProgress.length - 1] = `Step 5/6: Collecting data... ${status}`;
                return newProgress;
            });
        });
        
        updateProgress("Step 6/6: Downloading and processing bills...");
        const bills = await utilityApi.getBills(token, meterUid);
        const newReadings = utilityApi.transformBillsToReadings(bills);
        setReadings(newReadings);
        
        updateProgress("Success! Data has been fetched.");

      } catch (err: any) {
        setError(`API Connection Failed: ${err.message}`);
        updateProgress(`Error: ${err.message}`);
      } finally {
        setTimeout(() => { // Keep success/error message for a bit
            setIsConnecting(false);
        }, 3000)
      }
  };


  const handleNewSubmission = (submission: Submission) => {
    setError("");
    setResult(null);
    setReadings([]);
    const submissionWithOwner = { ...submission, walletAddress: walletAddress! };
    setSubmissions(prev => {
      const existingIndex = prev.findIndex(s => s.id === submissionWithOwner.id);
      if (existingIndex > -1) {
          const updatedSubmissions = [...prev];
          updatedSubmissions[existingIndex] = submissionWithOwner;
          return updatedSubmissions;
      }
      return [...prev, submissionWithOwner];
    });
  };
  
  const handleAdminApprove = (submissionId: string) => {
    const sub = submissions.find(s => s.id === submissionId);
    if (!sub) return;

    setSubmissions(subs => subs.map(s => s.id === submissionId ? {...s, status: 'Approved'} : s));
    
    // If this is a CSV submission, try to load the data for the user
    if (sub.fileType.includes('csv') && sub.fileContent) {
       try {
        const parsedReadings = parseCSV(sub.fileContent);
        // Load data if this is for the currently connected user
        if(sub.walletAddress === walletAddress) {
          setReadings(parsedReadings);
        }
       } catch(e) {
        console.error("Could not parse CSV from submission", e);
        setError("Failed to parse the approved CSV file.");
       }
    }

    const newToken: WTRToken = {
      id: `wtr-${Date.now()}`,
      ownerAddress: sub.walletAddress,
      submissionId: submissionId,
      mintDate: new Date(),
      policy: systemSettings.mintingPolicy,
    };
    setTokens(prev => [...prev, newToken]);
  };

  const handleAdminReject = (submissionId: string) => {
    setSubmissions(subs => subs.map(s => s.id === submissionId ? {...s, status: 'Rejected'} : s));
  };
  
  const handleSuspendUser = (userId: string) => {
    setUsers(users => users.map(u => {
      if (u.id === userId) {
        return { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' };
      }
      return u;
    }));
  };
  
  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to permanently delete this user?')) {
      setUsers(users => users.filter(u => u.id !== userId));
    }
  };

  const handleUpdateSettings = (newSettings: SystemSettings) => {
    setSystemSettings(newSettings);
  };


  const handleCompute = () => {
    setError("");
    setResult(null);
    if (readings.length === 0) {
        setError("No water usage data available to compute a baseline.");
        return;
    }
    try {
      const baselineResult = computeBaselines(readings, unit, months, Math.max(months, 36));
      setResult(baselineResult);
    } catch (e: any) {
      setError(e.message || "Failed to compute baselines.");
      setResult(null);
    }
  };
  
  const AppPortal = () => {

    // Show admin login page for /login route
    if (currentRoute === '/login') {
      return <AdminLogin onLogin={handleAdminLogin} />;
    }

    // Show admin panel for /admin route (only if authenticated)
    if (currentRoute === '/admin') {
      if (!isAdminAuthenticated) {
        // Redirect to login if not authenticated
        navigateTo('/login');
        return <AdminLogin onLogin={handleAdminLogin} />;
      }
      // Set admin mode for rendering
      if (viewMode !== 'admin') {
        setViewMode('admin');
      }
    }

    if (systemSettings.maintenanceMode && viewMode === 'user') {
      return <MaintenancePage />;
    }
    
    if (!walletAddress) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <motion.div
            key="wallet-connect-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
          >
            <WalletSection onConnectXaman={handleConnectWallet} />
          </motion.div>
        </div>
      );
    }

    const renderAdminContent = () => {
      return (
        <div className="space-y-6">
            <motion.div 
              className="grid md:grid-cols-3 gap-6"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            >
                <StatCard icon={<Wallet size={24}/>} label="Total Active Supply" value={totalActiveSupply.toFixed(4)} unit="$WTR" />
                <StatCard icon={<Users size={24}/>} label="Total Users" value={totalUsers} />
                <StatCard icon={<FileCheck size={24}/>} label="Pending Submissions" value={pendingSubmissionsCount} />
            </motion.div>
            
            <AnimatePresence mode="wait">
                <motion.div
                    key={adminView}
                    variants={pageVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                >
                    {(() => {
                        switch (adminView) {
                            case 'submissions':
                                return <AdminPanel submissions={submissions} onApprove={handleAdminApprove} onReject={handleAdminReject} />;
                            case 'users':
                                return <UserManagementPanel users={users} onSuspend={handleSuspendUser} onDelete={handleDeleteUser} />;
                            case 'settings':
                                return <SystemSettingsPanel settings={systemSettings} onSave={handleUpdateSettings} />;
                            default:
                                return <AdminPanel submissions={submissions} onApprove={handleAdminApprove} onReject={handleAdminReject} />;
                        }
                    })()}
                </motion.div>
            </AnimatePresence>
        </div>
      );
    };
      
    const renderUserContent = () => {
        switch(portalView) {
            case 'dashboard':
              return <DashboardPage tokens={userTokens} latestSubmission={latestSubmission} result={result} onNavigate={setPortalView}/>;
            case 'verification':
              return <DataVerificationSection
                        onConnectUtility={handleStartApiConnection}
                        onNewSubmission={handleNewSubmission}
                        isUtilityConnected={dataAvailable && !latestSubmission}
                        latestSubmission={latestSubmission}
                        allowedFileTypes={systemSettings.allowedFileTypes}
                        isConnecting={isConnecting}
                        connectionProgress={connectionProgress}
                        apiError={error}
                        walletAddress={walletAddress}
                      />;
            case 'baseline':
              return (
                <div className="space-y-6">
                  {!dataAvailable && (
                     <div className="bg-slate-800/50 border border-slate-700 text-slate-300 p-6 rounded-2xl flex items-center text-center flex-col">
                        <AlertCircle className="h-10 w-10 mb-3 text-yellow-400" />
                        <h3 className="text-lg font-bold">No Data Available</h3>
                        <p className="text-slate-400 mb-4">
                          {latestSubmission?.status === 'Approved' 
                            ? 'Your submission has been approved, but data needs to be loaded.'
                            : 'Please complete the verification step first to load your water usage data.'}
                        </p>
                        {latestSubmission?.status === 'Approved' && (
                          <button
                            onClick={() => loadApprovedSubmissionData(walletAddress!)}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                          >
                            Load Approved Data
                          </button>
                        )}
                      </div>
                  )}
                  <OccupancySection
                      occupants={occupants}
                      setOccupants={setOccupants}
                      propertySize={propertySize}
                      setPropertySize={setPropertySize}
                  />
                  <SettingsSection 
                    unit={unit}
                    setUnit={setUnit}
                    months={months}
                    setMonths={setMonths}
                    onCompute={handleCompute}
                    isDisabled={!dataAvailable}
                  />
                  {error && portalView === 'baseline' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-500/10 border-l-4 border-red-500 text-red-300 p-4 rounded-r-lg flex items-center"
                    >
                      <AlertCircle className="h-5 w-5 mr-3 text-red-400" />
                      <span className="font-medium">{error}</span>
                    </motion.div>
                  )}
                  <ResultsSection result={result} />
                </div>
              );
            case 'wallet':
              return <TokenWalletSection tokens={userTokens} />;
            default:
              return <DashboardPage tokens={userTokens} latestSubmission={latestSubmission} result={result} onNavigate={setPortalView}/>;
        }
    };

    const getPageTitle = () => {
      if (currentRoute === '/admin' && viewMode === 'admin') {
        return 'Admin Panel';
      }
      if (viewMode === 'admin') {
        return 'Admin Panel';
      }
      switch(portalView) {
        case 'dashboard': return 'Dashboard';
        case 'verification': return 'Data Verification';
        case 'baseline': return 'Baseline Calculation';
        case 'wallet': return '$WTR Token Wallet';
        default: return 'Nexus Water Portal';
      }
    }

    return (
        <div className="flex">
            {viewMode === 'admin' && isAdminAuthenticated ? (
                <AdminSidebar
                    activeView={adminView}
                    setActiveView={setAdminView}
                    onDisconnect={handleDisconnect}
                    onLogoutAdmin={handleLogoutAdmin}
                />
            ) : (
                <UserSidebar 
                    activeView={portalView}
                    setActiveView={setPortalView}
                    walletAddress={walletAddress}
                    onDisconnect={handleDisconnect}
                />
            )}
            <main className="flex-1 min-w-0">
                <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mb-10"
                    >
                        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-100 tracking-tight">
                            {getPageTitle()}
                        </h1>
                    </motion.div>
                     {viewMode === 'user' ? renderUserContent() : (isAdminAuthenticated ? renderAdminContent() : renderUserContent())}
                </div>
            </main>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1120] to-[#0f172a] text-slate-300">
      <AnimatePresence mode="wait">
        {!appLaunched ? (
          <motion.div
            key="landing-wrapper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
              <Header 
                walletAddress={walletAddress} 
                onDisconnect={handleDisconnect}
                viewMode={viewMode}
                setViewMode={setViewMode}
                appLaunched={appLaunched}
                onLaunchApp={() => setAppLaunched(true)}
                isAdminAuthenticated={isAdminAuthenticated}
              />
              <LandingPage onLaunchApp={() => setAppLaunched(true)} />
              <Footer />
          </motion.div>
        ) : (
          <motion.div
            key="portal-wrapper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AppPortal />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}