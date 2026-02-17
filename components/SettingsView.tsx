
import React, { useState } from 'react';
import { savePin, getPin, getHabits, getHistory, getStats } from '../utils/storage';
import { format } from 'date-fns';

interface SettingsProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onReset: () => void;
}

const SettingsView: React.FC<SettingsProps> = ({ darkMode, onToggleDarkMode, onReset }) => {
  const [isChangingPin, setIsChangingPin] = useState(false);
  const [pinStep, setPinStep] = useState<'old' | 'new'>('old');
  const [tempPin, setTempPin] = useState('');
  const [pinError, setPinError] = useState('');

  const handlePinChangeClick = () => {
    setIsChangingPin(true);
    setPinStep('old');
    setTempPin('');
    setPinError('');
  };

  const handlePinInput = (val: string) => {
    if (val.length <= 4) {
      setTempPin(val);
      if (val.length === 4) {
        if (pinStep === 'old') {
          if (val === getPin()) {
            setPinStep('new');
            setTempPin('');
          } else {
            setPinError('Incorrect current PIN');
            setTimeout(() => setTempPin(''), 500);
          }
        } else {
          savePin(val);
          setIsChangingPin(false);
          alert('Passcode updated successfully!');
        }
      }
    }
  };

  const handleExportData = () => {
    const exportData = {
      habits: getHabits(),
      history: getHistory(),
      stats: getStats(),
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zen_habit_backup_${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-2xl font-bold">Account & System</h1>
        <p className="text-slate-500 text-sm">Personalize your experience</p>
      </header>

      {isChangingPin ? (
        <div className="glass p-8 rounded-[2.5rem] text-center animate-in fade-in zoom-in-95 duration-200">
          <h3 className="font-bold text-lg mb-2">
            {pinStep === 'old' ? 'Verify Current PIN' : 'Enter New PIN'}
          </h3>
          <p className="text-sm text-slate-500 mb-6">
            {pinStep === 'old' ? 'Enter your existing 4-digit passcode.' : 'Set a new 4-digit passcode.'}
          </p>
          
          <div className="flex justify-center gap-3 mb-6">
            {[0, 1, 2, 3].map(i => (
              <div 
                key={i} 
                className={`w-10 h-12 rounded-xl border-2 flex items-center justify-center font-bold text-xl transition-all ${
                  tempPin.length > i ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {tempPin.length > i ? '•' : ''}
              </div>
            ))}
          </div>

          {pinError && <p className="text-red-500 text-xs mb-4 font-bold">{pinError}</p>}

          <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(k => (
              <button
                key={k}
                onClick={() => {
                  if (k === 'C') setIsChangingPin(false);
                  else if (k === '⌫') setTempPin(prev => prev.slice(0, -1));
                  else handlePinInput(k);
                }}
                className={`h-12 rounded-xl flex items-center justify-center font-bold active:scale-90 transition-all ${
                  k === 'C' ? 'bg-slate-100 text-slate-500' : 'bg-white shadow-sm dark:bg-slate-800'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass p-2 rounded-[2.5rem] space-y-1">
          <button className="w-full flex items-center justify-between p-4 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-3xl transition-colors">
            <div className="flex items-center gap-4">
              <span className="text-xl">👤</span>
              <div className="text-left">
                <h4 className="font-bold">Profile Settings</h4>
                <p className="text-[10px] uppercase text-slate-400 font-bold">Premium Subscriber</p>
              </div>
            </div>
            <span>›</span>
          </button>
          
          <div className="h-px bg-slate-200 dark:bg-slate-800 mx-4" />
          
          <button 
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-between p-4 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-3xl transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="text-xl">{darkMode ? '🌙' : '☀️'}</span>
              <div className="text-left">
                <h4 className="font-bold">Dark Appearance</h4>
                <p className="text-[10px] uppercase text-slate-400 font-bold">{darkMode ? 'On' : 'Off'}</p>
              </div>
            </div>
            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${darkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}>
              <div className={`w-4 h-4 bg-white rounded-full transition-transform ${darkMode ? 'translate-x-4' : ''}`} />
            </div>
          </button>

          <div className="h-px bg-slate-200 dark:bg-slate-800 mx-4" />

          <button 
            onClick={handlePinChangeClick}
            className="w-full flex items-center justify-between p-4 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-3xl transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="text-xl">🔒</span>
              <div className="text-left">
                <h4 className="font-bold">Security Lock</h4>
                <p className="text-[10px] uppercase text-slate-400 font-bold">Change Passcode</p>
              </div>
            </div>
            <span>›</span>
          </button>
        </div>
      )}

      {!isChangingPin && (
        <>
          <div className="glass p-2 rounded-[2.5rem] space-y-1">
            <button className="w-full flex items-center justify-between p-4 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-3xl transition-colors">
              <div className="flex items-center gap-4 text-indigo-600">
                <span className="text-xl">☁️</span>
                <div className="text-left">
                  <h4 className="font-bold">Cloud Sync</h4>
                  <p className="text-[10px] uppercase text-slate-400 font-bold">Firebase Connected</p>
                </div>
              </div>
              <span className="text-[10px] font-black bg-green-100 text-green-600 px-2 py-1 rounded-md uppercase">Online</span>
            </button>
          </div>

          <div className="glass p-2 rounded-[2.5rem] space-y-1">
            <button 
              onClick={onReset}
              className="w-full flex items-center justify-between p-4 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-3xl transition-colors"
            >
              <div className="flex items-center gap-4 text-red-500">
                <span className="text-xl">🗑️</span>
                <div className="text-left">
                  <h4 className="font-bold">Reset All Data</h4>
                  <p className="text-[10px] uppercase text-slate-400 font-bold">Danger Zone</p>
                </div>
              </div>
            </button>
            
            <div className="h-px bg-slate-200 dark:bg-slate-800 mx-4" />

            <button 
              onClick={handleExportData}
              className="w-full flex items-center justify-between p-4 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 rounded-3xl transition-colors"
            >
              <div className="flex items-center gap-4 text-indigo-500">
                <span className="text-xl">📥</span>
                <div className="text-left">
                  <h4 className="font-bold">Export Backup</h4>
                  <p className="text-[10px] uppercase text-slate-400 font-bold">Save Data Locally</p>
                </div>
              </div>
            </button>
          </div>
        </>
      )}

      <div className="text-center py-6">
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">ZenHabit Ultra Pro v3.1.0</p>
        <p className="text-[10px] text-slate-400 mt-1">© 2024 Zen Productivity Systems</p>
      </div>
    </div>
  );
};

export default SettingsView;
