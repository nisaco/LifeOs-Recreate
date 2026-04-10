import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Circle, Clock, TrendingDown, ChevronRight, Sparkles, Activity, Target, Zap, CheckSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch('/api/user')
      .then(res => res.json())
      .then(data => setUser(data));
  }, []);

  const toggleTask = async (taskId: number) => {
    if (!user) return;
    const updatedTasks = user.tasks.map((t: any) => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setUser({ ...user, tasks: updatedTasks });
    
    await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tasks: updatedTasks, budget: user.budget })
    });
  };

  if (!user) return (
    <div className="p-8 h-screen flex items-center justify-center text-text-muted">
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
        <Clock size={24} />
      </motion.div>
    </div>
  );

  const completedTasks = user.tasks?.filter((t: any) => t.completed).length || 0;
  const totalTasks = user.tasks?.length || 0;
  const pendingTasks = totalTasks - completedTasks;
  const taskProgress = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

  const budget = user.budget || [];
  const totalExpense = budget.filter((t: any) => t.type === 'expense').reduce((acc: number, curr: any) => acc + curr.amount, 0);

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';

  // Get top 3 pending tasks or recently completed if no pending
  const displayTasks = user.tasks?.slice(0, 3) || [];

  // Mock data for the activity chart
  const activityData = [40, 70, 45, 90, 65, 85, 60];
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 md:p-8 space-y-6 relative z-10 max-w-4xl mx-auto pb-24"
    >
      {/* Premium Header */}
      <header className="relative overflow-hidden rounded-[2rem] p-8 bg-bg-card border border-border-color shadow-2xl">
        {/* Animated Mesh Gradients */}
        <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-primary/10 rounded-full blur-[100px] -mr-40 -mt-40 animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-0 left-0 w-[20rem] h-[20rem] bg-accent/10 rounded-full blur-[80px] -ml-20 -mb-20 animate-pulse" style={{ animationDuration: '10s', animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-[25rem] h-[25rem] bg-secondary/5 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
          <div>
            <motion.div 
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-4"
            >
              <Sparkles size={14} className="text-accent" />
              <span className="text-xs font-bold text-text-secondary tracking-wide uppercase">Overview</span>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white mb-2">
              {greeting}, <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-secondary">{user.username}</span>
            </h1>
            <p className="text-text-secondary font-medium max-w-md leading-relaxed">
              {pendingTasks > 0 
                ? `You have ${pendingTasks} tasks remaining today.` 
                : "All tasks completed for today."}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-bold text-text-muted uppercase tracking-widest mb-1">Today</p>
              <p className="text-lg font-black text-white">{new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-2xl relative overflow-hidden group cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="text-2xl font-black text-white relative z-10">{user.username.charAt(0).toUpperCase()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Bento Box Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Productivity Score / Activity */}
        <div className="md:col-span-2 bg-bg-card rounded-[2rem] p-6 md:p-8 border border-border-color shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors"></div>
          
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div>
              <h3 className="text-sm font-extrabold text-text-muted uppercase tracking-widest flex items-center gap-2">
                <Activity size={16} className="text-primary" /> Activity Flow
              </h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-black text-white">85</span>
                <span className="text-sm font-bold text-primary">+12% this week</span>
              </div>
            </div>
            <div className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold border border-primary/20">
              Excellent
            </div>
          </div>

          {/* Mock Bar Chart */}
          <div className="flex items-end justify-between h-32 gap-2 relative z-10">
            {activityData.map((val, i) => (
              <div key={i} className="flex flex-col items-center gap-2 flex-1 group/bar">
                <div className="w-full bg-bg rounded-t-lg relative overflow-hidden h-full flex items-end">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${val}%` }}
                    transition={{ delay: i * 0.1, type: 'spring', stiffness: 50 }}
                    className={`w-full rounded-t-lg transition-all duration-300 ${i === 6 ? 'bg-gradient-to-t from-primary/80 to-accent/80' : 'bg-border-color group-hover/bar:bg-border-color/80'}`}
                  ></motion.div>
                </div>
                <span className={`text-xs font-bold ${i === 6 ? 'text-white' : 'text-text-muted'}`}>{days[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Vertical Stack for Stats */}
        <div className="flex flex-col gap-6">
          {/* Tasks Stat */}
          <Link to="/tasks" className="flex-1 bg-bg-card rounded-[2rem] p-6 border border-border-color shadow-lg hover:border-tasks/50 transition-all hover:-translate-y-1 group relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-tasks/10 rounded-full blur-2xl group-hover:bg-tasks/20 transition-colors"></div>
            <div className="flex justify-between items-start relative z-10">
              <div className="w-10 h-10 rounded-xl bg-tasks/10 flex items-center justify-center border border-tasks/20">
                <Target size={20} className="text-tasks" />
              </div>
              <span className="text-3xl font-black text-white">{pendingTasks}</span>
            </div>
            <div className="relative z-10 mt-4">
              <p className="text-sm font-extrabold text-text-muted uppercase tracking-widest mb-2">Tasks Left</p>
              <div className="w-full h-1.5 bg-bg rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }} animate={{ width: `${taskProgress}%` }} 
                  className="h-full bg-tasks rounded-full"
                ></motion.div>
              </div>
            </div>
          </Link>

          {/* Budget Stat */}
          <Link to="/budget" className="flex-1 bg-bg-card rounded-[2rem] p-6 border border-border-color shadow-lg hover:border-budget/50 transition-all hover:-translate-y-1 group relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-budget/10 rounded-full blur-2xl group-hover:bg-budget/20 transition-colors"></div>
            <div className="flex justify-between items-start relative z-10">
              <div className="w-10 h-10 rounded-xl bg-budget/10 flex items-center justify-center border border-budget/20">
                <TrendingDown size={20} className="text-budget" />
              </div>
              <span className="text-2xl font-black text-white">₵{totalExpense.toFixed(0)}</span>
            </div>
            <div className="relative z-10 mt-4">
              <p className="text-sm font-extrabold text-text-muted uppercase tracking-widest mb-2">Spent Today</p>
              {/* Sparkline mock */}
              <svg className="w-full h-8" viewBox="0 0 100 30" preserveAspectRatio="none">
                <path d="M0,25 Q10,20 20,25 T40,15 T60,20 T80,5 T100,10" fill="none" stroke="var(--color-budget)" strokeWidth="2" strokeLinecap="round" className="opacity-50 group-hover:opacity-100 transition-opacity" />
                <path d="M0,25 Q10,20 20,25 T40,15 T60,20 T80,5 T100,10 L100,30 L0,30 Z" fill="url(#budgetGradient)" className="opacity-20 group-hover:opacity-40 transition-opacity" />
                <defs>
                  <linearGradient id="budgetGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-budget)" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </Link>
        </div>
      </div>

      {/* Tasks Summary */}
      <section className="bg-bg-card rounded-[2rem] p-6 md:p-8 border border-border-color shadow-lg relative overflow-hidden">
        <div className="flex justify-between items-center mb-6 relative z-10">
          <h3 className="text-xl font-black text-white flex items-center gap-2">
            <Zap size={20} className="text-primary" /> Priority Action Items
          </h3>
          <Link to="/tasks" className="text-xs font-extrabold text-primary uppercase tracking-widest hover:text-accent transition-colors flex items-center gap-1 bg-primary/10 px-4 py-2 rounded-xl border border-primary/20 hover:bg-primary/20">
            View All <ChevronRight size={14} />
          </Link>
        </div>
        
        <div className="space-y-3 relative z-10">
          <AnimatePresence mode="popLayout">
            {displayTasks.map((task: any, index: number) => (
              <motion.div 
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0, transition: { delay: index * 0.05 } }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                key={task.id} 
                className={`group flex items-center gap-4 p-4 md:p-5 rounded-2xl border transition-all duration-300 ${
                  task.completed 
                    ? 'bg-bg/50 border-border-color/30 opacity-50' 
                    : 'bg-bg border-border-color hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5'
                }`}
              >
                <button 
                  onClick={() => toggleTask(task.id)}
                  className="flex-shrink-0 focus:outline-none relative"
                >
                  <div className={`absolute inset-0 rounded-full blur-md transition-opacity ${task.completed ? 'opacity-0' : 'opacity-0 group-hover:opacity-100 bg-primary/30'}`}></div>
                  <motion.div
                    whileTap={{ scale: 0.8 }}
                    initial={false}
                    animate={{ color: task.completed ? 'var(--color-tasks)' : 'var(--color-text-muted)' }}
                    className="relative z-10"
                  >
                    {task.completed ? (
                      <CheckCircle2 size={26} className="text-tasks" />
                    ) : (
                      <Circle size={26} className="group-hover:text-primary transition-colors" />
                    )}
                  </motion.div>
                </button>
                
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => toggleTask(task.id)}>
                  <motion.span 
                    animate={{ 
                      color: task.completed ? 'var(--color-text-secondary)' : 'var(--color-text-primary)',
                    }}
                    className="text-base md:text-lg block font-bold truncate relative inline-block"
                  >
                    {task.title}
                    {/* Animated Strikethrough */}
                    <motion.div 
                      initial={false}
                      animate={{ width: task.completed ? '100%' : '0%' }}
                      className="absolute left-0 top-1/2 h-[2px] bg-text-secondary -translate-y-1/2"
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    />
                  </motion.span>
                  {task.dueDate && (
                    <span className="text-xs font-bold text-text-muted mt-1 block">
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {displayTasks.length === 0 && (
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }}
               className="text-center py-12 text-text-muted text-sm border-2 border-dashed border-border-color rounded-3xl bg-bg/30 font-bold flex flex-col items-center justify-center gap-3"
             >
               <div className="w-12 h-12 rounded-full bg-bg border border-border-color flex items-center justify-center">
                 <CheckSquare size={20} className="text-text-secondary" />
               </div>
               <p>No pending tasks. <Link to="/tasks" className="text-primary hover:text-accent transition-colors">Add a new task</Link>.</p>
             </motion.div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
