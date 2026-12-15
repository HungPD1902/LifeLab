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
import { MascotGrid } from '../components/mascot-grid';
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
        {/* Figma Body/B16: Quicksand Medium 16/24, Primary/800, 288 wide, centred. */}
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
      <T size={16} style={{ color: authColors.text }}>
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
        <T size={14} style={{ lineHeight: 22, color: authColors.link }}>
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
  const [age, setAge] = useState('');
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
  // Figma "Đặt lại mật khẩu" (1947:8953): the new password twice (with the eye), 20 apart,
  // then "Lưu mật khẩu mới" 20 below. The demo account keeps its password; this only checks the
  // two match and goes back to the login.
  if (id === 'reset-password')
    return (
      <Screen title="Đặt lại mật khẩu" onBack={() => go('login', {}, true)}>
        <Field
          label="Mật khẩu mới"
          tone="auth"
          spacing={20}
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
          spacing={loginError ? 8 : 20}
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
        <Gap size={28} />
        <AuthHeading title="Xác thực" kind="verify" />
        <Gap size={48} />
        <View style={{ gap: 16, paddingHorizontal: 4 }}>
          <View style={{ gap: 4, alignItems: 'center' }}>
            <T center size={14} style={{ maxWidth: 320, lineHeight: 18, color: authColors.text }}>
              {mode === 'reset'
                ? 'Vui lòng nhập mã xác thực được gửi đến email của bạn.'
                : 'Vui lòng nhập mã xác thực được gửi đến số điện thoại/email của bạn.'}
            </T>
            <T size={14} style={{ lineHeight: 22, color: authColors.text }}>
              {mode === 'reset' ? demo.email : maskContact(demo.registrationPhone)}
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
      // One field takes either an email or a phone number.
      const contact = email.trim();
      demo.setEmail(contact.includes('@') ? contact : DEMO_ACCOUNT.email);
      demo.setRegistrationPhone(contact);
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
      label="Email /Số điện thoại"
      required
      tone="auth"
      spacing={16}
      accessibilityLabel="Email"
      placeholder="Nhập email/số điện thoại"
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
        <Gap size={4} />
        <AuthHeading title="Đăng ký" kind="register" />
        <Gap size={20} />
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
        <Field
          label="Độ tuổi"
          tone="auth"
          placeholder="Nhập số tuổi"
          keyboardType="number-pad"
          maxLength={2}
          value={age}
          onChangeText={(value) => setAge(value.replace(/\D/g, ''))}
          spacing={16}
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
          <T size={14} style={{ lineHeight: 22, color: authColors.link }}>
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
/** "0912345678" → "******5678"; "an@mail.com" → "******@mail.com". */
function maskContact(value: string) {
  if (value.includes('@')) return `******${value.slice(value.indexOf('@'))}`;
  const digits = value.replace(/\D/g, '');
  if (!digits.length) return '******';
  const visibleCount = Math.min(4, digits.length - 1);
  return (
    '*'.repeat(digits.length - visibleCount) + (visibleCount ? digits.slice(-visibleCount) : '')
  );
}

// Figma "Chọn mascot" (1987:8904) and "Xem trước mascot" (1993:7176): before a pick, a grey face
// and a hint sit above the four mascots; after it, a 224px preview of the chosen one.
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
      <View style={{ alignItems: 'center', gap: 12 }}>
        <View style={{ height: 252, alignItems: 'center', paddingTop: picked === null ? 65 : 14 }}>
          {picked === null ? (
            <View style={{ alignItems: 'center', gap: 12 }}>
              {/* Figma "mascot" (1993:7250), 47×47. */}
              <Svg width={47} height={47} viewBox="0 0 47 47">
                <Circle cx={23.5} cy={23.5} r={19.1} fill={colors.neutral[200]} />
                <Circle cx={16.65} cy={18.6} r={2.45} fill={colors.primary[50]} />
                <Circle cx={30.35} cy={18.6} r={2.45} fill={colors.primary[50]} />
                <Path
                  d="M17.625 27.4167H29.375C29.375 27.4167 29.375 33.2917 23.5 33.2917C17.625 33.2917 17.625 27.4167 17.625 27.4167Z"
                  fill={colors.primary[50]}
                  stroke={colors.primary[50]}
                  strokeWidth={2.9375}
                  strokeLinejoin="round"
                />
              </Svg>
              <T center size={16} style={{ lineHeight: 24, color: colors.neutral[300] }}>
                {'Chọn nhân vật bạn yêu thích\nđể đồng hành'}
              </T>
            </View>
          ) : (
            <Image source={skillGroups[picked].mascot} style={{ width: 224, height: 224 }} />
          )}
        </View>
        <MascotGrid picked={picked} onPick={setPicked} />
      </View>
    </Screen>
  );
}
