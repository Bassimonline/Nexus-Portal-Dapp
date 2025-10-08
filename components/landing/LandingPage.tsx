import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, ShieldCheck, Wallet, Database, ChevronDown, Rocket, ArrowRight } from 'lucide-react';

interface LandingPageProps {
  onLaunchApp: () => void;
}

const featureVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number = 1) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5
    }
  })
};

const AnimatedShape: React.FC<{ className?: string, duration: number, size: number, initial: object, animate: object, custom: number }> = ({ className, custom, duration, size, initial, animate }) => (
  <motion.div
    className={`absolute rounded-full ${className}`}
    style={{ width: size, height: size }}
    initial={initial}
    animate={animate}
    transition={{
      duration,
      repeat: Infinity,
      repeatType: 'loop',
      ease: 'easeInOut',
      delay: custom * 0.2,
    }}
  />
);

const HeroAnimation: React.FC = () => {
  return (
    <>
      {/* Inject CSS animations once */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes grid-move {
            0% { background-position: 0px 0px; }
            100% { background-position: 60px 60px; }
          }
          
          @keyframes grid-move-reverse {
            0% { background-position: 0px 0px; }
            100% { background-position: -40px -40px; }
          }
          
          @keyframes float-up {
            0%, 100% { 
              transform: translateY(0px) translateX(0px) scale(1);
              opacity: 0.7;
            }
            50% { 
              transform: translateY(-40px) translateX(8px) scale(1.05);
              opacity: 1;
            }
          }
          
          @keyframes sparkle {
            0%, 100% { 
              transform: scale(0.5) rotate(0deg);
              opacity: 0.3;
            }
            50% { 
              transform: scale(1.2) rotate(180deg);
              opacity: 1;
            }
          }
          
          @keyframes ripple-expand {
            0% {
              transform: scale(0.8);
              opacity: 0.6;
            }
            50% {
              transform: scale(2.5);
              opacity: 0.3;
            }
            100% {
              transform: scale(0.8);
              opacity: 0.6;
            }
          }
          
          .grid-primary {
            background-image: 
              linear-gradient(to right, rgba(20, 184, 166, 0.4) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(20, 184, 166, 0.4) 1px, transparent 1px);
            background-size: 60px 60px;
            animation: grid-move 40s linear infinite;
          }
          
          .grid-secondary {
            background-image: 
              linear-gradient(to right, rgba(56, 189, 248, 0.3) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(56, 189, 248, 0.3) 1px, transparent 1px);
            background-size: 40px 40px;
            animation: grid-move-reverse 35s linear infinite;
          }
          
          .floating-particle {
            animation: float-up 12s ease-in-out infinite;
          }
          
          .sparkle-effect {
            animation: sparkle 8s ease-in-out infinite;
          }
          
          .ripple-ring {
            animation: ripple-expand 10s ease-in-out infinite;
          }
        `
      }} />
      
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {/* Primary Grid */}
        <div className="absolute inset-0 opacity-40 grid-primary" />
        
        {/* Secondary Grid */}
        <div className="absolute inset-0 opacity-25 grid-secondary" />
        
        {/* Simple Ripple Effects */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="absolute w-24 h-24 rounded-full border-2 border-teal-400/50 ripple-ring"
            style={{ animationDelay: '0s' }}
          />
          <div 
            className="absolute w-24 h-24 rounded-full border-2 border-sky-400/50 ripple-ring"
            style={{ animationDelay: '3s' }}
          />
          <div 
            className="absolute w-24 h-24 rounded-full border-2 border-purple-400/50 ripple-ring"
            style={{ animationDelay: '6s' }}
          />
        </div>
        
        {/* Floating Particles */}
        <div className="absolute inset-0">
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={`particle-${i}`}
              className="absolute w-1.5 h-1.5 bg-teal-400/80 rounded-full floating-particle"
              style={{
                left: `${10 + (i * 8)}%`,
                top: `${20 + (i * 6) % 60}%`,
                animationDelay: `${i * 1.5}s`,
                animationDuration: `15s`,
              }}
            />
          ))}
        </div>
        
        {/* Sparkle Effects */}
        <div className="absolute inset-0">
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={`sparkle-${i}`}
              className="absolute w-1 h-1 bg-sky-300/90 rounded-full sparkle-effect"
              style={{
                left: `${25 + (i * 15)}%`,
                top: `${30 + (i * 10) % 40}%`,
                animationDelay: `${i * 2}s`,
                animationDuration: `12s`,
              }}
            />
          ))}
        </div>
        
        {/* Static Ambient Shapes */}
        <div className="absolute inset-0 opacity-25 blur-3xl">
          <div className="absolute w-96 h-96 bg-gradient-to-r from-teal-500/40 to-sky-500/40 rounded-full -left-48 -top-24 animate-pulse" 
               style={{ animationDuration: '15s' }} />
          <div className="absolute w-80 h-80 bg-gradient-to-r from-purple-500/35 to-pink-500/35 rounded-full -right-40 -bottom-20 animate-pulse" 
               style={{ animationDuration: '18s', animationDelay: '5s' }} />
        </div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/5 via-transparent to-slate-900/15" />
      </div>
    </>
  );
};


const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; index: number }> = ({ icon, title, children, index }) => (
  <motion.div 
    custom={index}
    variants={featureVariants}
    whileHover={{ y: -5, scale: 1.02 }}
    transition={{ type: 'spring', stiffness: 300 }}
    className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700/60 flex flex-col items-start"
  >
    <div className="bg-teal-500/10 p-3 rounded-lg text-teal-400 mb-4">{icon}</div>
    <h3 className="text-lg font-bold text-slate-100 mb-2">{title}</h3>
    <p className="text-slate-400 text-sm">{children}</p>
  </motion.div>
);

const StepItem: React.FC<{ number: string; title: string; children: React.ReactNode; }> = ({ number, title, children }) => (
    <div className="relative pl-12">
        <div className="absolute left-0 top-0 flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-teal-400 font-bold">{number}</div>
        <h3 className="font-bold text-slate-100 mb-1">{title}</h3>
        <p className="text-slate-400 text-sm">{children}</p>
    </div>
);


const FAQItem: React.FC<{ q: string; a: string }> = ({ q, a }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-700/80">
      <button onClick={() => setIsOpen(!isOpen)} className="flex justify-between items-center w-full py-5 text-left">
        <span className="font-semibold text-slate-100">{q}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <ChevronDown className="w-5 h-5 text-slate-400" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-slate-400 text-sm">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const faqData = [
    { q: "What is Nexus Water?", a: "Nexus Water is a decentralized platform that uses blockchain technology to verify water usage, establish fair baselines, and create tokenized water rights ($WTR). Our goal is to bring transparency, efficiency, and new value to water management." },
    { q: "What is a $WTR token?", a: "$WTR tokens are digital assets minted on the XRP Ledger. Each token represents a verified amount of water usage baseline. They serve as a transferable, auditable 'Water-Trust-Right' that can be used within our ecosystem." },
    { q: "How is my data kept secure?", a: "Security is our priority. We use cryptographic hashing to verify your documents without storing the raw files. Your connection to the platform is managed through your own decentralized wallet, ensuring you are always in control of your identity and assets." },
    { q: "Which wallets are supported?", a: "We are launching with support for Xaman (formerly Xumm) for the XRP Ledger. We plan to expand support to other wallets and blockchains in the future." },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunchApp }) => {
  return (
    <main>
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative text-center py-24 md:py-32 overflow-hidden"
      >
        <HeroAnimation />
        
        <div className="relative max-w-4xl mx-auto px-6">
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-100 tracking-tight">
                Unlock the True Value of Water
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-lg text-slate-400">
                Nexus provides a decentralized platform to verify water usage, create data-backed baselines, and mint transferable Water-Trust-Rights ($WTR) tokens on the XRPL.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onLaunchApp}
                  className="flex items-center justify-center gap-2 px-8 h-12 w-full sm:w-auto rounded-xl text-white font-bold shadow-lg bg-teal-500 border-b-4 border-teal-700 transform transition-all duration-150 hover:bg-teal-600 active:bg-teal-600 active:translate-y-1 active:shadow-md active:border-b-0"
                >
                  <Rocket size={18} />
                  Launch Portal
                </motion.button>
                <motion.a 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href="#features" 
                  className="flex items-center justify-center gap-2 px-8 h-12 w-full sm:w-auto rounded-xl text-slate-300 font-semibold bg-slate-800/50 border border-slate-700/60 hover:bg-slate-800 transition-colors"
                >
                  Learn More <ArrowRight size={16} />
                </motion.a>
            </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section 
        id="features"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ staggerChildren: 0.2 }}
        className="max-w-7xl mx-auto px-6 py-20"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-slate-100 tracking-tight">A New Paradigm for Water Management</h2>
            <p className="mt-3 text-slate-400">Our platform combines cutting-edge technologies to create a secure, transparent, and efficient ecosystem for water assets.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard icon={<ShieldCheck />} title="Verifiable Data" index={0}>
                Use utility bills or the Green Button API for tamper-proof data sources, cryptographically verified on-chain.
            </FeatureCard>
            <FeatureCard icon={<Wallet />} title="Decentralized Identity" index={1}>
                Connect your XRPL wallet for a secure, self-sovereign identity without cumbersome sign-up processes.
            </FeatureCard>
            <FeatureCard icon={<Droplets />} title="Tokenized Rights" index={2}>
                Convert verified water usage baselines into unique, transferable $WTR tokens on the XRP Ledger.
            </FeatureCard>
            <FeatureCard icon={<Database />} title="Transparent Audits" index={3}>
                All verification proofs and token minting events are auditable, providing unparalleled transparency.
            </FeatureCard>
        </div>
      </motion.section>
      
      {/* How it Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-100 tracking-tight">From Data to Digital Asset</h2>
            <p className="mt-3 text-slate-400">Our streamlined process makes it easy to establish your water baseline and participate in the ecosystem.</p>
        </div>
        <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ staggerChildren: 0.2 }}
            className="grid lg:grid-cols-2 gap-16 items-center"
        >
            <motion.div variants={featureVariants} className="space-y-12">
                <StepItem number="1" title="Connect Wallet">
                    Securely connect your Xaman wallet to establish your decentralized identity on the Nexus platform.
                </StepItem>
                <StepItem number="2" title="Verify Data">
                    Upload a utility bill or connect via the Green Button API for automated data verification.
                </StepItem>
                <StepItem number="3" title="Compute Baseline">
                    Our system analyzes your historical data to generate a personalized, accurate water usage baseline.
                </StepItem>
                <StepItem number="4" title="Mint Tokens">
                    Once approved, your baseline is used to mint $WTR tokens directly to your connected wallet.
                </StepItem>
            </motion.div>
            <motion.div 
              variants={featureVariants} 
              className="relative min-h-[24rem] bg-slate-900/50 rounded-2xl border border-slate-700/60 p-8 flex items-center justify-center"
            >
                 <div className="absolute inset-0 bg-grid-slate-700/[0.05] [mask-image:radial-gradient(ellipse_at_center,white_20%,transparent_70%)]"></div>
                 <motion.div 
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ staggerChildren: 0.3 }}
                    className="flex flex-col items-center gap-4 text-center text-xs font-semibold"
                >
                    <motion.div variants={featureVariants} className="flex flex-col items-center gap-2">
                        <div className="w-20 h-20 flex items-center justify-center rounded-full bg-slate-800 border border-slate-700"><Database size={28} className="text-slate-400"/></div>
                        <span className="text-slate-300">UTILITY DATA</span>
                    </motion.div>
                    <motion.div variants={featureVariants}><ArrowRight size={20} className="text-slate-600 rotate-90" /></motion.div>
                     <motion.div variants={featureVariants} className="flex flex-col items-center gap-2">
                        <div className="w-20 h-20 flex items-center justify-center rounded-full bg-slate-800 border border-slate-700"><ShieldCheck size={28} className="text-slate-400"/></div>
                        <span className="text-slate-300">NEXUS VERIFICATION</span>
                    </motion.div>
                    <motion.div variants={featureVariants}><ArrowRight size={20} className="text-slate-600 rotate-90" /></motion.div>
                     <motion.div variants={featureVariants} className="flex flex-col items-center gap-2">
                        <div className="relative w-20 h-20 flex items-center justify-center rounded-full bg-teal-500/10 border border-teal-500/30">
                          <motion.div className="absolute inset-0 rounded-full bg-teal-500/50"
                            initial={{ scale: 0 }}
                            animate={{ scale: [0, 1.2, 1] }}
                            transition={{ duration: 1, delay: 1, ease: 'easeOut' }}
                          />
                           <motion.div className="absolute inset-0 rounded-full bg-teal-400"
                            initial={{ scale: 0 }}
                            animate={{ scale: [0, 1.2, 1] }}
                            transition={{ duration: 1.5, delay: 1.2, ease: 'easeOut', repeat: Infinity, repeatDelay: 2 }}
                           />
                          <Droplets size={28} className="text-teal-300 z-10"/>
                        </div>
                        <span className="text-teal-300">$WTR TOKEN</span>
                    </motion.div>
                 </motion.div>
            </motion.div>
        </motion.div>
    </section>

      {/* FAQ Section */}
      <motion.section 
        id="faq"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        className="max-w-3xl mx-auto px-6 py-20"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-slate-100 tracking-tight">Frequently Asked Questions</h2>
        </div>
        <motion.div variants={featureVariants}>
          {faqData.map(item => <FAQItem key={item.q} {...item} />)}
        </motion.div>
      </motion.section>

       {/* Final CTA */}
      <section className="relative text-center py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent z-0"></div>
        <motion.div
           initial="hidden"
           whileInView="visible"
           viewport={{ once: true, amount: 0.5 }}
           className="relative"
        >
            <motion.h2 variants={featureVariants} className="text-3xl font-bold text-slate-100 tracking-tight">Ready to Get Started?</motion.h2>
            <motion.p variants={featureVariants} className="mt-3 text-slate-400 max-w-xl mx-auto">Join the future of water management. Connect your wallet and create your baseline today.</motion.p>
            <motion.div variants={featureVariants} className="mt-8 flex justify-center">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onLaunchApp}
                    className="flex items-center justify-center gap-2 px-8 h-12 rounded-xl text-white font-bold shadow-lg bg-teal-500 border-b-4 border-teal-700 transform transition-all duration-150 hover:bg-teal-600 active:bg-teal-600 active:translate-y-1 active:shadow-md active:border-b-0"
                >
                    <Rocket size={18} />
                    Launch Portal
                </motion.button>
            </motion.div>
        </motion.div>
      </section>
    </main>
  );
};