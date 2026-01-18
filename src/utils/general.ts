import { useState, useEffect } from 'react';

/**
 * Hook to get current window dimensions
 */
export const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
};

/**
 * Hook to detect if the device is mobile (width < 768px)
 */
export const useIsMobile = (): boolean => {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  return isMobile;
};
