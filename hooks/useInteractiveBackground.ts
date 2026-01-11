import { useEffect, RefObject } from 'react';

export const useInteractiveBackground = (cardRef?: RefObject<HTMLDivElement | null>) => {
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      // Tech Grid Movement
      const grid = document.querySelector('.tech-grid') as HTMLElement;
      if (grid) {
        const moveX = (x / window.innerWidth) * 10;
        const moveY = (y / window.innerHeight) * 10;
        grid.style.backgroundPosition = `-${moveX}px -${moveY}px`;
      }

      // Spotlight Effect
      if (cardRef?.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const cardX = x - rect.left;
        const cardY = y - rect.top;
        cardRef.current.style.setProperty('--mouse-x', `${cardX}px`);
        cardRef.current.style.setProperty('--mouse-y', `${cardY}px`);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [cardRef]);
};
