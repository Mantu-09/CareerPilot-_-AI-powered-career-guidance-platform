import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ADS_ENABLED, ADSENSE_CLIENT, isAdAllowedPath } from '../../seo/adAllowList';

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

const AdUnitSlot: React.FC<AdUnitProps> = ({
  adSlot,
  adFormat = 'auto',
  fullWidthResponsive = true,
  className = '',
  minHeight = 100,
  label = true,
}) => {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    try {
      if (typeof window !== 'undefined' && window.adsbygoogle) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch {
      // AdSense blocked by ad blocker — fail silently
    }
  }, []);

  return (
    <div
      className={`ad-unit-wrapper ${className}`}
      style={{ minHeight, textAlign: 'center', overflow: 'hidden' }}
    >
      {label && (
        <p
          style={{
            fontSize: '10px',
            color: '#9ca3af',
            marginBottom: '4px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            userSelect: 'none',
          }}
        >
          Advertisement
        </p>
      )}
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidthResponsive ? 'true' : 'false'}
      />
    </div>
  );
};

/**
 * AdUnit renders nothing until ADS_ENABLED=true AND the current path passes
 * the editorial allow-list (non-private, non-noindex, non-empty content).
 */
const AdUnit: React.FC<AdUnitProps> = (props) => {
  const location = useLocation();
  if (!ADS_ENABLED || !isAdAllowedPath(location.pathname)) {
    return null;
  }
  return <AdUnitSlot {...props} />;
};

// ─── Preset Ad Variants ───────────────────────────────────────────────────────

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
