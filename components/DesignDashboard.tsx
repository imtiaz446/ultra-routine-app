
import React, { useState, useMemo } from 'react';
import { DesignStats, DesignDayProgress, SoftwareUsage, SoftwareTasks } from '../types';
import { format } from 'date-fns';
import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

interface DesignDashboardProps {
  history: DesignDayProgress[];
  stats: DesignStats;
  onUpdate: (data: Partial<DesignDayProgress>, xpGained: number, hoursMap: Partial<SoftwareUsage>) => void;
}

type SoftwareKey = keyof SoftwareUsage;

const SOFTWARE_CONFIG: Record<SoftwareKey, { name: string; color: string; icon: string; tasks: { id: string; label: string; xp: number; hours: number }[] }> = {
  photoshop: {
    name: 'Photoshop',
    color: '#31A8FF',
    icon: 'Ps',
    tasks: [
      { id: 'ps-practice', label: '30 mins Photoshop practice', xp: 100, hours: 0.5 },
      { id: 'ps-manip', label: 'Advanced Photo manipulation', xp: 80, hours: 0.5 },
      { id: 'ps-poster', label: 'Social Media Poster', xp: 60, hours: 0.5 },
      { id: 'ps-mask', label: 'Complex Layer Masking', xp: 40, hours: 0.2 },
    ]
  },
  illustrator: {
    name: 'Illustrator',
    color: '#FF9A00',
    icon: 'Ai',
    tasks: [
      { id: 'ai-pen', label: 'Pen Tool precision practice', xp: 100, hours: 0.3 },
      { id: 'ai-logo', label: 'Vector Logo recreation', xp: 120, hours: 0.7 },
      { id: 'ai-icon', label: 'Minimalist Icon set', xp: 50, hours: 0.3 },
      { id: 'ai-shape', label: 'Pathfinder operations', xp: 40, hours: 0.2 },
    ]
  },
  canva: {
    name: 'Canva',
    color: '#00C4CC',
    icon: 'Cv',
    tasks: [
      { id: 'cv-social', label: 'Daily Social Post design', xp: 60, hours: 0.2 },
      { id: 'cv-poster', label: 'Event Poster creation', xp: 40, hours: 0.3 },
      { id: 'cv-temp', label: 'Custom Template building', xp: 20, hours: 0.1 },
      { id: 'cv-brand', label: 'Brand Kit alignment', xp: 60, hours: 0.4 },
    ]
  },
  figma: {
    name: 'Figma',
    color: '#A259FF',
    icon: 'Fg',
    tasks: [
      { id: 'fg-screen', label: 'Mobile UI Screen design', xp: 150, hours: 0.8 },
      { id: 'fg-wire', label: 'Low-fi Wireframing', xp: 50, hours: 0.4 },
      { id: 'fg-comp', label: 'Interactive Component', xp: 40, hours: 0.2 },
      { id: 'fg-auto', label: 'Auto-layout optimization', xp: 100, hours: 0.5 },
    ]
  }
};

const DesignDashboard: React.FC<DesignDashboardProps> = ({ history, stats, onUpdate }) => {
  const [activeTab, setActiveTab] = useState<SoftwareKey>('photoshop');
  const todayDate = format(new Date(), 'yyyy-MM-dd');
  const todayEntry = history.find(h => h.date === todayDate) || {
    date: todayDate,
    tasks: { photoshop: [], illustrator: [], canva: [], figma: [] },
    hours: { photoshop: 0, illustrator: 0, canva: 0, figma: 0 },
    reflection: '',
  };

  const [reflectionInput, setReflectionInput] = useState(todayEntry.reflection);

  // Core Graphic Design Checklist
  const coreQuests = useMemo(() => [
    { id: 'ps-practice', label: '30m PS Practice', sw: 'photoshop' as SoftwareKey, icon: '🖌️' },
    { id: 'ai-pen', label: 'Ai Pen Tool', sw: 'illustrator' as SoftwareKey, icon: '🖋️' },
    { id: 'cv-social', label: 'Cv Social Post', sw: 'canva' as SoftwareKey, icon: '📢' },
    { id: 'fg-screen', label: 'Fg UI Screen', sw: 'figma' as SoftwareKey, icon: '📱' },
    { id: 'upload-work', label: 'Post Artwork', sw: 'custom' as any, icon: '⭐' },
  ], []);

  const coreCompletion = useMemo(() => {
      const psDone = todayEntry.tasks.photoshop.includes('ps-practice');
      const aiDone = todayEntry.tasks.illustrator.includes('ai-pen');
      const cvDone = todayEntry.tasks.canva.includes('cv-social');
      const fgDone = todayEntry.tasks.figma.includes('fg-screen');
      const uploadDone = !!todayEntry.previewImage;

      const items = [psDone, aiDone, cvDone, fgDone, uploadDone];
      const doneCount = items.filter(Boolean).length;
      return {
          doneCount,
          percent: Math.round((doneCount / items.length) * 100),
          isPerfect: doneCount === items.length
      };
  }, [todayEntry]);

  const toggleTask = (software: SoftwareKey, taskId: string) => {
    const isNowCompleted = !todayEntry.tasks[software].includes(taskId);
    const newTasks = { ...todayEntry.tasks };
    
    if (isNowCompleted) {
      newTasks[software] = [...newTasks[software], taskId];
    } else {
      newTasks[software] = newTasks[software].filter(id => id !== taskId);
    }
    
    const taskDef = SOFTWARE_CONFIG[software].tasks.find(t => t.id === taskId);
    const xpGained = isNowCompleted ? (taskDef?.xp || 0) : -(taskDef?.xp || 0);
    const hoursGained = isNowCompleted ? (taskDef?.hours || 0) : -(taskDef?.hours || 0);

    const newHours = { ...todayEntry.hours };
    newHours[software] = Math.max(0, newHours[software] + hoursGained);

    onUpdate({ tasks: newTasks, hours: newHours }, xpGained, { [software]: hoursGained });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate({ previewImage: reader.result as string }, 50, {});
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReflectionBlur = () => {
    onUpdate({ reflection: reflectionInput }, 0, {});
  };

  const radarData = Object.entries(SOFTWARE_CONFIG).map(([key, config]) => ({
    subject: config.name,
    A: stats.totalHours[key as SoftwareKey],
    fullMark: Math.max(...Object.values(stats.totalHours), 5),
  }));

  const levelColor = useMemo(() => {
    if (stats.level.includes('Pro')) return '#ff007f';
    if (stats.level.includes('Advanced')) return '#a020f0';
    if (stats.level.includes('Intermediate')) return '#00d2ff';
    return '#6366f1';
  }, [stats.level]);

  return (
    <div className="space-y-8 pb-20 no-scrollbar">
      <header className="px-2">
        <h2 className="text-[10px] font-extrabold text-indigo-500 uppercase tracking-[0.3em] mb-1">Creative Mastery</h2>
        <h1 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white">Studio <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-600">Pro</span></h1>
      </header>

      {/* Graphic Design Practice Checklist & Progress */}
      <section className="px-1">
        <div className="glass-premium p-8 rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white shadow-2xl relative overflow-hidden border border-white/5">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl" />
            
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h3 className="text-xl font-black tracking-tight">Graphic Design Practice</h3>
                    <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest mt-1">
                        {coreCompletion.isPerfect ? 'Mastery Achieved! 🏆' : 'Complete 5 Daily Quests'}
                    </p>
                </div>
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">{coreCompletion.percent}%</div>
            </div>

            {/* Specialized Graphic Design Progress Bar */}
            <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden mb-8 border border-white/10 p-0.5">
                <div 
                    className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                    style={{ width: `${coreCompletion.percent}%` }}
                />
            </div>

            <div className="grid grid-cols-5 gap-3">
                {coreQuests.map((quest, idx) => {
                    const isDone = quest.id === 'upload-work' ? !!todayEntry.previewImage : todayEntry.tasks[quest.sw].includes(quest.id);
                    return (
                        <div key={idx} className="flex flex-col items-center gap-2 group">
                            <button 
                                onClick={() => quest.sw !== 'custom' && toggleTask(quest.sw, quest.id)}
                                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all duration-500 ${
                                    isDone 
                                    ? 'bg-cyan-400 text-slate-900 scale-110 shadow-[0_0_20px_rgba(34,211,238,0.5)] rotate-[360deg]' 
                                    : 'bg-white/5 text-white/20 border border-white/10 hover:bg-white/10'
                                }`}
                            >
                                {isDone ? '✓' : quest.icon}
                            </button>
                            <span className={`text-[8px] font-black uppercase text-center leading-tight transition-opacity ${isDone ? 'text-cyan-400' : 'opacity-40'}`}>
                                {quest.label.split(' ')[0]}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
      </section>

      {/* Analytics Card */}
      <section className="glass-premium p-6 rounded-[2.5rem] relative overflow-hidden border border-white/20">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Lifetime Studio Status</h4>
            <div className="text-3xl font-black mt-1" style={{ color: levelColor }}>{stats.level}</div>
          </div>
          <div className="text-right">
             <div className="text-2xl font-black flex items-center gap-1 justify-end">{stats.streak} <span className="text-sm">🔥</span></div>
             <p className="text-[10px] font-bold text-slate-400 uppercase">Streak</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-3xl border border-white/10 text-center transition-transform hover:scale-105">
                <div className="text-2xl font-black text-indigo-500">{stats.perfectDays}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Perfect Mastery</div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-3xl border border-white/10 text-center transition-transform hover:scale-105">
                <div className="text-2xl font-black text-pink-500">{stats.xp}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Practice XP</div>
            </div>
        </div>
        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
           <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" style={{ width: `${(stats.xp % 1500) / 15}%` }} />
        </div>
        <div className="flex justify-between mt-2 text-[9px] font-bold text-slate-400 uppercase">
            <span>Level Progress</span>
            <span>{Math.round((stats.xp % 1500) / 15)}%</span>
        </div>
      </section>

      {/* Software Tabs */}
      <section className="px-1">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
           {(Object.keys(SOFTWARE_CONFIG) as SoftwareKey[]).map(key => (
             <button
               key={key}
               onClick={() => setActiveTab(key)}
               className={`px-6 py-4 rounded-3xl flex items-center gap-3 transition-all whitespace-nowrap ${
                 activeTab === key 
                 ? 'bg-slate-900 dark:bg-white dark:text-slate-900 text-white shadow-2xl scale-105' 
                 : 'glass-premium text-slate-500 opacity-60'
               }`}
             >
               <div 
                 className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shadow-lg"
                 style={{ backgroundColor: SOFTWARE_CONFIG[key].color, color: 'white' }}
               >
                 {SOFTWARE_CONFIG[key].icon}
               </div>
               <span className="text-sm font-black tracking-tight">{SOFTWARE_CONFIG[key].name}</span>
             </button>
           ))}
        </div>

        <div className="mt-4 glass-premium p-6 rounded-[2.5rem] border-t-8 shadow-xl" style={{ borderTopColor: SOFTWARE_CONFIG[activeTab].color }}>
           <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black tracking-tight">Today's {SOFTWARE_CONFIG[activeTab].name} Tasks</h3>
              <div className="px-3 py-1 bg-slate-100 dark:bg-slate-800/50 rounded-full text-[10px] font-black uppercase text-slate-500">
                {todayEntry.hours[activeTab].toFixed(1)}h Logged
              </div>
           </div>

           <div className="space-y-4">
              {SOFTWARE_CONFIG[activeTab].tasks.map(task => {
                const isCompleted = todayEntry.tasks[activeTab].includes(task.id);
                return (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(activeTab, task.id)}
                    className={`w-full p-5 rounded-[2rem] flex items-center justify-between transition-all active:scale-95 group ${
                      isCompleted ? 'bg-slate-100 dark:bg-slate-800/40 opacity-40' : 'bg-white/70 dark:bg-slate-900/40 shadow-sm border border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all ${
                        isCompleted ? 'bg-indigo-600 border-indigo-600' : 'border-slate-200 dark:border-slate-800'
                      }`}>
                        {isCompleted && <span className="text-white text-xs">✓</span>}
                      </div>
                      <span className={`text-sm font-bold text-left tracking-tight ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-200'}`}>
                        {task.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-black text-indigo-400 shrink-0">+{task.xp} XP</span>
                  </button>
                );
              })}
           </div>
        </div>
      </section>

      {/* Studio Output Section */}
      <section className="space-y-4 px-1">
         <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                <span>Production Lab</span>
            </h3>
            {todayEntry.previewImage && (
                <span className="text-[9px] font-black bg-emerald-500 text-white px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-emerald-500/20">Saved to Cloud</span>
            )}
         </div>
         <div className="glass-premium p-3 rounded-[3rem] border border-white/10 shadow-2xl">
            {todayEntry.previewImage ? (
              <div className="relative group w-full aspect-[4/3] overflow-hidden rounded-[2.5rem]">
                <img src={todayEntry.previewImage} alt="Design Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <label className="absolute inset-0 bg-slate-900/80 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white cursor-pointer transition-all">
                  <span className="text-2xl mb-2">🔄</span>
                  <span className="font-black text-sm uppercase tracking-widest">Update Artwork</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
              </div>
            ) : (
              <label className="w-full aspect-[4/3] flex flex-col items-center justify-center cursor-pointer group p-10 bg-slate-50 dark:bg-slate-900/30 rounded-[2.5rem] border-4 border-dashed border-slate-200 dark:border-slate-800/50 transition-all hover:bg-slate-100 dark:hover:bg-slate-900/50">
                <div className="w-20 h-20 rounded-[2rem] bg-white dark:bg-slate-800 shadow-2xl flex items-center justify-center text-4xl group-hover:scale-110 group-hover:rotate-12 transition-all mb-6">📸</div>
                <span className="text-base font-black text-slate-800 dark:text-white tracking-tight">Post Today's Design</span>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-2">Core mastery requirement</p>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            )}
         </div>

         <div className="glass-premium p-8 rounded-[3rem] shadow-xl border border-white/10">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Designer's Reflection</h4>
            <textarea 
              placeholder="Captured any new visual trends today? Notes on composition or shortcuts..."
              className="w-full bg-slate-50 dark:bg-slate-800/30 rounded-[2rem] p-6 text-sm font-semibold focus:ring-4 ring-indigo-500/20 outline-none min-h-[140px] border border-transparent dark:border-slate-700/50 transition-all text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
              value={reflectionInput}
              onChange={(e) => setReflectionInput(e.target.value)}
              onBlur={handleReflectionBlur}
            />
         </div>
      </section>

      {/* Proficiency Radar */}
      <section className="glass-premium p-8 rounded-[3rem] shadow-2xl">
         <h3 className="text-sm font-black uppercase tracking-[0.25em] text-slate-400 mb-8 text-center">Skill Proficiency Radar</h3>
         <div className="h-72 w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
               <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#e2e8f0" strokeOpacity={0.5} />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontWeight: 900, fill: '#64748b', letterSpacing: '0.05em' }} />
                  <PolarRadiusAxis hide />
                  <Radar
                    name="Skills"
                    dataKey="A"
                    stroke="#6366f1"
                    strokeWidth={4}
                    fill="#6366f1"
                    fillOpacity={0.4}
                    animationDuration={2000}
                    animationBegin={300}
                  />
               </RadarChart>
            </ResponsiveContainer>
         </div>
         <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mt-6 bg-slate-50 dark:bg-slate-800/30 py-2 rounded-full">Pro Metrics • Real-time Sync</p>
      </section>

      <div className="text-center pb-12">
          <p className="text-[10px] font-black uppercase text-slate-300 dark:text-slate-700 tracking-[0.5em]">Studio Pro Engine v4.2</p>
      </div>
    </div>
  );
};

export default DesignDashboard;
