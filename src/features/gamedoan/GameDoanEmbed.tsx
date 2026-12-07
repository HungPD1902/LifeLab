'use dom';

import { useEffect, useRef } from 'react';
import { makeRun } from './result';

type Props = {
  /** Folder under public/games: "gamedoan" (game 1), "escape" (game 2), "khoi-doc" (game 3) or "kiem-tra" (game 4). */
  game: string;
  /** Game number: 1 (gamedoan), 2 (escape), 3 (khoi-doc) or 4 (kiem-tra). */
  number: 1 | 2 | 3 | 4;
  title: string;
  onContinue: () => Promise<void>;
  /** Called after every finished run with the run as JSON (see result.ts). */
  onResult: (run: string) => Promise<void>;
  onBack: () => Promise<void>;
  dom?: import('expo/dom').DOMProps;
};

// Keep each original document isolated: its global CSS, timers and audio own this frame.
export default function GameDoanEmbed({
  game,
  number,
  title,
  onContinue,
  onResult,
  onBack,
}: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const base = `${process.env.EXPO_BASE_URL ?? '/'}`.replace(/\/?$/, '/');

  useEffect(() => {
    const started = Date.now();
    const receive = (event: MessageEvent) => {
      const view = frame.current?.contentWindow;
      if (event.source !== view) return;
      const type = event.data?.type;
      if (type === 'lifelab:game:back') void onBack();
      else if (type === 'lifelab:game:continue') void onContinue();
      else if (type === 'lifelab:game:result') {
        const data = { ...event.data } as Record<string, unknown>;
        // Game 1 does not post how many hazards were found; read it from its own globals.
        try {
          const counts = (view as unknown as { eval: (code: string) => unknown }).eval(
            "typeof found !== 'undefined' && typeof CONFIG !== 'undefined' ? [found.size, CONFIG.hazards.length] : null",
          ) as [number, number] | null;
          if (counts) [data.found, data.total] = counts;
        } catch {}
        const key = `lifelab.bestScore.${game}`;
        let best = 0;
        try {
          best = Number(localStorage.getItem(key)) || 0;
        } catch {}
        const run = makeRun(number, data, (Date.now() - started) / 1000, best);
        try {
          localStorage.setItem(key, String(run.best));
        } catch {}
        void onResult(JSON.stringify(run));
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [game, number, onContinue, onResult, onBack]);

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
