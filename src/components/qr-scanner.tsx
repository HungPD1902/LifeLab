import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Modal, Platform, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Header, T } from './ui';
import { themeColors } from '../design-system/tokens';

const FRAME = 250;
const RADIUS = 24;
const ARM = 40;
const QR_ONLY = { barcodeTypes: ['qr' as const] };

/** The veil with a rounded window in the middle, and the white corners of that window. */
function ScanFrame() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [line] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const move = (toValue: number) =>
      Animated.timing(line, {
        toValue,
        duration: 1600,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: Platform.OS !== 'web',
      });
    const loop = Animated.loop(Animated.sequence([move(1), move(0)]));
    loop.start();
    return () => loop.stop();
  }, [line]);
  const { width, height } = size;
  const x = (width - FRAME) / 2;
  const y = (height - FRAME) / 2;
  const right = x + FRAME;
  const bottom = y + FRAME;
  const r = RADIUS;
  const hole = `M${x + r} ${y}H${right - r}A${r} ${r} 0 0 1 ${right} ${y + r}V${bottom - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${x + r}A${r} ${r} 0 0 1 ${x} ${bottom - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  const corners = [
    `M${x} ${y + ARM}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}H${x + ARM}`,
    `M${right - ARM} ${y}H${right - r}A${r} ${r} 0 0 1 ${right} ${y + r}V${y + ARM}`,
    `M${right} ${bottom - ARM}V${bottom - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${right - ARM}`,
    `M${x + ARM} ${bottom}H${x + r}A${r} ${r} 0 0 1 ${x} ${bottom - r}V${bottom - ARM}`,
  ].join('');
  return (
    <View
      style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
    >
      {width > 0 && (
        <>
          <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
            <Path
              d={`M0 0H${width}V${height}H0Z${hole}`}
              fill="#00192D"
              fillOpacity={0.6}
              fillRule="evenodd"
            />
            <Path d={corners} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" />
          </Svg>
          <Animated.View
            style={{
              position: 'absolute',
              left: x + 16,
              top: y + 16,
              width: FRAME - 32,
              height: 3,
              borderRadius: 2,
              backgroundColor: '#64CEFC',
              transform: [
                {
                  translateY: line.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, FRAME - 35],
                  }),
                },
              ],
            }}
          />
        </>
      )}
    </View>
  );
}

function Scanner({
  readCode,
  onCode,
  onClose,
  onTypeCode,
}: Omit<Parameters<typeof QrScanner>[0], 'visible'>) {
  const [permission, requestPermission] = useCameraPermissions();
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState('');
  // The camera reports the same code many times a second: only the first one counts.
  const done = useRef(false);
  const asked = useRef(false);
  useEffect(() => {
    if (!permission || permission.granted || asked.current) return;
    asked.current = true;
    if (permission.canAskAgain) void requestPermission().catch(() => setFailed(true));
  }, [permission, requestPermission]);
  const scanned = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (done.current) return;
      const code = readCode(data);
      if (!code) {
        setMessage('Mã QR này không phải mã lớp học. Hãy thử mã khác nhé!');
        return;
      }
      done.current = true;
      onCode(code);
    },
    [readCode, onCode],
  );
  const blocked = failed || (permission && !permission.granted);
  const canAsk = !failed && permission?.canAskAgain;
  // A browser that has blocked the camera does not ask again: only its own settings can.
  const webBlocked = Platform.OS === 'web' && permission?.status === 'denied';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
      <Header title="Quét mã QR" onBack={onClose} />
      <View style={{ flex: 1, overflow: 'hidden', backgroundColor: '#00192D' }}>
        {permission?.granted && !failed && (
          <>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={QR_ONLY}
              onBarcodeScanned={scanned}
              onMountError={() => setFailed(true)}
            />
            <ScanFrame />
            <View
              style={{ position: 'absolute', left: 20, right: 20, top: '50%', marginTop: 149 }}
              accessibilityLiveRegion="polite"
            >
              <T center size={16} style={{ color: '#FFFFFF', lineHeight: 24 }}>
                {message || 'Đưa mã QR của lớp vào trong khung'}
              </T>
            </View>
          </>
        )}
        {blocked && (
          <View style={{ flex: 1, justifyContent: 'center', padding: 20, gap: 16 }}>
            <T center size={16} style={{ color: '#FFFFFF', lineHeight: 24 }}>
              {failed
                ? 'Không mở được camera trên thiết bị này. Bạn có thể nhập mã lớp nhé!'
                : webBlocked
                  ? 'Camera đang bị chặn. Hãy cho phép camera trong cài đặt của trình duyệt rồi thử lại nhé!'
                  : 'LifeLab cần dùng camera để quét mã QR của lớp.'}
            </T>
            {!failed && (
              <Button
                label={webBlocked ? 'Thử lại' : canAsk ? 'Cho phép camera' : 'Mở cài đặt'}
                onPress={() =>
                  void (canAsk ? requestPermission() : Linking.openSettings()).catch(() =>
                    setFailed(true),
                  )
                }
              />
            )}
          </View>
        )}
      </View>
      <View style={{ paddingHorizontal: 20, paddingVertical: 12 }}>
        <Button label="Nhập mã lớp" variant="outline" onPress={onTypeCode} />
      </View>
    </SafeAreaView>
  );
}

/** The camera, full screen, with a frame to hold a class's QR code in. */
export function QrScanner({
  visible,
  ...props
}: {
  visible: boolean;
  /** The class code held in a QR code's text, or null when it is some other code. */
  readCode: (data: string) => string | null;
  onCode: (code: string) => void;
  onClose: () => void;
  onTypeCode: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={props.onClose}>
      {/* Mounted only while open, so the camera is switched off on closing. */}
      {visible && <Scanner {...props} />}
    </Modal>
  );
}
