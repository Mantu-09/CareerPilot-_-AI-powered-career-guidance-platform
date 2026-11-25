import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

/**
 * OfflineIndicator — Task 8A
 *
 * Shows a subtle top banner whenever the browser loses connectivity.
 * Automatically dismisses 3 seconds after coming back online, giving
 * users a brief "✓ Back online" confirmation before disappearing.
 *
 * Place once in App.tsx — renders for the entire app.
 */
const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline]       = useState(() => navigator.onLine);
  const [showRestore, setShowRestore] = useState(false);

  useEffect(() => {
    const handleOffline = () => {
      setIsOnline(false);
      setShowRestore(false);
    };

    const handleOnline = () => {
      setIsOnline(true);
      setShowRestore(true);
      // Auto-dismiss the "back online" message after 3 s
      const t = setTimeout(() => setShowRestore(false), 3000);
      return () => clearTimeout(t);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online',  handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online',  handleOnline);
    };
  }, []);

  const isVisible = !isOnline || showRestore;
  if (!isVisible) return null;

  return (
    <div
      key={isOnline ? 'online' : 'offline'}
      role="status"
      aria-live="polite"
      className={`fixed top-0 left-0 right-0 z-[10000] flex items-center justify-center gap-2 py-2 px-4 text-sm font-medium shadow-md transition-all ${
        isOnline
          ? 'bg-emerald-500 text-white'
          : 'bg-amber-400 text-amber-950'
      }`}
    >
      {isOnline ? (
        <>
          <Wifi className="w-4 h-4 flex-shrink-0" />
          <span>You're back online</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 flex-shrink-0 animate-pulse" />
          <span>You're offline — viewing saved data only</span>
        </>
      )}
    </div>
  );
};

export default OfflineIndicator;
