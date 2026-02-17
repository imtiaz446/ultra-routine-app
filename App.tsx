
import React, { useState, useEffect } from 'react';
import { Habit, DayProgress, UserStats, ViewState, Badge, DesignDayProgress, SoftwareUsage, SoftwareTasks } from './types';
import LockScreen from './components/LockScreen';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import AnalyticsView from './components/AnalyticsView';
import CalendarView from './components/CalendarView';
import SettingsView from './components/SettingsView';
import MotivationView from './components/MotivationView';
import DesignDashboard from './components/DesignDashboard';
import { initialHabits, initialBadges } from './constants';
import * as storage from './utils/storage';
import { format, subDays, isSameDay } from 'date-fns';
import confetti from 'canvas-confetti';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<ViewState>('dashboard');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  
  // App Data State
  const [habits, setHabits] = useState<Habit[]>([]);
  const [history, setHistory] = useState<DayProgress[]>([]);
  const [designHistory, setDesignHistory] = useState<DesignDayProgress[]>([]);
  const [stats, setStats] = useState<UserStats>({
    xp: 0,
    level: 1,
    completedDays: 0,
    streak: 0,
    badges: initialBadges,
    designStats: {
      xp: 0,
      level: 'Beginner',
      totalHours: { photoshop: 0, illustrator: 0, canva: 0, figma: 0 },
      streak: 0,
      perfectDays: 0
    }
  });

  // Load Data
  useEffect(() => {
    const savedHabits = storage.getHabits();
    const savedHistory = storage.getHistory();
    const savedDesignHistory = storage.getDesignHistory();
    const savedStats = storage.getStats();
    const savedDarkMode = storage.getDarkMode();

    setHabits(savedHabits.length > 0 ? savedHabits : initialHabits);
    setHistory(savedHistory);
    setDesignHistory(savedDesignHistory);
    if (savedStats) setStats(savedStats);
    setDarkMode(savedDarkMode);
    
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Save Data
  useEffect(() => {
    if (habits.length > 0) storage.saveHabits(habits);
    storage.saveHistory(history);
    storage.saveDesignHistory(designHistory);
    storage.saveStats(stats);
  }, [habits, history, designHistory, stats]);

  const toggleDarkMode = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    storage.saveDarkMode(newVal);
    if (newVal) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleHabitToggle = (habitId: string) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const existingIndex = history.findIndex(h => h.date === today);
    
    let newHistory = [...history];
    let justCompleted = false;

    if (existingIndex > -1) {
      const day = { ...newHistory[existingIndex] };
      if (day.completedHabitIds.includes(habitId)) {
        day.completedHabitIds = day.completedHabitIds.filter(id => id !== habitId);
      } else {
        day.completedHabitIds = [...day.completedHabitIds, habitId];
        justCompleted = true;
      }
      newHistory[existingIndex] = day;
    } else {
      newHistory.push({ date: today, completedHabitIds: [habitId] });
      justCompleted = true;
    }

    setHistory(newHistory);

    if (justCompleted) {
      updateXP(20);
    }

    const currentCompletedCount = existingIndex > -1 
      ? newHistory[existingIndex].completedHabitIds.length 
      : 1;
      
    if (currentCompletedCount === habits.length) {
      handleFullCompletion();
    }
  };

  const updateXP = (amount: number) => {
    setStats(prev => {
      const newXp = prev.xp + amount;
      const newLevel = Math.floor(newXp / 500) + 1;
      
      if (newLevel > prev.level) {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      return { ...prev, xp: newXp, level: newLevel };
    });
  };

  const handleFullCompletion = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    
    setStats(prev => {
      const newCompletedDays = prev.completedDays + 1;
      let newBadges = [...prev.badges];
      
      if (newCompletedDays === 5) newBadges[0].unlockedAt = Date.now();
      if (newCompletedDays === 15) newBadges[1].unlockedAt = Date.now();
      if (newCompletedDays === 30) newBadges[2].unlockedAt = Date.now();

      return {
        ...prev,
        completedDays: newCompletedDays,
        streak: prev.streak + 1,
        badges: newBadges
      };
    });
  };

  const calculateDesignStreak = (history: DesignDayProgress[]) => {
    if (history.length === 0) return 0;
    const sorted = [...history].sort((a, b) => b.date.localeCompare(a.date));
    let streak = 0;
    
    for (let i = 0; i < sorted.length; i++) {
        const entryDate = new Date(sorted[i].date);
        const totalCompleted = Object.values(sorted[i].tasks).flat().length;
        
        // Count day if at least 1 design task was done
        if (totalCompleted > 0) {
            if (isSameDay(entryDate, subDays(new Date(), streak))) {
                streak++;
            } else {
                break;
            }
        } else {
            if (i === 0 && isSameDay(entryDate, new Date())) continue;
            break;
        }
    }
    return streak;
  };

  const updateDesignData = (data: Partial<DesignDayProgress>, xpGained: number, hoursMap: Partial<SoftwareUsage>) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const existingIndex = designHistory.findIndex(h => h.date === today);
    let newHistory = [...designHistory];
    
    if (existingIndex > -1) {
      newHistory[existingIndex] = { ...newHistory[existingIndex], ...data };
    } else {
      newHistory.push({
        date: today,
        tasks: data.tasks || { photoshop: [], illustrator: [], canva: [], figma: [] },
        hours: data.hours || { photoshop: 0, illustrator: 0, canva: 0, figma: 0 },
        reflection: data.reflection || '',
        previewImage: data.previewImage
      });
    }
    setDesignHistory(newHistory);

    // Check for 100% Core Completion
    const updatedEntry = newHistory.find(h => h.date === today);
    const coreTasksCompleted = [
        updatedEntry?.tasks.photoshop.includes('ps-practice'),
        updatedEntry?.tasks.illustrator.includes('ai-pen'),
        updatedEntry?.tasks.canva.includes('cv-social'),
        updatedEntry?.tasks.figma.includes('fg-screen'),
        !!updatedEntry?.previewImage
    ].filter(Boolean).length;

    const wasPerfectBefore = existingIndex > -1 && 
      [designHistory[existingIndex].tasks.photoshop.includes('ps-practice'),
       designHistory[existingIndex].tasks.illustrator.includes('ai-pen'),
       designHistory[existingIndex].tasks.canva.includes('cv-social'),
       designHistory[existingIndex].tasks.figma.includes('fg-screen'),
       !!designHistory[existingIndex].previewImage].filter(Boolean).length === 5;

    if (coreTasksCompleted === 5 && !wasPerfectBefore) {
        confetti({
            particleCount: 150,
            spread: 90,
            colors: ['#00d2ff', '#a259ff', '#ff007f']
        });
    }

    if (xpGained !== 0 || Object.values(hoursMap).some(h => h !== 0) || (coreTasksCompleted === 5 && !wasPerfectBefore)) {
      setStats(prev => {
        const newDesignXp = prev.designStats.xp + xpGained;
        const newTotalHours = { ...prev.designStats.totalHours };
        
        Object.entries(hoursMap).forEach(([sw, h]) => {
          newTotalHours[sw as keyof SoftwareUsage] = Math.max(0, (newTotalHours[sw as keyof SoftwareUsage] || 0) + (h || 0));
        });

        const newStreak = calculateDesignStreak(newHistory);
        const newPerfectDays = (coreTasksCompleted === 5 && !wasPerfectBefore) ? (prev.designStats.perfectDays + 1) : prev.designStats.perfectDays;
        
        // Level thresholds
        let newDesignLevel = 'Beginner';
        if (newDesignXp >= 10000) newDesignLevel = 'Pro Designer';
        else if (newDesignXp >= 5000) newDesignLevel = 'Advanced';
        else if (newDesignXp >= 1500) newDesignLevel = 'Intermediate';

        if (newDesignLevel !== prev.designStats.level) {
           confetti({ 
               particleCount: 150, 
               spread: 80,
               colors: ['#00d2ff', '#ff007f', '#a020f0'] 
           });
        }

        return {
          ...prev,
          designStats: {
            ...prev.designStats,
            xp: Math.max(0, newDesignXp),
            level: newDesignLevel,
            totalHours: newTotalHours,
            streak: newStreak,
            perfectDays: newPerfectDays
          }
        };
      });
    }
  };

  const resetAllData = () => {
    if (confirm("Are you sure you want to reset all data? This cannot be undone.")) {
      storage.clearAll();
      window.location.reload();
    }
  };

  if (!isAuthenticated) {
    return <LockScreen onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen pb-24 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -right-24 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <main className="flex-1 px-5 pt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeView === 'dashboard' && (
          <Dashboard 
            habits={habits} 
            history={history} 
            stats={stats} 
            onToggleHabit={handleHabitToggle} 
          />
        )}
        {activeView === 'analytics' && <AnalyticsView history={history} habits={habits} stats={stats} />}
        {activeView === 'calendar' && <CalendarView history={history} habits={habits} />}
        {activeView === 'motivation' && <MotivationView habits={habits} stats={stats} history={history} />}
        {activeView === 'design' && (
          <DesignDashboard 
            history={designHistory} 
            stats={stats.designStats} 
            onUpdate={updateDesignData} 
          />
        )}
        {activeView === 'settings' && (
          <SettingsView 
            darkMode={darkMode} 
            onToggleDarkMode={toggleDarkMode} 
            onReset={resetAllData}
          />
        )}
      </main>

      <Navigation activeView={activeView} onViewChange={setActiveView} />
    </div>
  );
};

export default App;
