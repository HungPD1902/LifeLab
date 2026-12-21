import { useState, type ReactNode } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { LoadingCover } from './loading-cover';

// iPhone 13: 390×844 points, safe areas of 47pt (status bar, notch) and 34pt (home bar),
// ~47pt screen corners.
const SCREEN_W = 390;
const SCREEN_H = 844;
const INSETS = { top: 47, bottom: 34, left: 0, right: 0 };
const BEZEL = 12;
const FRAME_W = SCREEN_W + BEZEL * 2;
const FRAME_H = SCREEN_H + BEZEL * 2;

/**
 * On a wide web window, show the app inside an iPhone 13 frame so a demo link looks like
 * the phone. The app itself runs in an iframe at exactly 390×844 with iPhone 13 safe areas,
 * which keeps its dialogs, keyboard sheets and layout inside the phone. Phones, narrow
 * windows and the iframe itself (`window !== top`) get the plain app.
 */
// The web build is a single-page app (app.json "output": "single"), so `window` exists here.
const canFrame =
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  window.self === window.top &&
  !new URLSearchParams(window.location.search).has('noframe');
// The app inside the frame's iframe (same origin, so its element can be read).
const inFrame = (() => {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || window.self === window.top)
    return false;
  try {
    return window.frameElement?.hasAttribute('data-phone-frame') ?? false;
  } catch {
    return false;
  }
})();

/** Inside the phone frame, the app gets iPhone 13 safe areas, so screens paint under the bars. */
export function PhoneInsets({ children }: { children: ReactNode }) {
  if (!inFrame) return children;
  return <SafeAreaInsetsContext.Provider value={INSETS}>{children}</SafeAreaInsetsContext.Provider>;
}

export function usePhoneFrame() {
  const { width } = useWindowDimensions();
  return canFrame && width >= 600;
}

/** iOS draws the status bar in plain black on light screens. */
const BAR_INK = '#000';

/** "9:41" drawn in the shape of SF Pro Semibold 17pt, which only Apple devices have. */
function StatusTime() {
  return (
    <svg width="33" height="12" viewBox="0 0 33 12" fill="none" stroke={BAR_INK} aria-label="9:41">
      <g strokeWidth="2" strokeLinejoin="round">
        <ellipse cx="4.7" cy="4" rx="3.6" ry="3" />
        <path d="M8.3 4.2C8.4 8.6 7 11 4.5 11 2.9 11 1.8 10.2 1.4 8.8" />
        <path d="M22 1 16.4 8.6H25.4M22.6 .2V12" />
        <path d="M27.4 3.3 30.6 1V12" />
      </g>
      <g fill={BAR_INK} stroke="none">
        <circle cx="12.6" cy="3.9" r="1.25" />
        <circle cx="12.6" cy="9.2" r="1.25" />
      </g>
    </svg>
  );
}

/** One band of the wifi fan, centred on (cx, cy), between two radii. */
function fan(cx: number, cy: number, inner: number, outer: number) {
  const sin = Math.sin(0.8);
  const cos = Math.cos(0.8);
  const at = (r: number, side: 1 | -1) => `${cx + side * r * sin} ${cy - r * cos}`;
  return `M${at(inner, -1)}L${at(outer, -1)}A${outer} ${outer} 0 0 1 ${at(outer, 1)}L${at(inner, 1)}A${inner} ${inner} 0 0 0 ${at(inner, -1)}z`;
}

function StatusIcons() {
  return (
    <svg width="78" height="13" viewBox="0 0 78 13" fill={BAR_INK} aria-hidden>
      {/* signal, 18pt wide */}
      <rect x="0" y="8.3" width="3.2" height="4.2" rx="1" />
      <rect x="4.9" y="6.2" width="3.2" height="6.3" rx="1" />
      <rect x="9.8" y="3.5" width="3.2" height="9" rx="1" />
      <rect x="14.7" y="0.7" width="3.2" height="11.8" rx="1" />
      {/* wifi, 17pt wide */}
      <g stroke={BAR_INK} strokeWidth="0.5" strokeLinejoin="round">
        <path d={fan(34, 12.2, 9.2, 11.2)} />
        <path d={fan(34, 12.2, 5.5, 7.5)} />
        <path d={fan(34, 12.2, 0.2, 3.8)} />
      </g>
      {/* battery, 27pt wide */}
      <rect
        x="50.5"
        y="0.5"
        width="24"
        height="12"
        rx="3.8"
        fill="none"
        stroke={BAR_INK}
        opacity="0.35"
      />
      <rect x="52" y="2" width="21" height="9" rx="2.5" />
      <path d="M76 4.4v4.2a2.3 2.3 0 0 0 0-4.2z" opacity="0.4" />
    </svg>
  );
}

export function PhoneFrame() {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(1, (height - 32) / FRAME_H, (width - 32) / FRAME_W);
  const src = window.location.pathname + window.location.search + window.location.hash;
  const [loaded, setLoaded] = useState(false);
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 50% 30%, #E6F6FF 0%, #B9E4FA 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: FRAME_W,
          height: FRAME_H,
          flex: 'none',
          transform: `scale(${scale})`,
          position: 'relative',
          borderRadius: 60,
          background: '#1B1B1D',
          boxShadow: '0 0 0 2px #3A3A3C, 0 0 0 4px #121214, 0 30px 60px rgba(0, 48, 78, 0.35)',
        }}
      >
        {/* earpiece: the thin slit between the bezel and the notch */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: (FRAME_W - 52) / 2,
            width: 52,
            height: 5,
            borderRadius: 3,
            background: '#0B0B0C',
            boxShadow: 'inset 0 0 0 0.5px #333336',
            zIndex: 1,
          }}
        />
        {/* side buttons */}
        {[
          { left: -6, top: 150, h: 32 },
          { left: -6, top: 205, h: 62 },
          { left: -6, top: 280, h: 62 },
          { right: -6, top: 230, h: 96 },
        ].map((b, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.left,
              right: b.right,
              top: b.top,
              width: 4,
              height: b.h,
              borderRadius: 2,
              background: '#2C2C2E',
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: BEZEL,
            top: BEZEL,
            width: SCREEN_W,
            height: SCREEN_H,
            borderRadius: 47,
            overflow: 'hidden',
            // Bezel colour: the 1px the iframe leaves at the edge (below) shows the bezel.
            background: '#1B1B1D',
          }}
        >
          {/* The app fills the whole screen and paints under the status bar and home bar itself. */}
          <iframe
            title="LifeLab"
            src={src}
            data-phone-frame
            allow="camera; autoplay; clipboard-write"
            onLoad={() => setLoaded(true)}
            style={{
              display: 'block',
              width: SCREEN_W,
              height: SCREEN_H,
              border: 0,
              background: '#fff',
              // The iframe is its own layer: clipped only by its parent, its white edge shows as
              // a light hairline along the rounded screen once the frame is scaled. Clipping it
              // itself, 1px in, keeps that edge under the bezel.
              clipPath: 'inset(1px round 46px)',
            }}
          />
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <LoadingCover visible={!loaded} background="#F7FCFF" label="Đang mở LifeLab…" />
          </div>
          {/* status bar, over the app */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: INSETS.top,
              pointerEvents: 'none',
            }}
          >
            {/* each side is centred in its "ear" beside the notch */}
            <div style={{ position: 'absolute', left: 38, top: 18.5, display: 'flex' }}>
              <StatusTime />
            </div>
            <div style={{ position: 'absolute', right: 26, top: 18, display: 'flex' }}>
              <StatusIcons />
            </div>
          </div>
          {/* notch: the bezel's own colour, so it reads as one piece with the frame. 162pt wide,
              33pt deep, with the small outward curves where it meets the top edge. */}
          <svg
            width="174"
            height="33"
            viewBox="0 0 174 33"
            aria-hidden
            style={{
              position: 'absolute',
              top: 0,
              left: (SCREEN_W - 174) / 2,
              pointerEvents: 'none',
            }}
          >
            <path
              fill="#1B1B1D"
              d="M0 0H174V1C170 1 168 3 168 7V11C168 25 160 33 146 33H28C14 33 6 25 6 11V7C6 3 4 1 0 1z"
            />
            {/* front camera, left of the middle as on the 13 */}
            <circle cx="38" cy="15" r="5.5" fill="#101013" />
            <circle cx="38" cy="15" r="3.2" fill="#15233B" />
            <circle cx="36.9" cy="13.9" r="1" fill="#4A6A9A" />
          </svg>
          {/* home indicator, over the app's bottom safe area */}
          <div
            style={{
              position: 'absolute',
              bottom: 8,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 134,
              height: 5,
              borderRadius: 3,
              background: BAR_INK,
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  );
}
