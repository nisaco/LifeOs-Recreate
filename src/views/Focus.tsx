import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Target, ArrowLeft, Settings2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

type SessionStep = {
  type: 'work' | 'break';
  duration: number; // in minutes
};

export default function Focus() {
  const [phase, setPhase] = useState<'setup' | 'running' | 'completed'>('setup');
  
  // Setup State
  const [totalWorkTime, setTotalWorkTime] = useState<number>(120);
  const [breakInterval, setBreakInterval] = useState<number>(25);
  const [breakDuration, setBreakDuration] = useState<number>(5);

  // Running State
  const [plan, setPlan] = useState<SessionStep[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(false);

  const generatePlan = () => {
    if (totalWorkTime <= 0 || breakInterval <= 0 || breakDuration <= 0) return;
    
    const newPlan: SessionStep[] = [];
    let remainingWork = totalWorkTime;
    
    while (remainingWork > 0) {
      if (remainingWork > breakInterval) {
        newPlan.push({ type: 'work', duration: breakInterval });
        newPlan.push({ type: 'break', duration: breakDuration });
        remainingWork -= breakInterval;
      } else {
        newPlan.push({ type: 'work', duration: remainingWork });
        remainingWork = 0;
      }
    }
    
    setPlan(newPlan);
    setCurrentStep(0);
    setTimeLeft(newPlan[0].duration * 60);
    setPhase('running');
    setIsActive(false);
  };

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      if (currentStep < plan.length - 1) {
        const nextStep = currentStep + 1;
        setCurrentStep(nextStep);
        setTimeLeft(plan[nextStep].duration * 60);
        // Auto-start next step
        setIsActive(true);
      } else {
        setPhase('completed');
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, currentStep, plan]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetSession = () => {
    setIsActive(false);
    setPhase('setup');
    setPlan([]);
    setCurrentStep(0);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = plan.length > 0 
    ? ((plan[currentStep].duration * 60 - timeLeft) / (plan[currentStep].duration * 60)) * 100 
    : 0;

  return (
    <div className="p-4 md:p-8 space-y-6 relative z-10 pb-24 max-w-2xl mx-auto">
      <header className="flex flex-col items-center pt-4 md:pt-0 relative">
        <Link to="/" className="absolute left-0 top-4 md:top-0 p-2 bg-bg-card rounded-xl hover:bg-border-color transition-colors">
          <ArrowLeft size={24} className="text-white" />
        </Link>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF3B30] to-[#FF6B6B] flex items-center justify-center mb-3 shadow-lg shadow-[#FF3B30]/30">
          <Target size={32} className="text-white" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-text-primary">Focus</h1>
        <p className="text-sm font-bold text-text-muted mt-1">Session Planner</p>
      </header>

      <AnimatePresence mode="wait">
        {phase === 'setup' && (
          <motion.section 
            key="setup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-bg-card border border-border-color rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-[#FF3B30]/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            
            <div className="flex items-center gap-2 mb-6 relative z-10">
              <Settings2 size={20} className="text-[#FF3B30]" />
              <h2 className="text-xl font-black text-text-primary">Design Your Session</h2>
            </div>

            <div className="space-y-6 relative z-10">
              <div>
                <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-3">Total Work Time (mins)</label>
                <input 
                  type="number" 
                  value={totalWorkTime} 
                  onChange={e => setTotalWorkTime(Number(e.target.value))} 
                  className="w-full bg-bg border-2 border-border-color rounded-2xl py-4 px-5 text-xl font-black text-text-primary focus:border-[#FF3B30] focus:outline-none transition-colors shadow-inner" 
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-3">Break Interval</label>
                  <input 
                    type="number" 
                    value={breakInterval} 
                    onChange={e => setBreakInterval(Number(e.target.value))} 
                    className="w-full bg-bg border-2 border-border-color rounded-2xl py-4 px-5 text-xl font-black text-text-primary focus:border-[#FF3B30] focus:outline-none transition-colors shadow-inner" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-text-muted uppercase tracking-widest mb-3">Break Duration</label>
                  <input 
                    type="number" 
                    value={breakDuration} 
                    onChange={e => setBreakDuration(Number(e.target.value))} 
                    className="w-full bg-bg border-2 border-border-color rounded-2xl py-4 px-5 text-xl font-black text-text-primary focus:border-[#FF3B30] focus:outline-none transition-colors shadow-inner" 
                  />
                </div>
              </div>

              <button 
                onClick={generatePlan} 
                className="w-full bg-gradient-to-r from-[#FF3B30] to-[#FF6B6B] text-white rounded-2xl py-4 text-lg font-black shadow-lg shadow-[#FF3B30]/20 mt-4 hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Play size={20} className="fill-current" /> Generate Plan
              </button>
            </div>
          </motion.section>
        )}

        {phase === 'running' && plan.length > 0 && (
          <motion.section 
            key="running"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-bg-card border border-border-color rounded-3xl p-6 md:p-8 shadow-lg flex flex-col items-center relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl -mr-20 -mt-20 opacity-20 transition-colors duration-1000 ${plan[currentStep].type === 'work' ? 'bg-[#FF3B30]' : 'bg-[#34C759]'}`}></div>
            
            <div className="w-full flex justify-between items-center mb-8 z-10">
              <button onClick={resetSession} className="text-text-muted hover:text-text-primary text-sm font-bold flex items-center gap-1 transition-colors">
                <ArrowLeft size={16} /> End Session
              </button>
              <div className="text-xs font-black px-3 py-1.5 bg-bg rounded-lg border border-border-color text-text-secondary uppercase tracking-wider">
                Step {currentStep + 1} of {plan.length}
              </div>
            </div>

            {/* Timer Circle */}
            <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center mb-10 z-10">
              <svg className="w-full h-full transform -rotate-90 absolute drop-shadow-lg">
                <circle cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-bg" />
                <motion.circle 
                  cx="50%" cy="50%" r="45%" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="283%" // roughly 2 * pi * 45
                  strokeDashoffset={`${283 * (1 - progress / 100)}%`}
                  className={plan[currentStep].type === 'work' ? 'text-[#FF3B30]' : 'text-[#34C759]'}
                  strokeLinecap="round"
                  transition={{ duration: 1, ease: "linear" }}
                />
              </svg>
              <div className="text-center z-10">
                <span className="text-6xl md:text-7xl font-black tracking-tighter text-text-primary tabular-nums drop-shadow-md">{formatTime(timeLeft)}</span>
                <p className={`text-sm font-black mt-2 uppercase tracking-widest ${plan[currentStep].type === 'work' ? 'text-[#FF3B30]' : 'text-[#34C759]'}`}>
                  {plan[currentStep].type === 'work' ? 'Focus Time' : 'Relax'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 z-10">
              <button 
                onClick={toggleTimer}
                className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all active:scale-95 hover:scale-105 ${
                  plan[currentStep].type === 'work' ? 'bg-gradient-to-br from-[#FF3B30] to-[#FF6B6B] shadow-[#FF3B30]/30' : 'bg-gradient-to-br from-[#34C759] to-[#30D158] shadow-[#34C759]/30'
                }`}
              >
                {isActive ? <Pause size={32} className="fill-current" /> : <Play size={32} className="fill-current ml-1" />}
              </button>
            </div>

            {/* Timeline */}
            <div className="w-full mt-12 z-10">
              <h3 className="text-xs font-black text-text-muted uppercase tracking-widest mb-4">Session Timeline</h3>
              <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide snap-x">
                {plan.map((step, idx) => (
                  <div key={idx} className={`flex-shrink-0 px-5 py-3 rounded-2xl border-2 snap-center transition-all ${
                    idx === currentStep 
                      ? (step.type === 'work' ? 'border-[#FF3B30] bg-[#FF3B30]/10 text-[#FF3B30] scale-105' : 'border-[#34C759] bg-[#34C759]/10 text-[#34C759] scale-105')
                      : idx < currentStep
                        ? 'border-border-color bg-bg text-text-muted opacity-50'
                        : 'border-border-color bg-bg text-text-secondary'
                  }`}>
                    <div className="text-[10px] font-black uppercase tracking-widest mb-1">{step.type}</div>
                    <div className="text-lg font-black">{step.duration}m</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {phase === 'completed' && (
          <motion.section 
            key="completed"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-bg-card border border-border-color rounded-3xl p-8 shadow-lg flex flex-col items-center text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#34C759]/20 to-transparent opacity-50"></div>
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#34C759] to-[#30D158] flex items-center justify-center mb-6 shadow-xl shadow-[#34C759]/30 relative z-10">
              <CheckCircle2 size={48} className="text-white" />
            </div>
            <h2 className="text-3xl font-black text-text-primary mb-2 relative z-10">Session Complete!</h2>
            <p className="text-text-secondary font-medium mb-8 relative z-10">You successfully completed your {totalWorkTime}-minute focus plan. Great job!</p>
            
            <button 
              onClick={resetSession} 
              className="w-full bg-bg border-2 border-border-color text-text-primary rounded-2xl py-4 text-lg font-black hover:bg-border-color transition-colors relative z-10"
            >
              Plan New Session
            </button>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
