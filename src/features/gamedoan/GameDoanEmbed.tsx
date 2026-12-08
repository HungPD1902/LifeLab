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
  /** Called with the colours the game shows at its top and bottom edge, whenever they change. */
  onEdges?: (top: string, bottom: string) => Promise<void>;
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
  onEdges,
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

  // The bands behind the status bar and the home bar follow the game's edges, so they dim with
  // its popups' see-through veils too: every layer at the edge is blended into one colour.
  useEffect(() => {
    if (!onEdges) return;
    let last = '';
    const timer = setInterval(() => {
      let doc: Document | null = null;
      try {
        doc = frame.current?.contentDocument ?? null;
      } catch {}
      if (!doc?.body || !doc.defaultView) return;
      const view = doc.defaultView;
      const at = (y: number) => {
        const layers: number[][] = [];
        for (const el of doc.elementsFromPoint(view.innerWidth / 2, y)) {
          const m = view.getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number);
          const image = view.getComputedStyle(el).backgroundImage.match(/rgba?\([^)]*\)/g);
          // A gradient counts as its colour nearest this edge.
          const stop = image?.[y < 1 ? 0 : image.length - 1]?.match(/[\d.]+/g)?.map(Number);
          for (const c of [m, stop]) {
            if (c && c.length >= 3 && (c[3] ?? 1) > 0) layers.push(c);
          }
          if ((m && (m[3] ?? 1) >= 1) || (stop && (stop[3] ?? 1) >= 1)) break;
        }
        let out = [255, 255, 255];
        for (const [r, g, b, a = 1] of layers.reverse()) {
          out = [r * a + out[0] * (1 - a), g * a + out[1] * (1 - a), b * a + out[2] * (1 - a)];
        }
        return `rgb(${out.map((v) => Math.round(v)).join(',')})`;
      };
      const top = at(0);
      const bottom = at(view.innerHeight - 1);
      if (top + bottom !== last) {
        last = top + bottom;
        void onEdges(top, bottom);
      }
    }, 300);
    return () => clearInterval(timer);
  }, [onEdges]);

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
