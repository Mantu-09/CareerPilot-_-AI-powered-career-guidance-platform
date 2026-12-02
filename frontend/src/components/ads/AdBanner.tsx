import React from 'react';
import { ADS_ENABLED } from '../../seo/adAllowList';

interface AdBannerProps {
  variant?: 'carousel' | 'featured' | 'grid' | 'sticky' | 'full';
  showClose?: boolean;
  autoPlay?: boolean;
  interval?: number;
}

/**
 * Legacy promotional banner slot.
 * Strictly disabled (renders nothing) when ADS_ENABLED=false so no placeholder
 * boxes, stock images, or mock sponsored slots appear prior to ad approval.
 */
const AdBanner: React.FC<AdBannerProps> = () => {
  if (!ADS_ENABLED) {
    return null;
  }
  return null;
};

export default AdBanner;
