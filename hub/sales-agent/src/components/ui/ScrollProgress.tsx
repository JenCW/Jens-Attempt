import { useEffect, useRef } from 'react';

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    function onScroll() {
      const scrollY = window.scrollY;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = scrollable > 0 ? `${(scrollY / scrollable) * 100}%` : '0%';
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        zIndex: 1000,
        background: '#e5e5e5',
      }}
      aria-hidden="true"
    >
      <div
        ref={barRef}
        style={{
          height: '100%',
          background: '#0a0a0a',
          transition: 'width 0.1s linear',
          width: '0%',
        }}
      />
    </div>
  );
}
