// Web only: plain DOM, used by the game frame (a DOM component) and the demo phone frame.
export const isDark = (hex: string) => {
  const m = hex
    .replace('#', '')
    .match(hex.length > 4 ? /../g : /./g)
    ?.map((v) => parseInt(v.padEnd(2, v), 16));
  return !!m && m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11 < 110;
};

/** A spinner and a label over the frame while the game loads; it fades out once it has. */
export function LoadingCover({
  visible,
  background,
  dark,
  label,
}: {
  visible: boolean;
  background: string;
  dark?: boolean;
  label: string;
}) {
  const ink = dark ? '#FFFFFF' : '#00304E';
  return (
    <div
      aria-hidden={!visible}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        background,
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: 'opacity 250ms ease',
        fontFamily: '"Be Vietnam Pro", "Segoe UI", sans-serif',
        fontSize: 15,
        fontWeight: 600,
        color: ink,
      }}
    >
      <style>{'@keyframes ll-spin{to{transform:rotate(360deg)}}'}</style>
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: `4px solid ${dark ? 'rgba(255,255,255,0.25)' : 'rgba(0,48,78,0.15)'}`,
          borderTopColor: dark ? '#FFFFFF' : '#0B8BD9',
          animation: 'll-spin 0.8s linear infinite',
        }}
      />
      <span>{label}</span>
    </div>
  );
}
