import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Input = ({ 
  label, 
  id, 
  type = 'text', 
  error, 
  value, 
  onChange, 
  onBlur,
  placeholder,
  icon: Icon,
  rightElement,
  ...props 
}) => {
  return (
    <div className="mb-4 w-full">
      {label && (
        <label 
          htmlFor={id} 
          className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1"
        >
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors">
            <Icon size={18} />
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={`
            w-full py-2.5 px-4 rounded-xl border-2 transition-all duration-200 outline-none
            ${Icon ? 'pl-11' : ''}
            ${rightElement ? 'pr-11' : ''}
            ${error 
              ? 'border-red-500 bg-red-50 focus-visible:ring-4 focus-visible:ring-red-100' 
              : 'border-slate-200 bg-white/95 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-primary-500 focus:bg-white dark:focus:bg-slate-950 focus-visible:ring-4 focus-visible:ring-primary-100'
            }
            placeholder:text-slate-400 dark:placeholder:text-slate-500 text-slate-900 dark:text-slate-100 font-medium
          `}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-xs font-bold text-red-500 mt-1.5 ml-1"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Input;
