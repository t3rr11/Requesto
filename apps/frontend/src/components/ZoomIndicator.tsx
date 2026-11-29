import { useEffect, useRef, useState } from 'react';

const HIDE_DELAY_MS = 1500;

export function ZoomIndicator() {
  const [percent, setPercent] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const api = window.electronAPI;
    if (!api?.onZoomChanged) return;
    const unsubscribe = api.onZoomChanged(value => {
      setPercent(value);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setPercent(null), HIDE_DELAY_MS);
    });
    return () => {
      unsubscribe();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (percent === null) return null;

  return (
    <div
      className="px-3 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-xs font-mono rounded-md shadow-lg"
    >
      {percent}%
    </div>
  );
}
