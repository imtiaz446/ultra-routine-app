
import React, { useState, useEffect } from 'react';
import { getPin } from '../utils/storage';

interface LockScreenProps {
  onAuthenticated: () => void;
}

const LockScreen: React.FC<LockScreenProps> = ({ onAuthenticated }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const correctPin = getPin();

  const handleKeyClick = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === correctPin) {
        onAuthenticated();
      } else {
        setError(true);
        setTimeout(() => {
          setPin('');
          setError(false);
        }, 600);
      }
    }
  }, [pin, correctPin, onAuthenticated]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-50 dark:bg-[#020617] flex flex-col items-center justify-between py-20 px-10 transition-colors duration-500">
      <div className="text-center">
        <div className="w-24 h-24 bg-gradient-to-tr from-indigo-600 to-pink-500 rounded-[2.5rem] flex items-center justify-center mb-6 mx-auto shadow-2xl shadow-indigo-500/40 relative group">
          <div className="absolute inset-0 bg-white/20 rounded-[2.5rem] animate-ping opacity-20" />
          <span className="text-4xl">🧘</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">ZenHabit <span className="text-indigo-600 dark:text-cyan-400">Pro</span></h1>
        <p className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase tracking-widest mt-2">Security Encrypted</p>
      </div>

      <div className="w-full max-w-xs space-y-12">
        <div className="flex justify-center gap-6">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                pin.length > i 
                  ? 'bg-indigo-600 dark:bg-cyan-400 border-indigo-600 dark:border-cyan-400 scale-125 shadow-[0_0_15px_rgba(99,102,241,0.6)]' 
                  : 'border-slate-300 dark:border-slate-800'
              } ${error ? 'bg-red-500 border-red-500 animate-bounce' : ''}`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-y-8 gap-x-12 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              onClick={() => handleKeyClick(num)}
              className="w-16 h-16 rounded-[1.5rem] glass-premium flex items-center justify-center text-2xl font-black text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-all active:scale-75 active:bg-indigo-600 active:text-white"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleKeyClick('0')}
            className="w-16 h-16 rounded-[1.5rem] glass-premium flex items-center justify-center text-2xl font-black text-slate-800 dark:text-white transition-all active:scale-75 active:bg-indigo-600 active:text-white"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="w-16 h-16 flex items-center justify-center text-2xl text-slate-400 active:scale-90"
          >
            ⌫
          </button>
        </div>
      </div>

      <button className="text-indigo-600 dark:text-cyan-400 font-extrabold text-[10px] uppercase tracking-widest hover:underline">
        Emergency Reset
      </button>
    </div>
  );
};

export default LockScreen;
