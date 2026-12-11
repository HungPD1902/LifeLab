import { useEffect, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Field, Gap, Icon, Notice, Row, Screen, T } from '../components/ui';
import { OtpField } from '../components/brand';
import { go } from '../navigation';
import type { ScreenId } from '../data/screens';
import { useDemo } from '../state/demo';
import { DEMO_ACCOUNT, DEMO_OTP } from '../data/demo-account';
import Svg, { Circle, Path } from 'react-native-svg';
import { skillGroups } from '../components/content';
import { authColors, colors, themeColors } from '../design-system/tokens';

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

// Figma Agreement links: Quicksand 12/18, Text/secondary, underlined.
const agreementLink = {
  lineHeight: 18,
  color: authColors.link,
  textDecorationLine: 'underline',
} as const;

// Figma "02 · Tài khoản" headers: blue lettering in a yellow orbit with a star, 350×82.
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
      style={{ width: '100%', height: 82 }}
    />
  );
}
// Figma "01 · Onboard" (1048:9319): each step stacks lettering, a two-line caption and art.
// Positions are Figma's, measured from 80pt into the content (just above the lettering).
const onboardingSteps = [
  {
    title: 'Học tập kỹ năng sống',
    caption: ['Trang bị các kỹ năng cơ bản', 'qua bốn chủ đề chính'],
    lettering: {
      source: require('../../assets/figma/onb-title-1.png'),
      left: 6,
      top: 5,
      width: 344,
      height: 132,
    },
    art: {
      source: require('../../assets/figma/onb1.png'),
      left: 0,
      top: 188,
      width: 350,
      height: 332.5,
    },
  },
  {
    title: 'Học qua trò chơi',
    caption: ['Khám phá kiến thức', 'bằng những trò chơi thú vị!'],
    lettering: {
      source: require('../../assets/figma/onb-title-2.png'),
      left: -19,
      top: 4,
      width: 388,
      height: 143,
    },
    art: {
      source: require('../../assets/figma/onb2.png'),
      left: 0,
      top: 199,
      width: 350,
      height: 330.4,
    },
  },
  {
    title: 'Học cùng bạn bè',
    caption: ['Cùng bạn bè tham gia lớp học,', 'khám phá kiến thức mới'],
    lettering: {
      source: require('../../assets/figma/onb-title-3.png'),
      left: -35,
      top: 3,
      width: 420,
      height: 132,
    },
    art: {
      source: require('../../assets/figma/onb3.png'),
      left: -10,
      top: 208,
      width: 370,
      height: 319.4,
    },
  },
];
const ONBOARDING_STAGE = { width: 350, height: 530 };
function OnboardingStage({ step }: { step: number }) {
  const { title, caption, lettering, art } = onboardingSteps[step - 1];
  // The stage keeps Figma's layout and shrinks as a whole on screens shorter than the design.
  const [scale, setScale] = useState(1);
  return (
    <View
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      onLayout={(e) => setScale(Math.min(1, e.nativeEvent.layout.height / ONBOARDING_STAGE.height))}
    >
      <View style={{ ...ONBOARDING_STAGE, transform: [{ scale }] }}>
        <Image
          source={lettering.source}
          accessibilityRole="header"
          accessibilityLabel={title}
          style={{
            position: 'absolute',
            left: lettering.left,
            top: lettering.top,
            width: lettering.width,
            height: lettering.height,
          }}
        />
        {/* Figma Body/B16: Quicksand Regular 16/24, Primary/800, 288 wide, centred. */}
        <T
          size={16}
          center
          style={{
            position: 'absolute',
            left: 31,
            top: 136,
            width: 288,
            lineHeight: 24,
            color: colors.primary[800],
          }}
        >
          {caption.join('\n')}
        </T>
        <Image
          source={art.source}
          accessibilityLabel="Ảnh minh họa giới thiệu LifeLab"
          style={{
            position: 'absolute',
            left: art.left,
            top: art.top,
            width: art.width,
            height: art.height,
          }}
        />
      </View>
    </View>
  );
}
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
        justifyContent: 'center',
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
    // Figma "On boarding 1–3": the stage centred, progress dots 16 above the 48px "Tiếp tục"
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
        <OnboardingStage step={step} />
        {/* 16 above the button: cancels the body's 20 and the footer's 12 padding. */}
        <View style={{ marginBottom: -16 }}>
          <OnboardingDots step={step} />
        </View>
      </Screen>
    );
  }
  if (id === 'choose-mascot') return <ChooseMascot />;
  if (id === 'signup-success')
    return (
      <Screen
        scroll={false}
        footer={<Button label="Bắt đầu học" onPress={() => go('choose-mascot', {}, true)} />}
      >
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          {/* Figma "Xác thực thành công" (1048:9672): the fire-safety mascot, 273×262. */}
          <Image
            source={require('../../assets/figma/signup-success.png')}
            accessibilityLabel="Mascot LifeLab chúc mừng"
            resizeMode="contain"
            style={{ width: 273, height: 262, maxWidth: '100%' }}
          />
          <T bold size={24} center style={{ lineHeight: 32, color: authColors.text }}>
            Đăng ký thành công!
          </T>
        </View>
      </Screen>
    );
  if (id === 'forgot-password')
    return (
      // Figma "Quên mật khẩu" (1557:7410): one field, then "Gửi mã xác nhận" 24 below.
      <Screen title="Quên mật khẩu">
        <Gap size={10} />
        <Field
          label="Email hoặc số điện thoại"
          tone="auth"
          spacing={24}
          placeholder="Nhập email hoặc số điện thoại"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <Button
          label="Gửi mã xác nhận"
          onPress={() => {
            demo.setEmail(email.trim() || demo.email);
            go('verify', { mode: 'reset' });
          }}
        />
      </Screen>
    );
  // Figma "Đặt lại mật khẩu" (1947:8953): the new password twice (with the eye), 16 apart,
  // then "Lưu mật khẩu mới" 24 below. The demo account keeps its password; this only checks the
  // two match and goes back to the login.
  if (id === 'reset-password')
    return (
      <Screen title="Đặt lại mật khẩu" onBack={() => go('login', {}, true)}>
        <Gap size={6} />
        <Field
          label="Mật khẩu mới"
          tone="auth"
          spacing={16}
          placeholder="Nhập mật khẩu mới"
          secureTextEntry
          autoComplete="off"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setLoginError('');
          }}
        />
        <Field
          label="Nhập lại mật khẩu mới"
          tone="auth"
          spacing={loginError ? 8 : 24}
          placeholder="Nhập lại mật khẩu mới"
          secureTextEntry
          autoComplete="off"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setLoginError('');
          }}
        />
        {!!loginError && (
          <T size={12} style={{ color: themeColors.errorRed, marginBottom: 16 }}>
            {loginError}
          </T>
        )}
        <Button
          label="Lưu mật khẩu mới"
          disabled={!password || !name}
          onPress={() => {
            if (password !== name) {
              setLoginError('Hai mật khẩu chưa giống nhau.');
              return;
            }
            setPassword('');
            setName('');
            go('login', {}, true);
          }}
        />
      </Screen>
    );
  if (id === 'verify')
    return (
      <Screen>
        <Gap size={31} />
        <AuthHeading title="Xác thực" kind="verify" />
        <Gap size={48} />
        <View style={{ gap: 16, paddingHorizontal: 4 }}>
          <View style={{ gap: 4, alignItems: 'center' }}>
            <T center size={14} style={{ maxWidth: 320, lineHeight: 18, color: authColors.text }}>
              {mode === 'reset'
                ? 'Vui lòng nhập mã xác thực được gửi đến email của bạn.'
                : 'Vui lòng nhập mã xác thực được gửi đến số điện thoại/email của bạn.'}
            </T>
            <T bold size={14} style={{ lineHeight: 22, color: authColors.text }}>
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
              <T size={14} style={{ lineHeight: 18, color: authColors.text }}>
                {sent ? 'Đã gửi lại mã' : 'Gửi lại mã'}
              </T>
            </Pressable>
            <T size={14} style={{ lineHeight: 18, color: authColors.text }}>
              00:59
            </T>
          </Row>
        </View>
        <Gap size={48} />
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
            go(mode === 'reset' ? 'reset-password' : 'signup-success', {}, true);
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
      required={register}
      tone="auth"
      spacing={16}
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
      required={register}
      tone="auth"
      spacing={register ? 16 : 4}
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
  // Figma "Đăng ký" (1048:9583): header, five fields 16 apart, agreement 8 under the last,
  // then the button 24 below.
  if (register)
    return (
      <Screen footer={<AuthSwitch register />}>
        <Gap size={31} />
        <AuthHeading title="Đăng ký" kind="register" />
        <Gap size={20} />
        <Field
          label="Số điện thoại"
          tone="auth"
          spacing={16}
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
          spacing={16}
          autoComplete="name"
        />
        {passwordField}
        <Field
          label="Xác nhận mật khẩu"
          required
          tone="auth"
          spacing={8}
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
            <T size={12} style={{ flex: 1, lineHeight: 18, color: authColors.text }}>
              Đồng ý với{' '}
              <T size={12} style={agreementLink}>
                Điều khoản sử dụng
              </T>{' '}
              và{' '}
              <T size={12} style={agreementLink}>
                Chính sách bảo mật
              </T>
            </T>
          </Row>
        </Pressable>
        <Gap size={24} />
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
      <Row style={{ justifyContent: 'flex-end', marginBottom: 16 }}>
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
      <View style={{ gap: 8 }}>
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

// Figma "Chọn mascot" (1987:8904) and "Xem trước mascot" (1993:7176): four mascot cards in a
// 2×2 grid, each on its own coloured blob. Before a pick, a grey face and a hint sit above
// the grid; after it, a 224px preview of the chosen mascot, and its card turns white with a
// Border/medium outline and a blue check.
const mascotBlobs = [
  {
    color: '#FFE1DF',
    box: '0 0 113.623 51.6467',
    d: 'M75.3901 6.41997C90.6828 -3.40209 113.623 -2.58234 113.623 23.4921C113.623 49.5665 94.4101 53.5243 74.8337 48.5536C55.2572 43.583 42.4731 52.4421 30.9416 51.5882C19.4101 50.7343 -1.82437 46.6719 0.125562 20.5646C2.0755 -5.54272 30.7526 -1.39483 44.0413 4.09851C57.33 9.59186 60.0974 16.242 75.3901 6.41997Z',
  },
  {
    color: '#FFEAC5',
    box: '0 0 108.458 46.482',
    d: 'M35.8919 4.32202C21.2431 -4.35396 -1.78347 4.51254 0.109776 26.5305C2.79303 57.7363 32.398 41.1662 40.7086 41.1662C55.2422 41.1662 53.8632 46.482 86.4907 46.482C100.336 46.482 110.842 34.1336 107.988 16.8162C105.133 -0.501171 78.6501 -2.58092 65.9209 2.27144C53.1917 7.12379 50.5408 12.998 35.8919 4.32202Z',
  },
  {
    color: '#96DFFF',
    box: '0 0 108.458 51.6467',
    flip: true,
    d: 'M71.9229 6.56497C86.5366 -2.82425 108.458 -5.76604 108.458 22.8847C108.458 51.5355 82.6852 54.4942 63.978 49.7427C45.2707 44.9911 35.2509 52.644 20.2863 51.5354C5.32172 50.4269 0.000289394 40.0656 2.14607e-09 20.0863C-0.000289389 0.106904 29.2673 -0.905447 41.9659 4.34581C54.6646 9.59707 57.3091 15.9542 71.9229 6.56497Z',
  },
  {
    color: '#C8BCFF',
    box: '0 0 103.293 46.482',
    flip: true,
    d: 'M34.1271 4.28177C20.1985 -4.31341 -1.69577 4.47051 0.104378 26.2834C2.6557 57.1985 28.5979 41.3486 36.5001 41.3486C51.6538 41.3486 59.4019 50.9784 85.8942 43.8594C99.0112 40.3345 105.392 33.8157 102.678 16.6596C99.964 -0.496503 74.7829 -2.55688 62.6796 2.25028C50.5763 7.05745 48.0557 12.877 34.1271 4.28177Z',
  },
];
function MascotOnBlob({ index, size }: { index: number; size: number }) {
  const blob = mascotBlobs[index];
  return (
    <View style={{ width: size, height: size }}>
      {/* The blob fills the lower 42% (Figma inset 58.33% 4–6% 0). */}
      <Svg
        viewBox={blob.box}
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          left: size * 0.05,
          right: size * 0.05,
          top: size * 0.5833,
          bottom: 0,
          transform: blob.flip ? [{ scaleX: -1 }] : undefined,
        }}
      >
        <Path d={blob.d} fill={blob.color} />
      </Svg>
      <Image
        source={skillGroups[index].mascot}
        resizeMode="contain"
        style={{
          position: 'absolute',
          left: size * 0.02,
          top: 0,
          width: size * 0.96,
          height: size * 0.92,
        }}
      />
    </View>
  );
}
function ChooseMascot() {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <Screen
      title="Chọn nhân vật của bạn"
      onBack={() => go('signup-success', {}, true)}
      footer={
        <Button label="Lưu" disabled={picked === null} onPress={() => go('login', {}, true)} />
      }
    >
      <View style={{ alignItems: 'center', gap: 12, paddingTop: 12 }}>
        <View style={{ height: 252, alignItems: 'center', justifyContent: 'center' }}>
          {picked === null ? (
            <View style={{ alignItems: 'center', gap: 16 }}>
              <Svg width={40} height={40} viewBox="0 0 40 40">
                <Circle cx={20} cy={20} r={20} fill={colors.neutral[300]} />
                <Circle cx={14} cy={16} r={2.4} fill={colors.neutral[50]} />
                <Circle cx={26} cy={16} r={2.4} fill={colors.neutral[50]} />
                <Path d="M12.5 23h15s0 6.5-7.5 6.5S12.5 23 12.5 23z" fill={colors.neutral[50]} />
              </Svg>
              <T center size={16} style={{ lineHeight: 24, color: colors.neutral[400] }}>
                {'Chọn nhân vật bạn yêu thích\nđể đồng hành'}
              </T>
            </View>
          ) : (
            <MascotOnBlob index={picked} size={224} />
          )}
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 12,
            width: 318,
            justifyContent: 'center',
          }}
        >
          {skillGroups.map((group, i) => {
            const on = picked === i;
            return (
              <Pressable
                key={group.name}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`Mascot ${group.name}`}
                onPress={() => setPicked(i)}
                style={{
                  width: 153,
                  height: 150,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 7,
                  borderWidth: 1,
                  borderColor: on ? colors.primary[600] : colors.primary[200],
                  backgroundColor: on ? colors.neutral[50] : 'transparent',
                }}
              >
                <MascotOnBlob index={i} size={124} />
                {on && (
                  <View
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 9,
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: colors.primary[500],
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name="check" size={14} color={colors.neutral[50]} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
