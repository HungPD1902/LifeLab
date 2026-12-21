'use dom';

import { useEffect, useRef, useState } from 'react';
import { LoadingCover, isDark } from '../../components/loading-cover';
import { makeRun } from './result';

/** What the end popup shows (public/games/shared/end.js); a new id opens it again. */
export type GameEnd = { id: number; won: boolean; score: number; stars: number; pieces: number };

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
  /** "Tiếp tục" on the end popup: open the "Kết quả" page for the last run. */
  onOpenResult?: () => Promise<void>;
  /** The last run's score and reward, sent into the game for its end popup. */
  end?: GameEnd | null;
  /** Called with the colours the game shows at its top and bottom edge, whenever they change. */
  onEdges?: (top: string, bottom: string) => Promise<void>;
  /** Colour of the loading cover shown until the game has loaded: the game's own background. */
  cover?: string;
  /** Safe-area insets for a game that runs under the status bar and home bar (game 1). */
  insets?: { top: number; bottom: number };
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
  onOpenResult,
  end,
  onEdges,
  cover = '#ACDCFB',
  insets,
}: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  // Until the game's document and its pictures have loaded, a cover in the game's colour hides
  // the empty frame. Over a slow connection that can take a few seconds; at most 12s, it lifts.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 12000);
    return () => clearTimeout(t);
  }, []);
  const base = `${process.env.EXPO_BASE_URL ?? '/'}`.replace(/\/?$/, '/');

  useEffect(() => {
    const started = Date.now();
    const receive = (event: MessageEvent) => {
      const view = frame.current?.contentWindow;
      if (event.source !== view) return;
      const type = event.data?.type;
      if (type === 'lifelab:game:back') void onBack();
      else if (type === 'lifelab:game:continue') void onContinue();
      else if (type === 'lifelab:game:open-result') void onOpenResult?.();
      else if (type === 'lifelab:game:result') {
        const data = { ...event.data } as Record<string, unknown>;
        // Game 1 does not post how many hazards were found; read it from its own globals.
        try {
          const counts = (view as unknown as { eval: (code: string) => unknown }).eval(
            "typeof found !== 'undefined' && typeof CONFIG !== 'undefined' ? [found.size, CONFIG.hazards.length] : null",
          ) as [number, number] | null;
          if (counts) [data.found, data.total] = counts;
        } catch {}
        const run = makeRun(number, data, (Date.now() - started) / 1000);
        void onResult(JSON.stringify(run));
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [number, onContinue, onResult, onBack, onOpenResult]);

  // The game shows its end popup with these numbers (shared/end.js).
  useEffect(() => {
    if (!end) return;
    const { id: _id, ...data } = end;
    frame.current?.contentWindow?.postMessage({ type: 'lifelab:app:end', ...data }, '*');
  }, [end]);

  // The bands behind the status bar and the home bar follow the game's edges, so they dim with
  // its popups too: every layer showing at the edge is blended into one colour. That includes
  // veils that let taps through (pointer-events: none), a veil's fade (opacity) and spotlights
  // drawn as a huge box-shadow around one spot (game 1's hint).
  useEffect(() => {
    if (!onEdges) return;
    let last = '';
    let spotlights: Element[] = [];
    let scanned = 0;
    const rgba = (value: string) => {
      const m = value.match(/[\d.]+/g)?.map(Number);
      return m && m.length >= 3 ? [m[0], m[1], m[2], m[3] ?? 1] : null;
    };
    const timer = setInterval(() => {
      let doc: Document | null = null;
      try {
        doc = frame.current?.contentDocument ?? null;
      } catch {}
      if (!doc?.body || !doc.head || !doc.defaultView) return;
      const view = doc.defaultView;
      const style = (el: Element) => view.getComputedStyle(el);
      const opacity = (el: Element | null) => {
        let o = 1;
        for (; el; el = el.parentElement) o *= Number(style(el).opacity) || 0;
        return o;
      };
      // Elements with a spread shadow of 200px or more: looked for again every two seconds.
      if (Date.now() - scanned > 2000) {
        scanned = Date.now();
        spotlights = [...doc.body.querySelectorAll('*')].filter((el) =>
          /\s(\d{3,})px(,|$)/.test(style(el).boxShadow),
        );
      }
      // Hit-test every element, also the ones that let taps through.
      let probe = doc.getElementById('ll-edge-probe') as HTMLStyleElement | null;
      if (!probe) {
        probe = doc.createElement('style');
        probe.id = 'll-edge-probe';
        probe.textContent = '*{pointer-events:auto!important}';
        doc.head.appendChild(probe);
      }
      const at = (x: number, y: number) => {
        const layers: number[][] = [];
        for (const el of spotlights) {
          const r = el.getBoundingClientRect();
          if (!r.width || style(el).visibility === 'hidden') continue;
          for (const shadow of style(el).boxShadow.split(/,(?![^(]*\))/)) {
            if (/inset/.test(shadow)) continue;
            const colour = rgba(shadow.match(/rgba?\([^)]*\)/)?.[0] ?? '');
            const spread = Number(
              shadow
                .replace(/rgba?\([^)]*\)/, '')
                .match(/-?[\d.]+px/g)?.[3]
                ?.slice(0, -2) ?? 0,
            );
            const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
            const covered =
              x >= r.left - spread &&
              x <= r.right + spread &&
              y >= r.top - spread &&
              y <= r.bottom + spread;
            if (colour && covered && !inside)
              layers.push([colour[0], colour[1], colour[2], colour[3] * opacity(el)]);
          }
        }
        probe.disabled = false;
        const stack = doc.elementsFromPoint(x, y);
        probe.disabled = true;
        for (const el of stack) {
          const s = style(el);
          if (s.visibility === 'hidden') continue;
          const o = opacity(el);
          const fill = rgba(s.backgroundColor);
          const image = s.backgroundImage.match(/rgba?\([^)]*\)/g);
          // A gradient counts as its colour nearest this edge.
          const stop = rgba(image?.[y < 1 ? 0 : image.length - 1] ?? '');
          let solid = false;
          for (const c of [fill, stop]) {
            if (!c || c[3] * o <= 0) continue;
            layers.push([c[0], c[1], c[2], c[3] * o]);
            if (c[3] * o >= 1) solid = true;
          }
          if (solid) break;
        }
        let out = [255, 255, 255];
        for (const [r, g, b, a] of layers.reverse()) {
          out = [r * a + out[0] * (1 - a), g * a + out[1] * (1 - a), b * a + out[2] * (1 - a)];
        }
        return `rgb(${out.map((v) => Math.round(v)).join(',')})`;
      };
      const x = view.innerWidth / 2;
      const top = at(x, 0);
      const bottom = at(x, view.innerHeight - 1);
      if (top + bottom !== last) {
        last = top + bottom;
        void onEdges(top, bottom);
      }
    }, 200);
    return () => clearInterval(timer);
  }, [onEdges]);

  return (
    <>
      <iframe
        ref={frame}
        title={title}
        src={`${base}games/${game}/lifelab.html${insets ? `?safe=${Math.round(insets.top)},${Math.round(insets.bottom)}` : ''}`}
        allow="autoplay"
        onLoad={() => setLoaded(true)}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'block',
          width: '100%',
          height: '100%',
          border: 0,
          background: cover,
        }}
      />
      <LoadingCover
        visible={!loaded}
        background={cover}
        dark={isDark(cover)}
        label="Đang tải game…"
      />
    </>
  );
}
