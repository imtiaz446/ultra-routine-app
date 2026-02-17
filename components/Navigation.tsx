
import React from 'react';
import { ViewState } from '../types';

interface NavProps {
  activeView: ViewState;
  onViewChange: (view: ViewState) => void;
}

const Navigation: React.FC<NavProps> = ({ activeView, onViewChange }) => {
  const items: { id: ViewState; icon: string; label: string }[] = [
    { id: 'dashboard', icon: '🏠', label: 'Quest' },
    { id: 'design', icon: '🎨', label: 'Studio' },
    { id: 'analytics', icon: '📊', label: 'Stats' },
    { id: 'calendar', icon: '📅', label: 'History' },
    { id: 'motivation', icon: '✨', label: 'Zen' },
    { id: 'settings', icon: '⚙️', label: 'Core' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 px-6 pb-8 z-50 pointer-events-none">
      <nav className="pointer-events-auto h-20 glass-premium rounded-[2.2rem] flex items-center justify-around px-2 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/10 dark:border-white/5 bg-white/70 dark:bg-[#020617]/80">
        {items.map(item => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`flex flex-col items-center justify-center transition-all duration-500 relative px-4 py-2 rounded-2xl ${
                isActive ? 'scale-110' : 'opacity-40 scale-90 grayscale'
              }`}
            >
              {isActive && (
                <div className="absolute inset-0 bg-indigo-600/10 dark:bg-cyan-400/10 blur-xl rounded-full animate-pulse" />
              )}
              <span className={`text-2xl mb-0.5 transition-transform ${isActive ? '-translate-y-1' : ''}`}>
                {item.icon}
              </span>
              <span className={`text-[8px] font-black uppercase tracking-[0.15em] ${isActive ? 'text-indigo-600 dark:text-cyan-400' : 'text-slate-400'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -bottom-1 w-4 h-1 bg-indigo-600 dark:bg-cyan-400 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Navigation;
