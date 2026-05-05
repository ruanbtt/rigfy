import React from 'react';

export const Select = React.forwardRef(({ 
  className = '', 
  label, 
  error, 
  helperText, 
  options = [],
  id,
  ...props 
}, ref) => {
  const selectId = id || React.useId();

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <select
        id={selectId}
        ref={ref}
        className={`w-full border bg-white rounded-lg px-4 py-2.5 outline-none transition-all text-slate-900 focus:ring-2 focus:ring-accent/30 appearance-none ${
          error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-accent'
        } ${className}`}
        {...props}
      >
        <option value="" disabled>Selecione...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {(error || helperText) && (
        <p className={`text-sm ${error ? 'text-red-500' : 'text-slate-500'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';
