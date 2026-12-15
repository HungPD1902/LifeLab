import { Image, Platform, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import { colors, themeColors } from '../design-system/tokens';
import { useNumberFont } from '../design-system/theme';

export function BrandLogo({ width = 200, outline = false }: { width?: number; outline?: boolean }) {
  return (
    <Image
      accessibilityLabel="LifeLab"
      source={
        outline
          ? require('../../assets/figma/lifelab-wordmark-outline.png')
          : require('../../assets/figma/lifelab-wordmark.png')
      }
      resizeMode="contain"
      style={{ width, height: width * (outline ? 390 / 1017 : 306 / 931), alignSelf: 'center' }}
    />
  );
}

export function StepProgress({ step }: { step: 1 | 2 }) {
  return (
    <View
      accessibilityLabel={`Bước ${step} trên 2`}
      style={{ flexDirection: 'row', gap: 8, marginBottom: 24 }}
    >
      {[1, 2].map((value) => (
        <View
          key={value}
          style={{
            height: 8,
            borderRadius: 4,
            flex: 1,
            backgroundColor: value <= step ? colors.primary[400] : colors.primary[100],
          }}
        />
      ))}
    </View>
  );
}

// One native input retains selection, paste, autofill and backspace behavior across six visual cells.
export function OtpField({
  value,
  onChangeText,
  error,
}: {
  value: string;
  onChangeText: (value: string) => void;
  error?: boolean;
}) {
  const numberFont = useNumberFont(600);
  return (
    <View style={{ position: 'relative', height: 48 }}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, height: 48 }}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <View
            key={i}
            style={{
              // Figma "OTP field": 48×48, 1px border, radius 6, 8 apart and centred.
              width: 48,
              borderWidth: 1,
              borderRadius: 6,
              backgroundColor: '#FFFFFF',
              // Figma (1048:9609, 1048:9637): Border/medium on the filled boxes and the next one,
              // Border/disable on the rest.
              borderColor: error
                ? themeColors.errorRed
                : i <= value.length
                  ? colors.primary[600]
                  : colors.neutral[400],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              testID="otp-digit"
              style={{ fontFamily: numberFont, fontSize: 24, color: colors.primary[600] }}
            >
              {value[i] || ''}
            </Text>
          </View>
        ))}
      </View>
      <TextInput
        accessibilityLabel="Mã xác thực"
        value={value}
        onChangeText={(v) => onChangeText(v.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
        style={[
          StyleSheet.absoluteFill,
          {
            color: 'transparent',
            backgroundColor: 'transparent',
            fontSize: 20,
            fontFamily: numberFont,
            padding: 0,
          },
          // The real input is invisible: no browser focus ring around the six boxes.
          Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null,
        ]}
        caretHidden
      />
    </View>
  );
}
