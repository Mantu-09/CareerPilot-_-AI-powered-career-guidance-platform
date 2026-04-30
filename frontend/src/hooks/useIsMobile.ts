import { useEffect, useState } from 'react';

const MOBILE_QUERY = '(max-width: 768px)';

const getInitialMatch = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  return window.innerWidth <= 768;
};

const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState<boolean>(getInitialMatch);

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };

    setIsMobile(mediaQuery.matches);

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  return isMobile;
};

export default useIsMobile;