import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wifi, Smartphone, CreditCard, Clock, ArrowLeft, CheckCircle2, Loader2, Zap, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DataHub() {
  const [phone, setPhone] = useState('');
  const [network, setNetwork] = useState('MTN');
  const [bundleId, setBundleId] = useState('1GB');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('buy');

  useEffect(() => {
    fetch('/api/user')
      .then(res => res.json())
      .then(data => setUser(data));
  }, []);

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    
    setIsLoading(true);
    setMessage('');
    
    try {
      const res = await fetch('/api/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          network,
          bundleId,
          amount: bundleId === '1GB' ? 10 : bundleId === '5GB' ? 40 : 80,
          type: 'data_topup'
        })
      });
      const data = await res.json();
      setMessage(data.message);
      
      setTimeout(() => {
        fetch('/api/user')
          .then(res => res.json())
          .then(data => {
            setUser(data);
            setActiveTab('history');
          });
      }, 3000);
      
    } catch (err) {
      setMessage('Failed to initialize payment.');
    } finally {
      setIsLoading(false);
    }
  };

  const getNetworkColor = (net: string) => {
    if (net === 'MTN') return 'border-[#FFCC00] bg-[#FFCC00]/10 text-[#FFCC00] shadow-[0_0_15px_rgba(255,204,0,0.2)]';
    if (net === 'Vodafone') return 'border-[#E31837] bg-[#E31837]/10 text-[#E31837] shadow-[0_0_15px_rgba(227,24,55,0.2)]';
    if (net === 'AirtelTigo') return 'border-[#0033A0] bg-[#0033A0]/10 text-[#0033A0] shadow-[0_0_15px_rgba(0,51,160,0.2)]';
    return 'border-primary bg-primary/10 text-primary';
  };

  return (
    <div className="p-4 md:p-8 space-y-6 relative z-10 max-w-2xl mx-auto pb-24">
      <header className="pt-4 md:pt-0 relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#009879]/30 via-bg-card to-bg-card border border-border-color p-6 shadow-xl group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#009879]/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-[#009879]/30 transition-colors duration-700"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#00C9A7]/10 rounded-full blur-3xl -ml-8 -mb-8"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#009879] to-[#00C9A7] flex items-center justify-center shadow-lg shadow-[#009879]/40 border border-white/10">
              <Activity size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white drop-shadow-sm">Data Hub</h1>
              <p className="text-xs font-bold text-[#00C9A7] mt-1 flex items-center gap-1 uppercase tracking-widest">
                <Zap size={14} /> Instant Connectivity
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex bg-bg-card rounded-xl p-1 border border-border-color shadow-inner relative z-20">
        <button 
          onClick={() => setActiveTab('buy')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-black transition-all duration-300 ${activeTab === 'buy' ? 'bg-gradient-to-r from-[#009879] to-[#00C9A7] text-white shadow-md shadow-[#009879]/20' : 'text-text-muted hover:text-white hover:bg-white/5'}`}
        >
          Buy Data
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-black transition-all duration-300 ${activeTab === 'history' ? 'bg-gradient-to-r from-[#009879] to-[#00C9A7] text-white shadow-md shadow-[#009879]/20' : 'text-text-muted hover:text-white hover:bg-white/5'}`}
        >
          History
        </button>
      </div>

      {activeTab === 'buy' && (
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-bg-card border border-border-color rounded-[1.5rem] p-5 md:p-6 shadow-xl relative overflow-hidden"
        >
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#009879]/5 rounded-full blur-3xl"></div>
          
          <form onSubmit={handleTopUp} className="space-y-6 relative z-10">
            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-3">Select Network</label>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {['MTN', 'Vodafone', 'AirtelTigo'].map(net => (
                  <button
                    key={net}
                    type="button"
                    onClick={() => setNetwork(net)}
                    className={`flex-1 min-w-[100px] py-3 rounded-xl border-2 transition-all font-black text-sm ${
                      network === net 
                        ? getNetworkColor(net)
                        : 'bg-bg text-text-secondary border-transparent hover:border-border-color hover:bg-white/5'
                    }`}
                  >
                    {net}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-3">Phone Number</label>
              <div className={`flex items-center border-2 rounded-xl px-4 h-14 bg-bg transition-all duration-300 shadow-inner ${phone.length === 10 ? 'border-[#009879] shadow-[0_0_15px_rgba(0,152,121,0.1)] bg-[#009879]/5' : 'border-border-color focus-within:border-text-muted focus-within:bg-white/5'}`}>
                <Smartphone size={20} className={`transition-colors ${phone.length === 10 ? 'text-[#009879]' : 'text-text-muted'}`} />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                  placeholder="e.g. 054 XXX XXXX"
                  className="flex-1 bg-transparent text-lg md:text-xl font-black text-white focus:outline-none placeholder:text-text-muted/30 w-full ml-3 tracking-wider"
                  required
                />
                {phone.length === 10 && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <CheckCircle2 size={20} className="text-[#009879]" />
                  </motion.div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-text-muted uppercase tracking-widest mb-3">Select Bundle</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['1GB', '5GB', '10GB', '20GB'].map(bundle => (
                  <button
                    key={bundle}
                    type="button"
                    onClick={() => setBundleId(bundle)}
                    className={`p-4 rounded-xl border-2 transition-all text-center relative overflow-hidden group ${
                      bundleId === bundle 
                        ? 'bg-[#009879]/10 border-[#009879] shadow-[0_0_15px_rgba(0,152,121,0.15)]' 
                        : 'bg-bg border-transparent hover:border-border-color hover:bg-white/5'
                    }`}
                  >
                    {bundleId === bundle && <div className="absolute top-0 right-0 w-16 h-16 bg-[#009879]/20 rounded-full blur-xl -mr-8 -mt-8"></div>}
                    <span className={`block text-xl font-black relative z-10 transition-colors ${bundleId === bundle ? 'text-[#009879]' : 'text-white group-hover:text-[#00C9A7]'}`}>{bundle}</span>
                    <span className="block text-xs font-bold text-text-muted mt-1 relative z-10">GHS {bundle === '1GB' ? '10.00' : bundle === '5GB' ? '40.00' : bundle === '10GB' ? '80.00' : '150.00'}</span>
                  </button>
                ))}
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading || phone.length < 10}
              className="w-full bg-gradient-to-r from-[#009879] to-[#00C9A7] text-white rounded-xl h-14 text-lg font-black flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:from-bg-card disabled:to-bg-card disabled:text-text-muted disabled:border disabled:border-border-color transition-all shadow-lg shadow-[#009879]/20 hover:shadow-[#009879]/30 hover:-translate-y-0.5"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  <Zap size={18} /> Pay Now
                </>
              )}
            </button>
            
            <AnimatePresence>
              {message && (
                <motion.div 
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center text-[#00C9A7] mt-4 text-sm font-black bg-[#009879]/10 border border-[#009879]/30 py-3 rounded-lg shadow-sm"
                >
                  {message}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </motion.section>
      )}

      {activeTab === 'history' && (
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {user?.dataOrders?.length > 0 ? (
            user.dataOrders.slice().reverse().map((order: any, i: number) => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0, transition: { delay: i * 0.05 } }}
                key={i} 
                className="bg-bg-card border border-border-color rounded-2xl p-4 shadow-sm hover:border-[#009879]/50 hover:shadow-[#009879]/10 transition-all group"
              >
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shadow-inner ${order.status === 'success' ? 'bg-[#00C9A7]/10 border border-[#00C9A7]/20' : 'bg-[#FFCC00]/10 border border-[#FFCC00]/20'}`}>
                      <Wifi size={16} className={order.status === 'success' ? 'text-[#00C9A7]' : 'text-[#FFCC00]'} />
                    </div>
                    <div>
                      <span className="text-white font-black text-base block">{order.network} {order.bundleId}</span>
                      <span className="text-text-muted text-xs font-bold mt-0.5 block">To: {order.phone || '0541234567'}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[#00C9A7] font-black text-lg block">GHS {order.amount?.toFixed(2) || '0.00'}</span>
                    <span className={`text-[10px] font-black uppercase tracking-wider mt-0.5 block ${order.status === 'success' ? 'text-[#00C9A7]' : 'text-[#FFCC00]'}`}>{order.status}</span>
                  </div>
                </div>
                <div className="flex justify-between pt-3 border-t border-white/5">
                  <span className="text-text-muted text-[10px] font-mono opacity-70">Ref: {order.reference || 'N/A'}</span>
                  <span className="text-text-muted text-[10px] font-bold">{new Date(order.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-16 bg-bg-card border-2 border-dashed border-border-color rounded-[1.5rem] shadow-sm">
              <div className="w-16 h-16 rounded-full bg-bg border border-border-color flex items-center justify-center mb-4 shadow-inner">
                <Clock size={24} className="text-text-muted opacity-50" />
              </div>
              <p className="text-base text-white font-black mb-1">No History Yet</p>
              <p className="text-xs text-text-muted font-bold">Your data purchase history will appear here.</p>
            </div>
          )}
        </motion.section>
      )}
    </div>
  );
}
