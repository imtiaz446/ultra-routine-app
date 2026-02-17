
import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns';
import { DayProgress, Habit } from '../types';

interface CalendarProps {
  history: DayProgress[];
  habits: Habit[];
}

const CalendarView: React.FC<CalendarProps> = ({ history, habits }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  return (
    <div className="space-y-6 pb-20">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{format(currentMonth, 'MMMM yyyy')}</h1>
          <p className="text-slate-500 text-sm">View your monthly journey</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 glass rounded-xl hover:bg-white active:scale-90"
          >
            ←
          </button>
          <button 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 glass rounded-xl hover:bg-white active:scale-90"
          >
            →
          </button>
        </div>
      </header>

      <div className="glass p-4 rounded-[2.5rem] shadow-lg">
        <div className="grid grid-cols-7 mb-4">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
            <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {/* Padding for start of month - Simplified for Demo */}
          {days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const entry = history.find(h => h.date === dateStr);
            const completionRatio = entry ? entry.completedHabitIds.length / habits.length : 0;
            
            return (
              <div 
                key={day.toString()} 
                className={`aspect-square flex flex-col items-center justify-center rounded-2xl text-xs relative transition-all ${
                  isToday(day) ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                } ${entry ? 'bg-indigo-50 dark:bg-indigo-900/20' : 'bg-slate-50 dark:bg-slate-800/30'}`}
              >
                <span className={entry ? 'font-bold' : ''}>{format(day, 'd')}</span>
                {completionRatio > 0 && (
                  <div className="flex gap-0.5 mt-1">
                    <div 
                      className="w-1.5 h-1.5 rounded-full bg-indigo-500"
                      style={{ opacity: completionRatio }}
                    />
                  </div>
                )}
                {completionRatio === 1 && (
                  <div className="absolute -top-1 -right-1 text-[8px]">⭐</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass p-6 rounded-[2.5rem]">
        <h3 className="font-bold mb-2">Month Legend</h3>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-indigo-500 rounded-full" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-indigo-500 rounded-full opacity-20" />
            <span>Partial</span>
          </div>
          <div className="flex items-center gap-2">
            <span>⭐</span>
            <span>Perfect Day</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
