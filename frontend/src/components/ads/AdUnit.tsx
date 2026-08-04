import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// ─── Types ────────────────────────────────────────────────────────────────────
type AdFormat = 'auto' | 'horizontal' | 'vertical' | 'rectangle' | 'fluid';

interface AdUnitProps {
  /** AdSense ad slot ID from your AdSense dashboard */
  adSlot: string;
  adFormat?: AdFormat;
  /** Full-width responsive ads */
  fullWidthResponsive?: boolean;
  className?: string;
  /** Minimum height to reserve (prevents layout shift) */
  minHeight?: number;
  /** Label shown above the ad */
  label?: boolean;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    adsbygoogle: any[];
  }
}

const AD_CLIENT = 'ca-pub-4743582274674079';

// Routes where ads should NOT show (portals, auth, dashboards)
const NO_AD_ROUTES = [
  '/admin', '/teacher/', '/counselor/', '/pg-owner/',
  '/login', '/register', '/forgot-password', '/reset-password',
  '/profile', '/settings', '/rentmate/',
];

// ─── AdUnit Component ─────────────────────────────────────────────────────────
const AdUnit: React.FC<AdUnitProps> = ({
  adSlot,
  adFormat = 'auto',
  fullWidthResponsive = true,
  className = '',
  minHeight = 100,
  label = true,
}) => {
  const initialized = useRef(false);
  const location = useLocation();

  // Don't render on portal/auth routes
  const isNoAdRoute = NO_AD_ROUTES.some(r => location.pathname.startsWith(r));
  if (isNoAdRoute) return null;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    try {
      if (typeof window !== 'undefined' && window.adsbygoogle) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (e) {
      // AdSense blocked by ad blocker — fail silently
    }
  }, []);

  return (
    <div
      className={`ad-unit-wrapper ${className}`}
      style={{ minHeight, textAlign: 'center', overflow: 'hidden' }}
    >
      {label && (
        <p style={{
          fontSize: '10px',
          color: '#9ca3af',
          marginBottom: '4px',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          userSelect: 'none',
        }}>
          Advertisement
        </p>
      )}
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
      />
    </div>
  );
};

// ─── Preset Ad Variants ───────────────────────────────────────────────────────

/**
 * Horizontal leaderboard — best for between sections (728x90 on desktop)
 * Use below the hero, between content sections, above footer.
 */
export const AdBannerHorizontal: React.FC<{ adSlot: string; className?: string }> = ({ adSlot, className }) => (
  <AdUnit
    adSlot={adSlot}
    adFormat="horizontal"
    fullWidthResponsive
    minHeight={90}
    className={className}
    label
  />
);

/**
 * Rectangle / in-article — best for inside content (300x250)
 * Use inside college listings, paper download pages, between items.
 */
export const AdBannerRectangle: React.FC<{ adSlot: string; className?: string }> = ({ adSlot, className }) => (
  <AdUnit
    adSlot={adSlot}
    adFormat="rectangle"
    fullWidthResponsive={false}
    minHeight={250}
    className={className}
    label
  />
);

/**
 * Auto-responsive — lets Google pick the best format for the space.
 * Use in sidebars, card grids, or any flexible container.
 */
export const AdBannerAuto: React.FC<{ adSlot: string; className?: string }> = ({ adSlot, className }) => (
  <AdUnit
    adSlot={adSlot}
    adFormat="auto"
    fullWidthResponsive
    minHeight={120}
    className={className}
    label
  />
);

/**
 * In-feed / fluid — for native ads that blend with content lists.
 * Use inside college cards, tutor listings, job feeds.
 */
export const AdBannerFluid: React.FC<{ adSlot: string; className?: string }> = ({ adSlot, className }) => (
  <AdUnit
    adSlot={adSlot}
    adFormat="fluid"
    fullWidthResponsive
    minHeight={140}
    className={className}
    label={false}
  />
);

export default AdUnit;
