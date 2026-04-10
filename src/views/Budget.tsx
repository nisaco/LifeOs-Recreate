import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, TrendingDown, DollarSign, Plus, Sparkles, Loader2, Trash2, Wallet } from 'lucide-react';
import Markdown from 'react-markdown';

export default function Budget() {
  const [user, setUser] = useState<any>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [aiAdvice, setAiAdvice] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    fetch('/api/user')
      .then(res => res.json())
      .then(data => setUser(data));
  }, []);

  const addTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !user) return;

    const newTransaction = {
      id: Date.now(),
      amount: parseFloat(amount),
      description,
      type,
      date: new Date().toISOString()
    };

    const updatedBudget = [...(user.budget || []), newTransaction];
    setUser({ ...user, budget: updatedBudget });
    setAmount('');
    setDescription('');

    await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tasks: user.tasks, budget: updatedBudget })
    });
  };

  const deleteTransaction = async (id: number) => {
    if (!user) return;
    const updatedBudget = user.budget.filter((t: any) => t.id !== id);
    setUser({ ...user, budget: updatedBudget });

    await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tasks: user.tasks, budget: updatedBudget })
    });
  };

  const getAiAdvice = async () => {
    if (!user) return;
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: "Analyze my current budget and give me 2 short, highly actionable financial tips based on my spending patterns. Format it beautifully using markdown.",
          sessionId: 'budget_advice',
          liveContext: {
            tasks: user.tasks,
            budget: user.budget,
            isPro: user.isPro
          }
        })
      });
      const data = await res.json();
      if (res.ok && data.reply) {
        setAiAdvice(data.reply);
      } else {
        setAiAdvice(data.error || "Unable to fetch advice at the moment.");
      }
    } catch (err) {
      setAiAdvice("Network error. Unable to fetch advice.");
    } finally {
      setIsAiLoading(false);
    }
  };

  if (!user) return (
    <div className="p-8 h-screen flex items-center justify-center text-text-muted">
      <Loader2 className="animate-spin" size={24} />
    </div>
  );

  const budget = user.budget || [];
  const totalIncome = budget.filter((t: any) => t.type === 'income').reduce((acc: number, curr: any) => acc + curr.amount, 0);
  const totalExpense = budget.filter((t: any) => t.type === 'expense').reduce((acc: number, curr: any) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;

  // Calculate percentage for progress bar
  const totalFlow = totalIncome + totalExpense;
  const incomePercent = totalFlow === 0 ? 50 : (totalIncome / totalFlow) * 100;
  const expensePercent = totalFlow === 0 ? 50 : (totalExpense / totalFlow) * 100;

  return (
    <div className="p-4 md:p-8 space-y-8 relative z-10 max-w-3xl mx-auto pb-24">
      <header className="pt-4 md:pt-0 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-budget/20 to-secondary/20 flex items-center justify-center mb-4 border border-budget/30 shadow-lg shadow-budget/10">
            <Wallet size={32} className="text-budget" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white">Finances</h1>
          <p className="text-sm font-bold text-text-secondary mt-2">Track, analyze, and optimize your budget.</p>
        </div>
      </header>

      {/* Balance Card - Premium Redesign */}
      <div className="bg-bg-card border border-border-color rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-budget/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-budget/20 transition-colors duration-700"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-secondary/10 rounded-full blur-3xl -ml-10 -mb-10"></div>
        
        <div className="relative z-10">
          <p className="text-sm font-extrabold text-text-muted uppercase tracking-widest mb-2">Net Balance</p>
          <h2 className="text-5xl md:text-6xl font-black text-white tracking-tighter mb-8 drop-shadow-md">
            <span className="text-budget mr-1">₵</span>
            {balance.toFixed(2)}
          </h2>
          
          {/* Visual Flow Bar */}
          <div className="w-full h-3 bg-bg rounded-full overflow-hidden flex mb-6 shadow-inner">
            <motion.div initial={{ width: 0 }} animate={{ width: `${incomePercent}%` }} className="h-full bg-[#06D6A0]"></motion.div>
            <motion.div initial={{ width: 0 }} animate={{ width: `${expensePercent}%` }} className="h-full bg-[#FF6584]"></motion.div>
          </div>

          <div className="flex gap-4 md:gap-6">
            <div className="flex-1 bg-bg/50 backdrop-blur-md rounded-2xl p-4 md:p-5 border border-white/5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#06D6A0]/20 flex items-center justify-center border border-[#06D6A0]/30">
                  <TrendingUp size={16} className="text-[#06D6A0]" />
                </div>
                <span className="text-xs font-extrabold text-text-muted uppercase tracking-widest">Income</span>
              </div>
              <p className="text-2xl font-black text-[#06D6A0]">₵{totalIncome.toFixed(2)}</p>
            </div>
            <div className="flex-1 bg-bg/50 backdrop-blur-md rounded-2xl p-4 md:p-5 border border-white/5 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-xl bg-[#FF6584]/20 flex items-center justify-center border border-[#FF6584]/30">
                  <TrendingDown size={16} className="text-[#FF6584]" />
                </div>
                <span className="text-xs font-extrabold text-text-muted uppercase tracking-widest">Expense</span>
              </div>
              <p className="text-2xl font-black text-[#FF6584]">₵{totalExpense.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Add Transaction */}
        <form onSubmit={addTransaction} className="bg-bg-card border border-border-color rounded-3xl p-6 shadow-xl relative overflow-hidden group focus-within:border-budget/50 transition-colors flex flex-col justify-between">
          <div className="absolute inset-0 bg-gradient-to-br from-budget/5 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
          <div className="relative z-10 space-y-5">
            <div className="flex gap-2 p-1.5 bg-bg rounded-2xl border border-border-color shadow-inner">
              <button 
                type="button"
                onClick={() => setType('expense')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-black transition-all ${type === 'expense' ? 'bg-[#FF6584] text-white shadow-md' : 'text-text-muted hover:text-white'}`}
              >
                Expense
              </button>
              <button 
                type="button"
                onClick={() => setType('income')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-black transition-all ${type === 'income' ? 'bg-[#06D6A0] text-white shadow-md' : 'text-text-muted hover:text-white'}`}
              >
                Income
              </button>
            </div>
            
            <div className="relative">
              <DollarSign size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-bg border-2 border-border-color rounded-2xl py-4 pl-12 pr-4 text-2xl text-white focus:outline-none focus:border-budget transition-colors font-black shadow-inner"
                required
              />
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was this for?"
              className="w-full bg-bg border-2 border-border-color rounded-2xl py-4 px-5 text-base text-white focus:outline-none focus:border-budget transition-colors font-bold shadow-inner"
              required
            />
            <button 
              type="submit" 
              className={`w-full text-bg py-4 rounded-2xl text-lg font-black flex items-center justify-center gap-2 shadow-lg hover:opacity-90 transition-opacity ${type === 'expense' ? 'bg-gradient-to-r from-[#FF6584] to-[#FF3B30] shadow-[#FF6584]/20' : 'bg-gradient-to-r from-[#06D6A0] to-[#34C759] shadow-[#06D6A0]/20'}`}
            >
              <Plus size={20} /> Add Record
            </button>
          </div>
        </form>

        {/* AI Advisor Card */}
        <div className="bg-gradient-to-br from-bg-card to-bg border border-border-color rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-chat/10 rounded-full blur-3xl"></div>
          
          <div className="flex items-center justify-between mb-6 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-chat/20 flex items-center justify-center border border-chat/30">
                <Sparkles size={20} className="text-chat" />
              </div>
              <h3 className="text-lg font-black text-white">Insights</h3>
            </div>
            <button 
              onClick={getAiAdvice}
              disabled={isAiLoading}
              className="text-xs font-extrabold bg-chat text-white px-4 py-2 rounded-xl hover:bg-chat/80 transition-colors disabled:opacity-50 shadow-lg shadow-chat/20 flex items-center gap-2"
            >
              {isAiLoading ? <Loader2 size={14} className="animate-spin" /> : 'Analyze'}
            </button>
          </div>
          
          <div className="flex-1 relative z-10 flex flex-col">
            <AnimatePresence mode="wait">
              {aiAdvice ? (
                <motion.div 
                  key="advice"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-text-primary leading-relaxed bg-bg/80 backdrop-blur-sm p-5 rounded-2xl border border-border-color flex-1 overflow-y-auto custom-scrollbar"
                >
                  <div className="markdown-body prose prose-invert prose-sm max-w-none">
                    <Markdown>{aiAdvice}</Markdown>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-border-color rounded-2xl bg-bg/30"
                >
                  <Sparkles size={24} className="text-text-muted mb-3" />
                  <p className="text-sm font-bold text-text-secondary">Tap Analyze to get personalized insights on your spending habits.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <section className="bg-bg-card border border-border-color rounded-[2rem] p-6 md:p-8 shadow-xl">
        <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
          <TrendingUp size={20} className="text-budget" /> Transaction History
        </h3>
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {budget.slice().reverse().map((t: any, index: number) => (
              <motion.div 
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0, transition: { delay: index * 0.05 } }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={t.id} 
                className="flex items-center justify-between p-5 rounded-2xl bg-bg border border-border-color shadow-sm group hover:border-budget/30 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-inner ${t.type === 'income' ? 'bg-[#06D6A0]/10 text-[#06D6A0] border border-[#06D6A0]/20' : 'bg-[#FF6584]/10 text-[#FF6584] border border-[#FF6584]/20'}`}>
                    {t.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                  </div>
                  <div>
                    <p className="text-base font-black text-white">{t.description}</p>
                    <p className="text-xs font-bold text-text-muted mt-1 uppercase tracking-wider">
                      {new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-xl font-black tracking-tight ${t.type === 'income' ? 'text-[#06D6A0]' : 'text-white'}`}>
                    {t.type === 'income' ? '+' : '-'}₵{t.amount.toFixed(2)}
                  </span>
                  <button 
                    onClick={() => deleteTransaction(t.id)}
                    className="opacity-0 group-hover:opacity-100 p-2.5 rounded-xl bg-bg-card text-text-muted hover:text-white hover:bg-[#FF3B30] transition-all focus:outline-none shadow-sm"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {budget.length === 0 && (
            <div className="text-center py-12 text-text-muted text-sm border-2 border-dashed border-border-color rounded-3xl bg-bg/30 font-bold flex flex-col items-center justify-center gap-3">
              <Wallet size={24} className="text-text-secondary" />
              <p>No transactions recorded yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
