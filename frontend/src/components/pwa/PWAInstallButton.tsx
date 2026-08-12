import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Check } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

// ──────────────────────────────────────────────────────────────────────────────
// PWAInstallButton
// Compact install button for the desktop Navbar.
// Hidden when already installed or install not available.
// ──────────────────────────────────────────────────────────────────────────────

const PWAInstallButton: React.FC = () => {
  const { canInstall, isInstalled, install } = usePWAInstall();
  const [installed, setInstalled] = useState(false);

  if (isInstalled || !canInstall) return null;

  const handleClick = async () => {
    const result = await install();
    if (result === 'accepted') {
      setInstalled(true);
      setTimeout(() => setInstalled(false), 3000);
    }
  };

  return (
    <AnimatePresence>
      <motion.button
        key="pwa-install-btn"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        onClick={handleClick}
        className="hidden lg:flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg font-semibold text-xs shadow-md hover:shadow-indigo-500/40 hover:opacity-90 active:scale-95 transition-all whitespace-nowrap"
        title="Install CareerPilot as an app"
      >
        {installed ? (
          <><Check className="w-3.5 h-3.5" /> Installed!</>
        ) : (
          <><Download className="w-3.5 h-3.5" /> Install App</>
        )}
      </motion.button>
    </AnimatePresence>
  );
};

export default PWAInstallButton;
