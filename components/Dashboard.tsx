
import React from 'react';
import { Habit, DayProgress, UserStats, DesignDayProgress } from '../types';
import { format } from 'date-fns';

interface DashboardProps {
  habits: Habit[];
  history: DayProgress[];
  stats: UserStats;
  onToggleHabit: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ habits, history, stats, onToggleHabit }) => {
  const todayDate = format(new Date(), 'yyyy-MM-dd');
  const todayEntry = history.find(h => h.date === todayDate);
  const completedCount = todayEntry ? todayEntry.completedHabitIds.length : 0;
  const progressPercent = habits.length > 0 ? (completedCount / habits.length) * 100 : 0;

  // Design Mastery Summary
  const designStats = stats.designStats;
  
  // Circular progress settings
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="space-y-10 pb-12">
      {/* Header with Level Badge */}
      <header className="flex justify-between items-start px-2">
        <div>
          <h2 className="text-[10px] font-extrabold text-indigo-500 dark:text-cyan-400 uppercase tracking-[0.2em] mb-1">
            {format(new Date(), 'EEEE, MMM d')}
          </h2>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-500 dark:from-cyan-400 dark:to-purple-400">Zen</span>
          </h1>
        </div>
        <div className="flex flex-col items-end">
          <div className="relative p-[2px] rounded-2xl bg-gradient-to-tr from-indigo-500 via-pink-500 to-cyan-500 shadow-lg shadow-indigo-500/20">
            <div className="bg-white dark:bg-slate-900 px-4 py-1.5 rounded-[14px] flex items-center gap-2">
              <span className="text-xs font-black text-slate-900 dark:text-white">Lvl {stats.level}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
             <div className="h-1.5 w-24 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500" style={{ width: `${(stats.xp % 500) / 5}%` }} />
             </div>
             <span className="text-[10px] font-bold text-slate-400 uppercase">XP</span>
          </div>
        </div>
      </header>

      {/* Hero Circular Progress */}
      <section className="flex flex-col items-center justify-center py-4">
        <div className="relative flex items-center justify-center">
          <svg className="w-48 h-48 drop-shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <circle
              className="text-slate-200 dark:text-slate-800"
              strokeWidth="10"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="96"
              cy="96"
            />
            <circle
              className="progress-ring__circle text-indigo-600 dark:text-cyan-400"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="96"
              cy="96"
            />
          </svg>
          
          <div className="absolute flex flex-col items-center">
            <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
              {Math.round(progressPercent)}%
            </span>
            <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest mt-1">
              Complete
            </span>
          </div>
        </div>
        
        <div className="flex gap-10 mt-6">
          <div className="text-center">
             <div className="text-xl font-black text-indigo-600 dark:text-cyan-400">{completedCount}</div>
             <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Done</div>
          </div>
          <div className="text-center">
             <div className="text-xl font-black text-pink-500">{habits.length - completedCount}</div>
             <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Left</div>
          </div>
        </div>
      </section>

      {/* NEW: Graphic Design Practice Mini Card */}
      <section className="px-1">
        <div className="glass-premium p-6 rounded-[2.5rem] bg-gradient-to-br from-slate-900 to-indigo-950 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform">
            <span className="text-6xl">🎨</span>
          </div>
          <div className="relative z-10">
            <h3 className="text-sm font-black uppercase tracking-widest text-cyan-400 mb-4">Design Mastery Practice</h3>
            <div className="flex justify-between items-end mb-2">
               <span className="text-2xl font-black">{designStats.streak} Day Streak</span>
               <span className="text-[10px] font-bold text-slate-400 uppercase">{designStats.level}</span>
            </div>
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
               <div 
                className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 transition-all duration-1000"
                style={{ width: `${Math.min(100, (designStats.xp % 1500) / 15)}%` }}
               />
            </div>
          </div>
        </div>
      </section>

      {/* Habit Tiles */}
      <section className="px-1">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Daily Quests</h3>
          <div className="flex gap-2">
            <button className="p-2 glass-premium rounded-xl text-xs font-bold text-indigo-600">⚡ Smart View</button>
          </div>
        </div>
        
        <div className="space-y-4">
          {habits.map(habit => {
            const isCompleted = todayEntry?.completedHabitIds.includes(habit.id);
            return (
              <button
                key={habit.id}
                onClick={() => onToggleHabit(habit.id)}
                className={`w-full glass-premium p-4 rounded-[2rem] flex items-center justify-between transition-all duration-300 active:scale-[0.97] group border-l-4 ${
                  isCompleted ? 'border-l-indigo-500 scale-[0.99] opacity-80' : 'border-l-transparent'
                }`}
                style={{ 
                   background: isCompleted ? (document.documentElement.classList.contains('dark') ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)') : undefined 
                }}
              >
                <div className="flex items-center gap-4">
                  <div 
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-all duration-500 shadow-inner ${
                      isCompleted ? 'scale-90 rotate-12' : 'group-hover:scale-110'
                    }`}
                    style={{ 
                      backgroundColor: isCompleted ? habit.color : `${habit.color}15`,
                      color: isCompleted ? 'white' : habit.color,
                      boxShadow: isCompleted ? `0 8px 20px -5px ${habit.color}80` : 'none'
                    }}
                  >
                    {isCompleted ? '✓' : habit.icon}
                  </div>
                  <div className="text-left">
                    <h4 className={`text-base font-bold transition-all ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                      {habit.name}
                    </h4>
                    <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                      +{isCompleted ? '0' : '20'} XP • {habit.category}
                    </p>
                  </div>
                </div>
                
                <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                  isCompleted ? 'bg-indigo-500 border-indigo-500 rotate-[360deg]' : 'border-slate-200 dark:border-slate-800'
                }`}>
                  {isCompleted && (
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Streak Booster Card */}
      <section className="px-1">
        <div className="glass-premium p-8 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 relative overflow-hidden shadow-2xl shadow-indigo-500/30">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-black text-white tracking-tighter">Day {stats.completedDays}</h3>
              <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mt-1">Consistency Streak</p>
              
              <div className="mt-6 flex items-center gap-1">
                 {[...Array(7)].map((_, i) => (
                   <div key={i} className={`h-1.5 w-6 rounded-full ${i < (stats.completedDays % 7) ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]' : 'bg-white/20'}`} />
                 ))}
              </div>
            </div>
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center text-4xl animate-float">
              🔥
            </div>
          </div>
        </div>
      </section>

      {/* Trophies Slider */}
      <section className="px-1 space-y-4">
        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Unlocked Relics</h3>
        <div className="flex gap-4 overflow-x-auto pb-6 no-scrollbar">
          {stats.badges.map(badge => (
            <div 
              key={badge.id}
              className={`min-w-[130px] p-6 rounded-[2rem] glass-premium text-center border flex flex-col items-center gap-3 transition-all ${
                badge.unlockedAt ? 'border-indigo-400 dark:border-cyan-400 shadow-lg' : 'opacity-30 grayscale'
              }`}
            >
              <div className={`text-4xl ${badge.unlockedAt ? 'animate-bounce' : ''}`}>{badge.icon}</div>
              <h4 className="text-[10px] font-black uppercase tracking-widest">{badge.name}</h4>
              {badge.unlockedAt && (
                 <div className="h-1 w-8 bg-indigo-500 rounded-full" />
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
