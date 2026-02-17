
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { UserStats, Habit, DayProgress } from '../types';
import { format } from 'date-fns';

interface MotivationProps {
  stats: UserStats;
  habits: Habit[];
  history: DayProgress[];
}

const MotivationView: React.FC<MotivationProps> = ({ stats, habits, history }) => {
  const [advice, setAdvice] = useState<string>('"The secret of your future is hidden in your daily routine." — Mike Murdock');
  const [loading, setLoading] = useState(false);

  const getAIAdvice = async () => {
    if (loading) return;
    setLoading(true);
    
    try {
      // Initialize the Gemini API client
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const todayDate = format(new Date(), 'yyyy-MM-dd');
      const todayEntry = history.find(h => h.date === todayDate);
      const completedCount = todayEntry ? todayEntry.completedHabitIds.length : 0;
      
      const prompt = `You are a Zen Habit Coach. 
      User Profile: Level ${stats.level}, XP ${stats.xp % 500}/500, Current Streak: ${stats.streak} days.
      Habit List: ${habits.map(h => h.name).join(', ')}.
      Today's Progress: ${completedCount} of ${habits.length} habits completed.
      
      Based on this data, provide a very short (max 2 sentences), highly encouraging, and zen-like piece of advice or a custom motivational quote to help the user stay consistent. 
      Speak directly to the user as a supportive mentor.`;

      // Call Gemini 3 Flash for quick text generation
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      if (response.text) {
        setAdvice(response.text);
      }
    } catch (error) {
      console.error("AI Advice failed:", error);
      setAdvice("Focus on the journey, not just the destination. Every small step counts.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-2xl font-bold">Zen Motivation</h1>
        <p className="text-slate-500 text-sm">Stay inspired and focused</p>
      </header>

      <div className="glass rounded-[2.5rem] overflow-hidden shadow-xl aspect-video relative group">
        <iframe 
          className="w-full h-full"
          src="https://www.youtube.com/embed/fLeJJPxua3E" 
          title="Daily Motivation" 
          frameBorder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen
        ></iframe>
      </div>

      <div className="glass p-6 rounded-[2.5rem]">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-2xl shadow-lg">
            🧠
          </div>
          <div>
            <h3 className="font-bold">AI Habit Coach</h3>
            <p className="text-xs text-slate-500">Powered by Gemini AI</p>
          </div>
        </div>
        <div className={`text-sm text-slate-600 dark:text-slate-400 italic bg-white/50 dark:bg-slate-900/30 p-4 rounded-2xl border border-white/20 min-h-[80px] flex items-center justify-center text-center transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-100" />
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-200" />
            </div>
          ) : advice}
        </div>
        <button 
          onClick={getAIAdvice}
          disabled={loading}
          className="w-full mt-4 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Consulting the Oracle...' : 'Get AI Advice ✨'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass p-5 rounded-3xl flex flex-col items-center gap-2 text-center">
          <span className="text-2xl">🧘</span>
          <span className="text-xs font-bold uppercase tracking-wider">Breathe</span>
        </div>
        <div className="glass p-5 rounded-3xl flex flex-col items-center gap-2 text-center">
          <span className="text-2xl">🌱</span>
          <span className="text-xs font-bold uppercase tracking-wider">Grow</span>
        </div>
      </div>
    </div>
  );
};

export default MotivationView;
