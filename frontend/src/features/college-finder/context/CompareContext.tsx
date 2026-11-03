import React, { createContext, useContext, useState, useEffect } from 'react';
import { CollegeSummaryItem } from '../types/collegeFinder.types';
import toast from 'react-hot-toast';

interface CompareContextType {
  compareList: CollegeSummaryItem[];
  addToCompare: (college: CollegeSummaryItem) => boolean;
  removeFromCompare: (collegeId: string) => void;
  clearCompare: () => void;
  isInCompare: (collegeId: string) => boolean;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

const STORAGE_KEY = 'carrierpilot_compare_colleges';

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [compareList, setCompareList] = useState<CollegeSummaryItem[]>(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed.slice(0, 4);
      }
    } catch {
      // Ignore sessionStorage parsing errors
    }
    return [];
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(compareList));
    } catch {
      // Non-fatal
    }
  }, [compareList]);

  const addToCompare = (college: CollegeSummaryItem): boolean => {
    if (compareList.some((c) => c.id === college.id || c.slug === college.slug)) {
      toast.error(`${college.name} is already in the comparison tray`);
      return false;
    }

    if (compareList.length >= 4) {
      toast.error('You can compare a maximum of 4 colleges at a time.');
      return false;
    }

    setCompareList((prev) => [...prev, college]);
    toast.success(`Added ${college.name} to compare tray (${compareList.length + 1}/4)`);
    return true;
  };

  const removeFromCompare = (collegeId: string) => {
    setCompareList((prev) => prev.filter((c) => c.id !== collegeId && c.slug !== collegeId));
  };

  const clearCompare = () => {
    setCompareList([]);
  };

  const isInCompare = (collegeId: string): boolean => {
    return compareList.some((c) => c.id === collegeId || c.slug === collegeId);
  };

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

const defaultCompareContext: CompareContextType = {
  compareList: [],
  addToCompare: () => false,
  removeFromCompare: () => {},
  clearCompare: () => {},
  isInCompare: () => false,
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  return context || defaultCompareContext;
};
