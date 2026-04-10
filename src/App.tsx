/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Sparkles, Wifi, Target, CheckSquare, Gamepad2, Menu, X, Wallet, Brain, User, Layers } from 'lucide-react';
import { useState } from 'react';
import Dashboard from './views/Dashboard';
import AIChat from './views/AIChat';
import DataHub from './views/DataHub';
import Focus from './views/Focus';
import Tasks from './views/Tasks';
import Games from './views/Games';
import Budget from './views/Budget';

const navItems = [
  { path: '/', icon: Home, label: 'Home', color: 'text-primary' },
  { path: '/tasks', icon: CheckSquare, label: 'Tasks', color: 'text-tasks' },
  { path: '/budget', icon: Wallet, label: 'Budget', color: 'text-budget' },
  { path: '/chat', icon: Brain, label: 'Assistant', color: 'text-chat' },
  { path: '/data', icon: Wifi, label: 'Data', color: 'text-accent' },
  { path: '/focus', icon: Target, label: 'Focus', color: 'text-focus' },
  { path: '/games', icon: Gamepad2, label: 'Games', color: 'text-secondary' },
];

function BottomNav() {
  const location = useLocation();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-bg-card/90 backdrop-blur-xl border-t border-border-color pb-safe z-50">
      <div className="flex justify-evenly items-center h-[72px] w-full px-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full pt-2 pb-2 transition-all duration-300`}
            >
              <Icon size={22} className={isActive ? item.color : 'text-text-muted'} />
              <span className={`text-[10px] mt-1 ${isActive ? `font-extrabold ${item.color}` : 'font-semibold text-text-muted'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Sidebar({ isOpen, toggle }: { isOpen: boolean, toggle: () => void }) {
  const location = useLocation();

  return (
    <aside className={`hidden md:flex flex-col fixed top-0 left-0 h-screen bg-bg-card/80 backdrop-blur-xl border-r border-border-color transition-all duration-300 z-50 ${isOpen ? 'w-72' : 'w-20'}`}>
      <div className="flex items-center justify-between p-6 h-[88px] border-b border-border-color/50">
        {isOpen && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <Layers size={16} className="text-white" />
            </div>
            <span className="text-2xl font-black text-white tracking-tight">LifeOS</span>
          </div>
        )}
        <button onClick={toggle} className="p-2 rounded-xl hover:bg-white/5 transition-colors mx-auto md:mx-0 text-text-muted hover:text-white">
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      
      <div className="flex-1 py-8 flex flex-col gap-2 px-4 overflow-y-auto">
        {isOpen && <div className="text-xs font-black text-text-muted uppercase tracking-widest mb-2 px-2">Menu</div>}
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex items-center gap-4 p-3 rounded-2xl transition-all duration-300 relative overflow-hidden ${isActive ? 'bg-white/5 border border-white/10 shadow-lg' : 'hover:bg-white/5 border border-transparent'}`}
              title={!isOpen ? item.label : undefined}
            >
              {isActive && <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-current ${item.color}`}></div>}
              <Icon size={22} className={`relative z-10 transition-colors ${isActive ? item.color : 'text-text-muted group-hover:text-text-primary'}`} />
              {isOpen && (
                <span className={`relative z-10 text-sm transition-colors ${isActive ? `font-black text-white` : 'font-bold text-text-secondary group-hover:text-text-primary'}`}>
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* User Profile Snippet */}
      <div className="p-4 border-t border-border-color/50">
        <div className={`flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer ${!isOpen && 'justify-center'}`}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-white/10 flex items-center justify-center flex-shrink-0">
            <User size={18} className="text-white" />
          </div>
          {isOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">My Profile</p>
              <p className="text-xs font-medium text-text-muted truncate">Settings</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <Router>
      <div className="min-h-screen bg-bg text-text-primary font-sans selection:bg-primary/30 flex">
        <Sidebar isOpen={isSidebarOpen} toggle={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'md:ml-72' : 'md:ml-20'} pb-[72px] md:pb-0 min-h-screen relative`}>
          <div className="max-w-4xl mx-auto h-full">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/budget" element={<Budget />} />
              <Route path="/chat" element={<AIChat />} />
              <Route path="/data" element={<DataHub />} />
              <Route path="/focus" element={<Focus />} />
              <Route path="/games" element={<Games />} />
            </Routes>
          </div>
        </main>
        
        <BottomNav />
      </div>
    </Router>
  );
}
