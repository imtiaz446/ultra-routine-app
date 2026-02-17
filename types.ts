
export interface Habit {
  id: string;
  name: string;
  icon: string;
  category: 'health' | 'productivity' | 'mindset' | 'design' | 'other';
  color: string;
}

export interface DayProgress {
  date: string; // YYYY-MM-DD
  completedHabitIds: string[];
}

export interface SoftwareUsage {
  photoshop: number;
  illustrator: number;
  canva: number;
  figma: number;
}

export interface SoftwareTasks {
  photoshop: string[];
  illustrator: string[];
  canva: string[];
  figma: string[];
}

export interface DesignDayProgress {
  date: string;
  tasks: SoftwareTasks;
  hours: SoftwareUsage;
  previewImage?: string; // base64
  reflection: string;
}

export interface DesignStats {
  xp: number;
  level: string; // Beginner, Intermediate, Advanced, Pro
  totalHours: SoftwareUsage;
  streak: number;
  perfectDays: number;
}

export interface UserStats {
  xp: number;
  level: number;
  completedDays: number;
  streak: number;
  badges: Badge[];
  designStats: DesignStats;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: number | null;
}

export type ViewState = 'dashboard' | 'analytics' | 'calendar' | 'settings' | 'motivation' | 'design';
