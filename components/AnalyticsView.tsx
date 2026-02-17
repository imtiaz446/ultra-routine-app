
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { DayProgress, Habit, UserStats } from '../types';
import { subDays, format, subMonths, eachMonthOfInterval, startOfMonth, endOfMonth, isWithinInterval, differenceInDays } from 'date-fns';

interface AnalyticsProps {
  history: DayProgress[];
  habits: Habit[];
  stats: UserStats;
}

const AnalyticsView: React.FC<AnalyticsProps> = ({ history, habits, stats }) => {
  // Weekly Chart Data
  const weeklyChartData = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    const entry = history.find(h => h.date === dateStr);
    return {
      name: format(d, 'EEE'),
      completed: entry ? entry.completedHabitIds.length : 0,
      total: habits.length,
    };
  });

  // Yearly Chart Data (Last 12 Months)
  const yearlyChartData = useMemo(() => {
    const months = eachMonthOfInterval({
      start: subMonths(new Date(), 11),
      end: new Date(),
    });

    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      
      const monthEntries = history.filter(entry => {
        const entryDate = new Date(entry.date);
        return isWithinInterval(entryDate, { start: monthStart, end: monthEnd });
      });

      const totalCompletedInMonth = monthEntries.reduce((acc, entry) => acc + entry.completedHabitIds.length, 0);
      const totalPossibleInMonth = habits.length * (differenceInDays(monthEnd, monthStart) + 1);
      const rate = totalPossibleInMonth > 0 ? (totalCompletedInMonth / totalPossibleInMonth) * 100 : 0;

      return {
        name: format(month, 'MMM'),
        rate: Math.round(rate),
      };
    });
  }, [history, habits]);

  // Longest Streak Calculation
  const longestStreak = useMemo(() => {
    if (history.length === 0) return 0;
    
    const sortedHistory = [...history].sort((a, b) => a.date.localeCompare(b.date));
    
    let currentLongest = 0;
    let currentCount = 0;
    let lastDate: Date | null = null;

    sortedHistory.forEach(entry => {
      if (entry.completedHabitIds.length > 0) {
        const currentDate = new Date(entry.date);
        
        if (lastDate && differenceInDays(currentDate, lastDate) === 1) {
          currentCount++;
        } else {
          currentCount = 1;
        }
        
        lastDate = currentDate;
        if (currentCount > currentLongest) currentLongest = currentCount;
      }
    });

    return currentLongest;
  }, [history]);

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-3xl font-black tracking-tighter">Performance</h1>
        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest text-[10px]">Real-time Mastery Metrics</p>
      </header>

      {/* High Level Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-premium p-6 rounded-[2.5rem] border border-white/20">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global XP</span>
          <div className="text-3xl font-black mt-1 text-indigo-600">{stats.xp}</div>
        </div>
        <div className="glass-premium p-6 rounded-[2.5rem] border border-white/20">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Streak</span>
          <div className="text-3xl font-black mt-1 text-orange-500">{stats.streak}d</div>
        </div>
      </div>

      {/* NEW: Graphic Design Analytics Card */}
      <div className="glass-premium p-6 rounded-[2.5rem] bg-gradient-to-br from-indigo-900 to-slate-900 text-white border-none shadow-xl overflow-hidden relative">
         <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/10 blur-3xl" />
         <h3 className="text-[10px] font-black uppercase tracking-widest text-cyan-400 mb-4">Design Studio Analytics</h3>
         <div className="grid grid-cols-2 gap-4">
            <div>
               <p className="text-[9px] font-black text-slate-500 uppercase">Studio Level</p>
               <p className="text-xl font-black text-white">{stats.designStats.level}</p>
            </div>
            <div className="text-right">
               <p className="text-[9px] font-black text-slate-500 uppercase">Perfect Days</p>
               <p className="text-xl font-black text-cyan-400">{stats.designStats.perfectDays}</p>
            </div>
         </div>
      </div>

      {/* Weekly Activity Chart */}
      <div className="glass-premium p-6 rounded-[2.5rem] shadow-lg h-[320px] border border-white/10">
        <h3 className="text-sm font-black mb-8 text-slate-800 dark:text-white flex items-center gap-3 uppercase tracking-widest">
          <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
          Weekly Consistency
        </h3>
        <ResponsiveContainer width="100%" height="80%">
          <AreaChart data={weeklyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} />
            <Tooltip 
              contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.2)', padding: '15px' }}
            />
            <Area 
              type="monotone" 
              dataKey="completed" 
              stroke="#6366f1" 
              strokeWidth={4}
              fillOpacity={1} 
              fill="url(#colorComp)" 
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Yearly Monthly Breakdown Chart */}
      <div className="glass-premium p-6 rounded-[2.5rem] shadow-lg h-[320px] border border-white/10">
        <h3 className="text-sm font-black mb-8 text-slate-800 dark:text-white flex items-center gap-3 uppercase tracking-widest">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          Annual Trajectory
        </h3>
        <ResponsiveContainer width="100%" height="80%">
          <BarChart data={yearlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} />
            <Tooltip 
              cursor={{ fill: 'rgba(0,0,0,0.05)' }}
              contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.2)', padding: '15px' }}
            />
            <Bar dataKey="rate" radius={[8, 8, 0, 0]} animationDuration={2000}>
              {yearlyChartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.rate > 70 ? '#10b981' : entry.rate > 40 ? '#6366f1' : '#cbd5e1'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Habit Breakdown */}
      <div className="glass-premium p-8 rounded-[3rem] border border-white/10 shadow-xl">
        <h3 className="text-base font-black mb-8 tracking-tight">Core Mastery Breakdown</h3>
        <div className="space-y-6">
          {habits.map(habit => {
            const completions = history.filter(h => h.completedHabitIds.includes(habit.id)).length;
            const percentage = history.length > 0 ? (completions / history.length) * 100 : 0;
            return (
              <div key={habit.id} className="flex items-center gap-5">
                <div 
                  className="w-12 h-12 rounded-[1.2rem] flex items-center justify-center text-2xl shadow-inner"
                  style={{ backgroundColor: `${habit.color}15`, color: habit.color }}
                >
                  {habit.icon}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-[11px] font-black uppercase mb-2 tracking-widest">
                    <span className="text-slate-700 dark:text-slate-300">{habit.name}</span>
                    <span className="text-indigo-600 dark:text-indigo-400">{Math.round(percentage)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800/60 h-2.5 rounded-full overflow-hidden p-0.5">
                    <div 
                      className="h-full rounded-full transition-all duration-[2s] ease-out shadow-lg"
                      style={{ width: `${percentage}%`, backgroundColor: habit.color, boxShadow: `0 0 10px ${habit.color}40` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      <button 
        onClick={() => window.print()}
        className="w-full py-5 glass-premium text-indigo-600 dark:text-cyan-400 font-black rounded-3xl active:scale-[0.98] transition-all shadow-xl uppercase tracking-[0.2em] text-[10px] border border-white/20"
      >
        Export Mastery Report PDF
      </button>
    </div>
  );
};

export default AnalyticsView;
