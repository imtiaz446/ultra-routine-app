
import { Habit, DayProgress, UserStats, DesignDayProgress } from '../types';

const KEYS = {
  HABITS: 'zen_habits',
  HISTORY: 'zen_history',
  DESIGN_HISTORY: 'zen_design_history',
  STATS: 'zen_stats',
  DARK_MODE: 'zen_dark_mode',
  PIN: 'zen_habit_pin'
};

export const saveHabits = (habits: Habit[]) => {
  localStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
};

export const getHabits = (): Habit[] => {
  const data = localStorage.getItem(KEYS.HABITS);
  return data ? JSON.parse(data) : [];
};

export const saveHistory = (history: DayProgress[]) => {
  localStorage.setItem(KEYS.HISTORY, JSON.stringify(history));
};

export const getHistory = (): DayProgress[] => {
  const data = localStorage.getItem(KEYS.HISTORY);
  return data ? JSON.parse(data) : [];
};

export const saveDesignHistory = (history: DesignDayProgress[]) => {
  localStorage.setItem(KEYS.DESIGN_HISTORY, JSON.stringify(history));
};

export const getDesignHistory = (): DesignDayProgress[] => {
  const data = localStorage.getItem(KEYS.DESIGN_HISTORY);
  return data ? JSON.parse(data) : [];
};

export const saveStats = (stats: UserStats) => {
  localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
};

export const getStats = (): UserStats | null => {
  const data = localStorage.getItem(KEYS.STATS);
  return data ? JSON.parse(data) : null;
};

export const saveDarkMode = (isDark: boolean) => {
  localStorage.setItem(KEYS.DARK_MODE, JSON.stringify(isDark));
};

export const getDarkMode = (): boolean => {
  const data = localStorage.getItem(KEYS.DARK_MODE);
  return data ? JSON.parse(data) : false;
};

export const savePin = (pin: string) => {
  localStorage.setItem(KEYS.PIN, pin);
};

export const getPin = (): string => {
  return localStorage.getItem(KEYS.PIN) || '1234';
};

export const clearAll = () => {
  localStorage.removeItem(KEYS.HABITS);
  localStorage.removeItem(KEYS.HISTORY);
  localStorage.removeItem(KEYS.DESIGN_HISTORY);
  localStorage.removeItem(KEYS.STATS);
};
