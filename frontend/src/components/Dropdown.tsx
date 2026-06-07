import React, { useState, useRef, useEffect } from 'react';

interface Option {
  label: string;
  value: string;
}

interface DropdownProps {
  label: string;
  options: Option[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  containerStyle?: React.CSSProperties;
}

export const Dropdown: React.FC<DropdownProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  containerStyle,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === selectedValue);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (value: string) => {
    onValueChange(value);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', position: 'relative', ...containerStyle }}>
      <span
        style={{
          fontSize: '12px',
          fontWeight: '600',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: '6px',
          letterSpacing: '0.5px'
        }}
      >
        {label}
      </span>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          flexDirection: 'row',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          border: `1px solid ${isOpen ? 'var(--accent-color)' : 'var(--border-color)'}`,
          borderRadius: isOpen ? '8px 8px 0 0' : '8px',
          padding: '12px 16px',
          fontSize: '15px',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          outline: 'none',
          textAlign: 'left',
          width: '100%',
          transition: 'all 0.2s ease',
        }}
      >
        <span>{selectedOption ? selectedOption.label : 'Select option...'}</span>
        <span style={{ fontSize: '10px', transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>▼</span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: 'var(--surface-color)',
            borderLeft: '1px solid var(--accent-color)',
            borderRight: '1px solid var(--accent-color)',
            borderBottom: '1px solid var(--accent-color)',
            borderRadius: '0 0 8px 8px',
            zIndex: 100,
            overflow: 'hidden',
            boxShadow: '0 8px 16px rgba(0,0,0,0.4)'
          }}
        >
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              style={{
                padding: '12px 16px',
                fontSize: '15px',
                color: selectedValue === opt.value ? 'var(--accent-color)' : 'var(--text-secondary)',
                backgroundColor: selectedValue === opt.value ? 'rgba(0, 240, 255, 0.04)' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'background-color 0.1s ease',
              }}
              onMouseEnter={(e) => {
                if (selectedValue !== opt.value) e.currentTarget.style.backgroundColor = 'var(--surface-hover)';
              }}
              onMouseLeave={(e) => {
                if (selectedValue !== opt.value) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <span>{opt.label}</span>
              {selectedValue === opt.value && <span style={{ fontSize: '12px', fontWeight: 'bold' }}>✓</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
