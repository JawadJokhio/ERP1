import React from 'react';
import { motion } from 'framer-motion';

const PasswordStrengthBar = ({ password }) => {
  const calculateStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = calculateStrength(password);
  
  const config = [
    { label: 'Very Weak', color: 'bg-slate-200', width: '0%' },
    { label: 'Weak', color: 'bg-red-500', width: '25%' },
    { label: 'Medium', color: 'bg-yellow-500', width: '50%' },
    { label: 'Strong', color: 'bg-green-500', width: '75%' },
    { label: 'Excellent', color: 'bg-emerald-600', width: '100%' },
  ];

  const current = config[Math.min(strength, 4)];

  return (
    <div className="mt-2 mb-4">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
          Password Strength
        </span>
        <span className={`text-[10px] font-black uppercase tracking-widest ${strength === 0 ? 'text-slate-400' : 'text-current'}`} style={{ color: strength > 0 ? undefined : undefined }}>
          {current.label}
        </span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: current.width }}
          className={`h-full ${current.color} transition-all duration-500 ease-out`}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3">
        <CheckItem label="Min 8 characters" met={password.length >= 8} />
        <CheckItem label="Uppercase letter" met={/[A-Z]/.test(password)} />
        <CheckItem label="Lowercase letter" met={/[a-z]/.test(password)} />
        <CheckItem label="One number" met={/[0-9]/.test(password)} />
        <CheckItem label="Special character" met={/[^A-Za-z0-9]/.test(password)} />
      </div>
    </div>
  );
};

const CheckItem = ({ label, met }) => (
  <div className="flex items-center gap-2">
    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border transition-colors duration-300 ${met ? 'bg-green-500 border-green-500' : 'bg-transparent border-slate-300'}`}>
      {met && (
        <svg size={10} className="text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
        </svg>
      )}
    </div>
    <span className={`text-[11px] font-semibold transition-colors duration-300 ${met ? 'text-slate-700' : 'text-slate-400'}`}>
      {label}
    </span>
  </div>
);

export default PasswordStrengthBar;
