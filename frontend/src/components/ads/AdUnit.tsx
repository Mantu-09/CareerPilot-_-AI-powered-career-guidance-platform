import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADS_ENABLED, ADSENSE_CLIENT, isAdAllowedPath } from '../../seo/adAllowList';
import { hasAcceptedCookieConsent } from '../../utils/analytics';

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
    __careerpilotLoadAdSense?: (clientId?: string) => boolean;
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
      if (typeof window !== 'undefined') {
        if (typeof window.__careerpilotLoadAdSense === 'function') {
          window.__careerpilotLoadAdSense(ADSENSE_CLIENT);
        }
        if (window.adsbygoogle) {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }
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
 * AdUnit renders nothing until ADS_ENABLED=true, non-essential cookie consent is granted,
 * AND the current path + query pass the editorial allow-list (non-private, non-noindex, non-utility).
 */
const AdUnit: React.FC<AdUnitProps> = (props) => {
  const location = useLocation();
  const [consented, setConsented] = useState<boolean>(() => hasAcceptedCookieConsent());

  useEffect(() => {
    const onAccepted = () => setConsented(true);
    const onEssential = () => setConsented(false);
    window.addEventListener('careerpilot:consent-accepted', onAccepted);
    window.addEventListener('careerpilot:consent-essential', onEssential);
    return () => {
      window.removeEventListener('careerpilot:consent-accepted', onAccepted);
      window.removeEventListener('careerpilot:consent-essential', onEssential);
    };
  }, []);

  if (!ADS_ENABLED || !consented || !isAdAllowedPath(`${location.pathname}${location.search}`)) {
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
