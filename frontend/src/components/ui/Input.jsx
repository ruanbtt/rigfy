import React from 'react';

export const Input = React.forwardRef(({ 
  className = '', 
  label, 
  error, 
  helperText, 
  id,
  ...props 
}, ref) => {
  const inputId = id || React.useId();

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <input
        id={inputId}
        ref={ref}
        className={`w-full border rounded-lg px-4 py-2.5 outline-none transition-all text-slate-900 focus:ring-2 focus:ring-accent/30 ${
          error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-accent'
        } ${className}`}
        {...props}
      />
      {(error || helperText) && (
        <p className={`text-sm ${error ? 'text-red-500' : 'text-slate-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
