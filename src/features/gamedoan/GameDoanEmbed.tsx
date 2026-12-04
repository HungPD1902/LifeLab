'use dom';

import { useEffect, useRef } from 'react';

type Props = {
  /** Folder under public/games, e.g. "gamedoan" (game 1) or "escape" (game 2). */
  game: string;
  title: string;
  onContinue: () => Promise<void>;
  onBack: () => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

// Keep each original document isolated: its global CSS, timers and audio own this frame.
export default function GameDoanEmbed({ game, title, onContinue, onBack }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const base = `${process.env.EXPO_BASE_URL ?? '/'}`.replace(/\/?$/, '/');

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'lifelab:game:back') void onBack();
      else if (event.data?.type === 'lifelab:game:continue') void onContinue();
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onContinue, onBack]);

  return (
    <iframe
      ref={frame}
      title={title}
      src={`${base}games/${game}/lifelab.html`}
      allow="autoplay"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'block',
        width: '100%',
        height: '100%',
        border: 0,
        background: '#fff',
      }}
    />
  );
}
