import { useTheme } from '../../theme/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const ThemeToggle = ({ className = '', size = 'md' }) => {
  const { isDark, toggleTheme } = useTheme();

  const sizeClasses = {
    sm: 'p-1.5 text-xs rounded-lg',
    md: 'p-2 text-sm rounded-xl',
    lg: 'p-2.5 text-base rounded-xl',
  };

  const iconSizes = {
    sm: 15,
    md: 18,
    lg: 20,
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`relative inline-flex items-center justify-center border transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-primary/30 select-none bg-bg-tertiary hover:bg-bg-hover text-text-primary border-border-primary shadow-xs
        ${sizeClasses[size] || sizeClasses.md}
        ${className}
      `}
    >
      {isDark ? (
        <Sun size={iconSizes[size] || 18} className="transition-transform duration-200 text-amber-400 rotate-0 hover:rotate-45" />
      ) : (
        <Moon size={iconSizes[size] || 18} className="transition-transform duration-200 text-indigo-600 -rotate-12 hover:rotate-0" />
      )}
    </button>
  );
};

export default ThemeToggle;
