import React from 'react';
import { FaSun, FaMoon } from 'react-icons/fa';
import { useTheme } from '../../context/ThemeContext';
import './DarkModeToggle.css';

const DarkModeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button 
      className="dark-mode-toggle" 
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
    >
      <div className="toggle-icon">
        {theme === 'light' ? <FaMoon /> : <FaSun />}
      </div>
    </button>
  );
};

export default DarkModeToggle;
