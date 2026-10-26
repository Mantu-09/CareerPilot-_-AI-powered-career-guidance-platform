import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Initialize theme to 'light' to match server SSR output on first paint (zero hydration mismatch)
  const [theme, setThemeState] = useState<Theme>('light');

  // Restore saved theme or system preference ONLY after mount via startTransition
  useEffect(() => {
    let initialTheme: Theme = 'light';
    try {
      const savedTheme = localStorage.getItem('carrierpilot-theme') as Theme;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        initialTheme = savedTheme;
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        initialTheme = 'dark';
      }
    } catch {}

    if (initialTheme !== 'light') {
      React.startTransition(() => {
        setThemeState(initialTheme);
      });
    }
  }, []);

  // Apply theme class to document
  useEffect(() => {
    const root = window.document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Save to localStorage
    try {
      localStorage.setItem('carrierpilot-theme', theme);
    } catch {}
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      // Only auto-switch if user hasn't manually set a preference
      try {
        const savedTheme = localStorage.getItem('carrierpilot-theme');
        if (!savedTheme) {
          React.startTransition(() => {
            setThemeState(e.matches ? 'dark' : 'light');
          });
        }
      } catch {}
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = () => {
    React.startTransition(() => {
      setThemeState(prev => prev === 'light' ? 'dark' : 'light');
    });
  };

  const setTheme = (newTheme: Theme) => {
    React.startTransition(() => {
      setThemeState(newTheme);
    });
  };

  const value: ThemeContextType = {
    theme,
    toggleTheme,
    setTheme,
    isDark: theme === 'dark',
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
