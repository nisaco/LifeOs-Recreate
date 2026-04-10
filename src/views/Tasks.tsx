import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Circle, Plus, Calendar, Clock, Trash2, Target, CheckSquare, Bell, Filter, ArrowUpDown } from 'lucide-react';

export default function Tasks() {
  const [user, setUser] = useState<any>(null);
  const [newTask, setNewTask] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [reminder, setReminder] = useState(false);
  
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'dueDateAsc' | 'dueDateDesc' | 'creationAsc' | 'creationDesc'>('creationDesc');

  useEffect(() => {
    fetch('/api/user')
      .then(res => res.json())
      .then(data => setUser(data));
  }, []);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || !user) return;
    
    const taskDueDate = newDueDate || new Date().toISOString().split('T')[0];
    
    const updatedTasks = [...(user.tasks || []), { 
      id: Date.now(), 
      title: newTask, 
      dueDate: taskDueDate,
      completed: false,
      reminder: reminder
    }];
    
    setUser({ ...user, tasks: updatedTasks });
    setNewTask('');
    setNewDueDate('');
    setReminder(false);
    
    await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tasks: updatedTasks, budget: user.budget })
    });
  };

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

  const deleteTask = async (taskId: number) => {
    if (!user) return;
    const updatedTasks = user.tasks.filter((t: any) => t.id !== taskId);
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
  const progress = totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

  // Filter and Sort Logic
  let filteredTasks = user.tasks || [];
  
  if (filter === 'pending') {
    filteredTasks = filteredTasks.filter((t: any) => !t.completed);
  } else if (filter === 'completed') {
    filteredTasks = filteredTasks.filter((t: any) => t.completed);
  }

  filteredTasks.sort((a: any, b: any) => {
    if (sortBy === 'dueDateAsc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (sortBy === 'dueDateDesc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
    }
    if (sortBy === 'creationAsc') return a.id - b.id;
    if (sortBy === 'creationDesc') return b.id - a.id;
    return 0;
  });

  return (
    <div className="p-4 md:p-8 space-y-8 relative z-10 max-w-3xl mx-auto pb-24">
      <header className="pt-4 md:pt-0 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-tasks/20 to-accent/20 flex items-center justify-center mb-4 border border-tasks/30 shadow-lg shadow-tasks/10">
            <CheckSquare size={32} className="text-tasks" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white">Tasks</h1>
          <p className="text-sm font-bold text-text-secondary mt-2">
            You have <span className="text-tasks">{pendingTasks} tasks</span> remaining today.
          </p>
        </div>
        
        {/* Progress Widget */}
        <div className="bg-bg-card border border-border-color rounded-2xl p-4 w-full md:w-64 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-tasks/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-end mb-2 relative z-10">
            <span className="text-xs font-black text-text-muted uppercase tracking-widest">Daily Progress</span>
            <span className="text-lg font-black text-white">{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-2 bg-bg rounded-full overflow-hidden relative z-10">
            <motion.div 
              initial={{ width: 0 }} animate={{ width: `${progress}%` }} 
              className="h-full bg-gradient-to-r from-tasks to-accent rounded-full"
            ></motion.div>
          </div>
        </div>
      </header>

      <form onSubmit={addTask} className="bg-bg-card border border-border-color rounded-3xl p-6 shadow-xl relative overflow-hidden group focus-within:border-tasks/50 transition-colors">
        <div className="absolute inset-0 bg-gradient-to-br from-tasks/5 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
        <div className="relative z-10">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="What needs to be done?"
            className="w-full bg-transparent border-b-2 border-border-color pb-4 mb-6 text-xl focus:outline-none focus:border-tasks transition-colors placeholder:text-text-muted/50 font-black text-white"
          />
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full bg-bg border-2 border-border-color rounded-2xl py-4 pl-12 pr-4 text-base text-white focus:outline-none focus:border-tasks transition-colors font-bold shadow-inner"
              />
            </div>
            <button
              type="button"
              onClick={() => setReminder(!reminder)}
              className={`flex items-center gap-2 px-6 py-4 rounded-2xl border-2 transition-all font-bold text-sm w-full sm:w-auto justify-center ${
                reminder 
                  ? 'bg-tasks/10 border-tasks text-tasks shadow-inner' 
                  : 'bg-bg border-border-color text-text-muted hover:border-text-muted'
              }`}
            >
              <Bell size={18} className={reminder ? 'fill-tasks' : ''} />
              {reminder ? 'Reminder On' : 'Set Reminder'}
            </button>
            <button 
              type="submit" 
              disabled={!newTask.trim()}
              className="bg-gradient-to-r from-tasks to-accent text-bg px-8 rounded-2xl text-lg font-black flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-tasks/20 hover:opacity-90 transition-opacity sm:w-auto w-full py-4"
            >
              <Plus size={20} /> Add Task
            </button>
          </div>
        </div>
      </form>

      {/* Controls: Filter & Sort */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 bg-bg-card p-4 rounded-2xl border border-border-color shadow-sm">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-text-muted" />
          <div className="flex bg-bg rounded-lg p-1 border border-border-color">
            {(['all', 'pending', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-md text-xs font-bold capitalize transition-all ${
                  filter === f ? 'bg-tasks text-white shadow-sm' : 'text-text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <ArrowUpDown size={16} className="text-text-muted" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-bg border border-border-color rounded-lg px-3 py-1.5 text-xs font-bold text-text-secondary focus:outline-none focus:border-tasks transition-colors appearance-none"
          >
            <option value="creationDesc">Newest First</option>
            <option value="creationAsc">Oldest First</option>
            <option value="dueDateAsc">Due Date (Earliest)</option>
            <option value="dueDateDesc">Due Date (Latest)</option>
          </select>
        </div>
      </div>

      <section className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredTasks.map((task: any, index: number) => (
            <motion.div 
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0, transition: { delay: index * 0.05 } }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              key={task.id} 
              className={`group flex items-center gap-5 p-5 md:p-6 rounded-3xl border transition-all duration-300 ${
                task.completed 
                  ? 'bg-bg/50 border-border-color/30 opacity-50' 
                  : 'bg-bg-card border-border-color hover:border-tasks/40 hover:shadow-xl hover:shadow-tasks/5 hover:-translate-y-1'
              }`}
            >
              <button 
                onClick={() => toggleTask(task.id)}
                className="flex-shrink-0 focus:outline-none relative"
              >
                <div className={`absolute inset-0 rounded-full blur-md transition-opacity ${task.completed ? 'opacity-0' : 'opacity-0 group-hover:opacity-100 bg-tasks/30'}`}></div>
                <motion.div
                  whileTap={{ scale: 0.8 }}
                  initial={false}
                  animate={{ color: task.completed ? 'var(--color-tasks)' : 'var(--color-text-muted)' }}
                  className="relative z-10"
                >
                  {task.completed ? (
                    <CheckCircle2 size={32} className="text-tasks" />
                  ) : (
                    <Circle size={32} className="group-hover:text-tasks transition-colors" />
                  )}
                </motion.div>
              </button>
              
              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => toggleTask(task.id)}>
                <motion.span 
                  animate={{ 
                    color: task.completed ? 'var(--color-text-secondary)' : 'var(--color-text-primary)',
                  }}
                  className="text-lg md:text-xl block font-black truncate relative inline-block"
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
                <div className="flex items-center gap-3 mt-2">
                  {task.dueDate && (
                    <span className={`text-sm flex items-center gap-1.5 font-bold ${
                      task.completed ? 'text-text-muted' : 'text-tasks'
                    }`}>
                      <Calendar size={14} />
                      {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}
                    </span>
                  )}
                  {task.reminder && (
                    <span className="text-xs flex items-center gap-1 font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                      <Bell size={12} className="fill-accent" /> Reminder
                    </span>
                  )}
                </div>
              </div>

              <button 
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-3 rounded-xl bg-bg text-text-muted hover:text-white hover:bg-[#FF3B30] transition-all focus:outline-none shadow-sm"
              >
                <Trash2 size={20} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {filteredTasks.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center py-20 text-text-muted text-sm border-2 border-dashed border-border-color rounded-3xl bg-bg/30 font-bold flex flex-col items-center justify-center gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-bg border border-border-color flex items-center justify-center shadow-inner">
                <Target size={28} className="text-text-secondary" />
              </div>
              <div>
                <p className="text-lg text-white mb-1">No tasks found.</p>
                <p className="text-text-secondary">Try changing your filters or add a new task above.</p>
              </div>
            </motion.div>
        )}
      </section>
    </div>
  );
}
