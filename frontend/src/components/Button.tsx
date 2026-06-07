import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  variant?: 'primary' | 'outline' | 'danger';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  loading = false,
  className = '',
  disabled,
  ...props
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'primary': return 'btn-primary';
      case 'outline': return 'btn-outline';
      case 'danger': return 'btn-danger';
      default: return 'btn-primary';
    }
  };

  return (
    <button
      disabled={disabled || loading}
      className={`btn ${getVariantClass()} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="spinner">Processing...</span>
      ) : (
        title
      )}
    </button>
  );
};
