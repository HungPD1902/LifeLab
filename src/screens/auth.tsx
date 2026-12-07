import { useEffect, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Field, Gap, Icon, Notice, Row, Screen, T } from '../components/ui';
import { OtpField } from '../components/brand';
import { go } from '../navigation';
import type { ScreenId } from '../data/screens';
import { useDemo } from '../state/demo';
import { DEMO_ACCOUNT, DEMO_OTP } from '../data/demo-account';
import { authColors, colors, figma, themeColors } from '../design-system/tokens';

export function SplashScreen() {
  // The logo fades in, holds for a moment, then the app moves on to onboarding.
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const fade = Animated.timing(opacity, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    });
    fade.start();
    const timer = setTimeout(() => go('onboarding-1', {}, true), 2000);
    return () => {
      fade.stop();
      clearTimeout(timer);
    };
  }, [opacity]);
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bắt đầu LifeLab"
          onPress={() => go('onboarding-1', {}, true)}
        >
          {/* Figma "Splash logo": the outlined LifeLab logo, 310×116, centred. */}
          <Animated.Image
            source={require('../../assets/figma/splash-logo.png')}
            accessibilityIgnoresInvertColors
            style={{ width: 310, height: 116, opacity }}
          />
        </Pressable>
      </View>
    </Screen>
  );
}

// Updated Figma Button/Primary of the "Đăng nhập/Đăng ký" frames.
const authButton = {
  fill: authColors.button,
  pressed: authColors.buttonPressed,
  edge: authColors.buttonEdge,
};

// Figma Agreement links: Capriola Medium 10/15, Text/secondary, underlined.
const agreementLink = {
  lineHeight: 15,
  color: authColors.link,
  textDecorationLine: 'underline',
} as const;

// Figma auth headers ("Đăng nhập", "Đăng ký", "Xác thực"): lettering on a soft blob, 350×82.
const authTitles = {
  login: require('../../assets/figma/auth-login-title.png'),
  register: require('../../assets/figma/auth-register-title.png'),
  verify: require('../../assets/figma/auth-verify-title.png'),
};
function AuthHeading({ title, kind }: { title: string; kind: keyof typeof authTitles }) {
  return (
    <Image
      source={authTitles[kind]}
      accessibilityRole="header"
      accessibilityLabel={title}
      resizeMode="contain"
      // The login header (Figma 1081:4669) has stars past its 82pt frame: artwork 86.8pt from y -1.8.
      style={
        kind === 'login'
          ? { width: '100%', height: 86, marginVertical: -2 }
          : { width: '100%', height: 82 }
      }
    />
  );
}
const onboardingArt = [
  // Figma "On boarding 1–3" (1048:9323, 1048:9357, 1048:9370): art 350 wide, exported at 3x.
  { source: require('../../assets/figma/onb1.png'), width: 350, height: 332.5 },
  { source: require('../../assets/figma/onb2.png'), width: 350, height: 330.4 },
  { source: require('../../assets/figma/onb3.png'), width: 350, height: 302.1 },
];
function OnboardingDots({ step }: { step: number }) {
  return (
    <Row style={{ justifyContent: 'center', gap: 8 }}>
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          style={{
            width: i === step ? 10 : 8,
            height: i === step ? 10 : 8,
            borderRadius: 5,
            backgroundColor: i === step ? colors.primary[500] : 'transparent',
            borderWidth: i === step ? 0 : 1,
            borderColor: colors.primary[500],
          }}
        />
      ))}
    </Row>
  );
}
function SocialButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: string;
  onPress: () => void;
}) {
  // Figma social buttons reuse the Input box: 48 high, 1.5px Border/light, radius 8, 24px icon.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        height: 48,
        borderWidth: 1.5,
        borderColor: authColors.border,
        borderRadius: 8,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: pressed ? colors.primary[100] : '#FFFFFF',
      })}
    >
      <Icon name={icon} size={24} />
      <T size={14} style={{ color: authColors.text }}>
        {label}
      </T>
    </Pressable>
  );
}
function AuthSwitch({ register }: { register: boolean }) {
  return (
    <Row style={{ justifyContent: 'center', gap: 4 }}>
      <T size={14} style={{ color: authColors.caption }}>
        {register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
      </T>
      {/* Figma: Note/Label Text/secondary link, no underline. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={register ? 'Đăng nhập' : 'Đăng ký'}
        onPress={() => go(register ? 'login' : 'register', {}, true)}
        hitSlop={8}
      >
        <T bold size={14} style={{ lineHeight: 22, color: authColors.link }}>
          {register ? 'Đăng nhập' : 'Đăng ký'}
        </T>
      </Pressable>
    </Row>
  );
}

export function AuthScreen({ id }: { id: ScreenId }) {
  const demo = useDemo();
  // Figma shows every auth form empty, with its placeholders.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [socialProvider, setSocialProvider] = useState('');
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  if (id.startsWith('onboarding-')) {
    const step = Number(id.split('-')[1]);
    const art = onboardingArt[step - 1];
    // Figma "On boarding 1–3": artwork centred, progress dots 16 above the 48px "Tiếp tục"
    // button, then a 48px "Bỏ qua" row (kept empty on the last step so the button stays put).
    return (
      <Screen
        scroll={false}
        footer={
          <View>
            <Button
              label="Tiếp tục"
              onPress={() =>
                go(step < 3 ? (`onboarding-${step + 1}` as ScreenId) : 'login', {}, true)
              }
            />
            {step < 3 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => go('login', {}, true)}
                style={{ height: 48, justifyContent: 'center', alignSelf: 'center' }}
              >
                <T bold size={18} style={{ color: colors.primary[600], lineHeight: 26 }}>
                  Bỏ qua
                </T>
              </Pressable>
            ) : (
              <View style={{ height: 48 }} />
            )}
          </View>
        }
      >
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Image
            source={art.source}
            accessibilityLabel="Ảnh minh họa giới thiệu LifeLab"
            resizeMode="contain"
            style={{ width: '100%', maxWidth: art.width, aspectRatio: art.width / art.height }}
          />
        </View>
        {/* 16 above the button: cancels the body's 20 and the footer's 12 padding. */}
        <View style={{ marginBottom: -16 }}>
          <OnboardingDots step={step} />
        </View>
      </Screen>
    );
  }
  if (id === 'signup-success')
    return (
      <Screen
        scroll={false}
        footer={<Button label="Bắt đầu học" onPress={() => go('login', {}, true)} />}
      >
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          {/* Figma leaves a 318×318 image slot here; the main mascot fills it. */}
          <View
            style={{
              width: '100%',
              maxWidth: 318,
              aspectRatio: 1,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Image
              source={require('../../assets/figma/mascot-main.png')}
              accessibilityLabel="Mascot LifeLab chúc mừng"
              resizeMode="contain"
              style={{ width: '80%', height: '80%' }}
            />
          </View>
          <View style={{ gap: 10, alignItems: 'center' }}>
            <T bold size={24} center style={{ lineHeight: 32 }}>
              Đăng ký thành công!
            </T>
            <T center size={14} style={{ color: figma.muted }}>
              Chào mừng bạn đến với LifeLab!
            </T>
          </View>
        </View>
      </Screen>
    );
  if (id === 'forgot-password')
    return (
      <Screen title="Quên mật khẩu">
        <Gap size={40} />
        <T bold size={24}>
          Đặt lại mật khẩu
        </T>
        <Gap />
        <T muted>Nhập email để xem bước xác thực.</T>
        <Gap size={8} />
        <T muted size={12}>
          Tài khoản demo dùng mật khẩu cố định; luồng này không đổi mật khẩu.
        </T>
        <Gap size={24} />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Button
          label="Tiếp tục"
          onPress={() => {
            demo.setEmail(email.trim() || demo.email);
            go('verify', { mode: 'reset' });
          }}
        />
      </Screen>
    );
  if (id === 'verify')
    return (
      <Screen>
        <Gap size={31} />
        <AuthHeading title="Xác thực" kind="verify" />
        <Gap size={51} />
        <View style={{ gap: 16, paddingHorizontal: 4 }}>
          <View style={{ gap: 8, alignItems: 'center' }}>
            <T center size={14} style={{ maxWidth: 320 }}>
              {mode === 'reset'
                ? 'Vui lòng nhập mã xác thực được gửi đến email của bạn.'
                : 'Vui lòng nhập mã xác thực được gửi đến số điện thoại/email của bạn.'}
            </T>
            <T num={600} size={15} style={{ lineHeight: 22 }}>
              {mode === 'reset' ? demo.email : maskPhoneNumber(demo.registrationPhone)}
            </T>
          </View>
          <OtpField
            value={otp}
            error={!!otpError}
            onChangeText={(value) => {
              setOtp(value);
              setOtpError('');
            }}
          />
          {!!otpError && (
            <T center size={12} style={{ color: themeColors.errorRed }}>
              {otpError}
            </T>
          )}
          <Row style={{ justifyContent: 'center', gap: 8 }}>
            <Pressable accessibilityRole="button" onPress={() => setSent(true)} hitSlop={8}>
              <T bold size={14} style={{ lineHeight: 22 }}>
                {sent ? 'Đã gửi lại mã' : 'Gửi lại mã'}
              </T>
            </Pressable>
            <T num size={14} style={{ lineHeight: 18, letterSpacing: 0.28 }}>
              00:59
            </T>
          </Row>
        </View>
        <Gap size={51} />
        {/* Figma: grey disabled "Xác nhận" until all six digits are in. */}
        <Button
          label="Xác nhận"
          disabled={otp.length < 6}
          onPress={() => {
            if (otp !== DEMO_OTP) {
              setOtpError('Mã xác thực không đúng.');
              return;
            }
            setOtp('');
            setOtpError('');
            go(mode === 'reset' ? 'login' : 'signup-success', {}, true);
          }}
        />
      </Screen>
    );
  const register = id === 'register';
  const submit = () => {
    if (register) {
      demo.setName(name.trim() || DEMO_ACCOUNT.name);
      demo.setEmail(email.trim() || DEMO_ACCOUNT.email);
      demo.setRegistrationPhone(phone);
      go('verify');
      return;
    }
    if (
      email.trim().toLowerCase() !== DEMO_ACCOUNT.username ||
      password !== DEMO_ACCOUNT.password
    ) {
      setLoginError('Email hoặc mật khẩu không đúng.');
      return;
    }
    setPassword('');
    setLoginError('');
    demo.setName(DEMO_ACCOUNT.name);
    demo.setEmail(DEMO_ACCOUNT.email);
    go('home', {}, true);
  };
  const emailField = (
    <Field
      label={register ? 'Email' : 'Email /Số điện thoại'}
      tone="auth"
      spacing={register ? 12 : 8}
      accessibilityLabel="Email"
      placeholder={register ? 'Nhập địa chỉ email' : 'Nhập email/số điện thoại'}
      keyboardType="email-address"
      autoCapitalize="none"
      value={email}
      onChangeText={(value) => {
        setEmail(value);
        setLoginError('');
      }}
      autoComplete="email"
    />
  );
  const passwordField = (
    <Field
      label="Mật khẩu"
      tone="auth"
      spacing={register ? 12 : 8}
      placeholder="Nhập mật khẩu"
      secureTextEntry
      value={password}
      onChangeText={(value) => {
        setPassword(value);
        setLoginError('');
      }}
      autoComplete="off"
    />
  );
  // Figma "Đăng ký": header, five fields 12 apart, agreement, then the button 51 below.
  if (register)
    return (
      <Screen footer={<AuthSwitch register />}>
        <Gap size={31} />
        <AuthHeading title="Đăng ký" kind="register" />
        <Gap size={12} />
        <Field
          label="Số điện thoại"
          tone="auth"
          placeholder="Nhập số điện thoại"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        {emailField}
        <Field
          label="Họ và tên"
          tone="auth"
          placeholder="Nhập họ và tên"
          value={name}
          onChangeText={setName}
          autoComplete="name"
        />
        {passwordField}
        <Field
          label="Xác nhận mật khẩu"
          tone="auth"
          placeholder="Nhập lại mật khẩu"
          secureTextEntry
          autoComplete="off"
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel="Đồng ý điều khoản"
          accessibilityState={{ checked: agreed }}
          onPress={() => setAgreed(!agreed)}
          hitSlop={8}
        >
          <Row style={{ gap: 4 }}>
            <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  width: 17,
                  height: 17,
                  borderRadius: 3.3,
                  borderWidth: 1,
                  borderColor: authColors.buttonEdge,
                  backgroundColor: agreed ? authColors.buttonEdge : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {agreed && <Icon name="check" size={12} color="#FFFFFF" />}
              </View>
            </View>
            <T size={10} style={{ flex: 1, lineHeight: 15, color: authColors.text }}>
              Tôi đồng ý với{' '}
              <T size={10} style={agreementLink}>
                Điều khoản sử dụng
              </T>{' '}
              và{' '}
              <T size={10} style={agreementLink}>
                Chính sách bảo mật
              </T>
            </T>
          </Row>
        </Pressable>
        <Gap size={51} />
        <Button label="Đăng ký" tint={authButton} onPress={submit} />
      </Screen>
    );
  // Figma "Đăng nhập": header, form, "Hoặc tiếp tục với" divider and social buttons, 32 apart.
  return (
    <Screen footer={<AuthSwitch register={false} />}>
      <Gap size={31} />
      <AuthHeading title="Đăng nhập" kind="login" />
      <Gap size={32} />
      {emailField}
      {passwordField}
      <Row style={{ justifyContent: 'flex-end', marginBottom: 8 }}>
        <Pressable accessibilityRole="button" onPress={() => go('forgot-password')} hitSlop={8}>
          <T bold size={14} style={{ lineHeight: 22, color: authColors.link }}>
            Quên mật khẩu?
          </T>
        </Pressable>
      </Row>
      {!!loginError && (
        <T style={{ color: themeColors.errorRed, marginBottom: 8 }} size={12}>
          {loginError}
        </T>
      )}
      <Button label="Đăng nhập" tint={authButton} onPress={submit} />
      <Gap size={32} />
      <Row style={{ gap: 12 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: authColors.text }} />
        <T size={12} style={{ color: authColors.text }}>
          Hoặc tiếp tục với
        </T>
        <View style={{ flex: 1, height: 1, backgroundColor: authColors.text }} />
      </Row>
      <Gap size={16} />
      <View style={{ gap: 12 }}>
        <SocialButton
          label="Tiếp tục với Google"
          icon="Google"
          onPress={() => setSocialProvider('Google')}
        />
        <SocialButton
          label="Tiếp tục với Apple"
          icon="Apple"
          onPress={() => setSocialProvider('Apple')}
        />
      </View>
      <Notice
        visible={!!socialProvider}
        title={`Đăng nhập với ${socialProvider}`}
        description="Vui lòng dùng tài khoản demo bằng email và mật khẩu."
        onClose={() => setSocialProvider('')}
      />
    </Screen>
  );
}
function maskPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, '');
  if (!digits.length) return '******';
  const visibleCount = Math.min(4, digits.length - 1);
  return (
    '*'.repeat(digits.length - visibleCount) + (visibleCount ? digits.slice(-visibleCount) : '')
  );
}
