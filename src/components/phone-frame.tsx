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

function StatusIcons() {
  return (
    <svg width="68" height="12" viewBox="0 0 68 12" fill="#00304E" aria-hidden>
      {/* signal */}
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="4.5" y="6" width="3" height="6" rx="1" />
      <rect x="9" y="3.5" width="3" height="8.5" rx="1" />
      <rect x="13.5" y="1" width="3" height="11" rx="1" />
      {/* wifi */}
      <path d="M30 3.2a10 10 0 0 1 13 0l-1.4 1.5a8 8 0 0 0-10.2 0z" />
      <path d="M32.6 6.1a6 6 0 0 1 7.8 0L39 7.6a4 4 0 0 0-5 0z" />
      <path d="M35.2 9a2 2 0 0 1 2.6 0L36.5 10.4z" />
      {/* battery */}
      <rect
        x="45.5"
        y="0.5"
        width="20"
        height="11"
        rx="3"
        fill="none"
        stroke="#00304E"
        opacity="0.4"
      />
      <rect x="47.5" y="2.5" width="16" height="7" rx="1.6" />
      <path d="M66.8 4v4a2 2 0 0 0 0-4z" opacity="0.4" />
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
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '4px 30px 0 46px',
              boxSizing: 'border-box',
              fontFamily: '-apple-system, "SF Pro Text", "Segoe UI", sans-serif',
              fontWeight: 600,
              fontSize: 16,
              color: '#00304E',
              pointerEvents: 'none',
            }}
          >
            <span>9:41</span>
            <StatusIcons />
          </div>
          {/* notch: the bezel's own colour, so it reads as one piece with the frame */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 162,
              height: 32,
              background: '#1B1B1D',
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              pointerEvents: 'none',
            }}
          />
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
              background: '#00304E',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  );
}
