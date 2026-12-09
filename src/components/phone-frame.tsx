import { useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { LoadingCover } from './loading-cover';

// iPhone 13: 390×844 points, 47pt status bar with the notch, ~47pt screen corners.
const SCREEN_W = 390;
const SCREEN_H = 844;
const STATUS_H = 47;
// Bottom strip that holds the home indicator, so it never covers the tab bar's labels.
const HOME_H = 21;
const BEZEL = 12;
const FRAME_W = SCREEN_W + BEZEL * 2;
const FRAME_H = SCREEN_H + BEZEL * 2;

/**
 * On a wide web window, show the app inside an iPhone 13 frame so a demo link looks like
 * the phone. The app itself runs in an iframe at exactly 390×797 (below the status bar),
 * which keeps its dialogs, keyboard sheets and layout inside the phone. Phones, narrow
 * windows and the iframe itself (`window !== top`) get the plain app.
 */
// The web build is a single-page app (app.json "output": "single"), so `window` exists here.
const canFrame =
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  window.self === window.top &&
  !new URLSearchParams(window.location.search).has('noframe');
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
            background: '#F7FCFF',
          }}
        >
          {/* status bar */}
          <div
            style={{
              height: STATUS_H,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '4px 30px 0 46px',
              boxSizing: 'border-box',
              fontFamily: '-apple-system, "SF Pro Text", "Segoe UI", sans-serif',
              fontWeight: 600,
              fontSize: 16,
              color: '#00304E',
            }}
          >
            <span>9:41</span>
            <StatusIcons />
          </div>
          {/* notch */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 162,
              height: 32,
              background: '#000',
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
            }}
          />
          <iframe
            title="LifeLab"
            src={src}
            onLoad={() => setLoaded(true)}
            style={{
              display: 'block',
              width: SCREEN_W,
              height: SCREEN_H - STATUS_H - HOME_H,
              border: 0,
              background: '#fff',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: STATUS_H,
              width: SCREEN_W,
              height: SCREEN_H - STATUS_H - HOME_H,
              pointerEvents: 'none',
            }}
          >
            <LoadingCover visible={!loaded} background="#F7FCFF" label="Đang mở LifeLab…" />
          </div>
          {/* home indicator */}
          <div style={{ height: HOME_H, background: '#FFFFFF' }} />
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
