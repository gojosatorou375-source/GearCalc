import React from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  containerClassName?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  error,
  containerClassName = '',
  id,
  className = '',
  ...props
}) => {
  return (
    <div className={`input-field-container ${containerClassName}`} style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column' }}>
      <label
        htmlFor={id}
        style={{
          fontSize: '12px',
          fontWeight: '600',
          textTransform: 'uppercase',
          color: error ? 'var(--error-color)' : 'var(--text-secondary)',
          marginBottom: '6px',
          letterSpacing: '0.5px'
        }}
      >
        {label}
      </label>
      <input
        id={id}
        className={`input-control ${className}`}
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          border: `1px solid ${error ? 'var(--error-color)' : 'var(--border-color)'}`,
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '15px',
          color: 'var(--text-primary)',
          outline: 'none',
          transition: 'all 0.2s ease',
        }}
        onFocus={(e) => {
          if (!error) e.target.style.borderColor = 'var(--accent-color)';
          e.target.style.backgroundColor = 'rgba(0, 240, 255, 0.01)';
        }}
        onBlur={(e) => {
          if (!error) e.target.style.borderColor = 'var(--border-color)';
          e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
        }}
        {...props}
      />
      {error ? (
        <span
          style={{
            fontSize: '12px',
            color: 'var(--error-color)',
            marginTop: '4px',
            fontStyle: 'italic'
          }}
        >
          {error}
        </span>
      ) : null}
    </div>
  );
};
