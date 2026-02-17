
import React from 'react';
import { Habit, Badge } from './types';

export const initialHabits: Habit[] = [
  { id: '1', name: 'Morning Meditation', icon: '🧘', category: 'mindset', color: '#8B5CF6' },
  { id: '2', name: 'Workout 30m', icon: '💪', category: 'health', color: '#EF4444' },
  { id: '3', name: 'Read 10 Pages', icon: '📚', category: 'productivity', color: '#10B981' },
  { id: '4', name: 'Drink 2L Water', icon: '💧', category: 'health', color: '#3B82F6' },
  { id: '5', name: 'Write Journal', icon: '✍️', category: 'mindset', color: '#F59E0B' },
];

export const initialBadges: Badge[] = [
  { id: 'starter', name: 'Starter', description: '5 Days Completed', icon: '🌱', unlockedAt: null },
  { id: 'elite', name: 'Elite', description: '15 Days Completed', icon: '🔥', unlockedAt: null },
  { id: 'legend', name: 'Legend', description: '30 Days Streak', icon: '👑', unlockedAt: null },
];
