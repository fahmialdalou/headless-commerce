'use client';

import { useEffect, useState } from 'react';

/**
 * Text for a live region that stays mounted. Clearing it and setting it again on the next frame makes screen
 * readers announce a repeated message (two "Added to your cart." in a row) instead of staying silent.
 */
export function useAnnouncement(message: string, at: number): string {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!at) return;
    let next = 0;
    const clear = requestAnimationFrame(() => {
      setText('');
      next = requestAnimationFrame(() => setText(message));
    });
    return () => {
      cancelAnimationFrame(clear);
      cancelAnimationFrame(next);
    };
  }, [message, at]);
  return text;
}
