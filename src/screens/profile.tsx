import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useLocalSearchParams } from 'expo-router';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chips,
  Dialog,
  Field,
  Gap,
  Icon,
  IconButton,
  MenuRow,
  MenuGroup,
  Toggle,
  Notice,
  Progress,
  Row,
  Screen,
  TabSegments,
  S,
  T,
} from '../components/ui';
import {
  ItemDetailCard,
  MascotEvolutionRow,
  RankingContent,
  skillGroups,
} from '../components/content';
import { categories, items } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo } from '../state/demo';
import { bookArt, fireArt, mascotArt, starArt } from '../components/figma-art';
import { usePalette } from '../design-system/theme';
import { colors, figma } from '../design-system/tokens';

export function ProfileScreen() {
  const demo = useDemo();
  const { name, fresh, earned } = demo;
  const [logout, setLogout] = useState(false);
  // Figma final "Profile" (1002:5835): "Tài khoản" header, name card, "Thành tích học tập"
  // stats and separate menu rows ("card 2" shadow). Opened from the home avatar.
  const rows: { icon?: string; art?: string; label: string; target: ScreenId }[] = [
    { art: mascotArt, label: 'Mascot của tôi', target: 'mascot' },
    { icon: 'rank', label: 'Bảng xếp hạng', target: 'ranking' },
    { icon: 'fire', label: 'Chuỗi ngày học', target: 'streak' },
    { icon: 'setting', label: 'Cài đặt', target: 'settings' },
  ];
  // Figma's last row is "Đăng xuất" (moved here from Cài đặt).
  return (
    <Screen title="Tài khoản" onBack={() => back('home')}>
      <View style={{ gap: 16 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chỉnh sửa hồ sơ"
          onPress={() => go('profile-edit')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            padding: 8,
            borderRadius: 8,
            backgroundColor: '#fff',
            ...figma.cardShadow,
          }}
        >
          <Image
            source={require('../../assets/figma/profile-avatar-mascot.png')}
            style={{ width: 48, height: 48 }}
          />
          <Row style={{ gap: 6 }}>
            <T bold size={20} style={{ lineHeight: 28 }}>
              {name}
            </T>
            <Icon name="edit" size={24} />
          </Row>
        </Pressable>
        <View style={{ gap: 4 }}>
          <T bold size={19} style={{ lineHeight: 28 }}>
            Thành tích học tập
          </T>
          <Row
            style={{
              padding: 16,
              gap: 8,
              borderRadius: 16,
              backgroundColor: '#fff',
              borderWidth: 1,
              borderColor: colors.primary[200],
              ...figma.cardShadow,
            }}
          >
            {[
              // A brand-new learner (first login of the session) has not learnt anything yet.
              {
                art: starArt,
                value: String((fresh ? 0 : 245) + earned.stars),
                unit: '',
                label: 'Sao',
                target: 'ranking',
              },
              {
                art: fireArt,
                value: fresh ? '0' : '7',
                unit: 'ngày',
                label: 'Học liên tiếp',
                target: 'streak',
              },
              {
                art: bookArt,
                value: fresh ? '0/12' : '8/12',
                unit: '',
                label: 'Kỹ năng',
                target: 'skills',
              },
            ].map((stat, i) => (
              <Row key={stat.label} style={{ flex: 1, gap: 8 }}>
                {i > 0 && (
                  <View style={{ width: 1, height: 60, backgroundColor: colors.primary[200] }} />
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={stat.label}
                  onPress={() => go(stat.target as ScreenId)}
                  style={{ flex: 1, alignItems: 'center', gap: 4 }}
                >
                  {/* Figma: a 32px game icon over a Bold 16/24 value, no caption. */}
                  <SvgXml xml={stat.art} width={32} height={32} />
                  <T bold size={16} style={{ lineHeight: 24 }}>
                    {stat.unit ? `${stat.value} ${stat.unit}` : stat.value}
                  </T>
                </Pressable>
              </Row>
            ))}
          </Row>
        </View>
        <View style={{ gap: 4 }}>
          {rows.map((row) => (
            <Pressable
              key={row.label}
              accessibilityRole="button"
              accessibilityLabel={row.label}
              onPress={() => go(row.target)}
              style={({ pressed }) => [
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  padding: 8,
                  borderRadius: 8,
                  backgroundColor: '#fff',
                  ...figma.card2Shadow,
                },
                pressed && { opacity: 0.85 },
              ]}
            >
              <View
                style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
              >
                {row.art ? (
                  <SvgXml xml={row.art} width={24} height={24} />
                ) : (
                  <Icon name={row.icon ?? 'setting'} size={24} color={colors.primary[900]} />
                )}
              </View>
              <T
                size={16}
                style={{ flex: 1, lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}
              >
                {row.label}
              </T>
              <Icon name="chevron-right" size={20} color={colors.primary[900]} />
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đăng xuất"
            onPress={() => setLogout(true)}
            style={({ pressed }) => [
              {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#fff',
                ...figma.card2Shadow,
              },
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="log-out" size={24} color={colors.primary[900]} />
            </View>
            <T
              size={16}
              style={{ flex: 1, lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}
            >
              Đăng xuất
            </T>
          </Pressable>
        </View>
      </View>
      <Dialog
        visible={logout}
        title="Đăng xuất?"
        description="Bạn sẽ quay lại màn đăng nhập."
        onClose={() => setLogout(false)}
      >
        <Button
          label="Đăng xuất"
          onPress={() => {
            demo.reset();
            go('login', {}, true);
          }}
        />
        <Button label="Hủy" variant="outline" onPress={() => setLogout(false)} />
      </Dialog>
    </Screen>
  );
}
export function ProfileDetailScreen({ id }: { id: ScreenId }) {
  if (id === 'profile-edit') return <EditProfile />;
  if (id === 'settings') return <Settings />;
  if (id === 'streak') return <Streak />;
  if (id === 'ranking') return <Ranking />;
  if (id === 'collection' || id === 'item-detail')
    return <Collection detail={id === 'item-detail'} />;
  return <Mascot detail={id === 'mascot-detail'} />;
}
function EditProfile() {
  const demo = useDemo();
  const [name, setName] = useState(demo.name);
  const [email, setEmail] = useState(demo.email);
  const [phone, setPhone] = useState(demo.registrationPhone || '0123456789');
  const [photo, setPhoto] = useState(false);
  const [initials, setInitials] = useState(false);
  const [error, setError] = useState('');
  return (
    <Screen
      title="Chỉnh sửa hồ sơ"
      onBack={() => back('profile')}
      footer={
        <Button
          label="Lưu thay đổi"
          onPress={() => {
            if (!name.trim()) {
              setError('Vui lòng nhập họ và tên.');
              return;
            }
            demo.setName(name.trim());
            demo.setEmail(email);
            demo.setRegistrationPhone(phone);
            go('profile', {}, true);
          }}
        />
      }
    >
      {/* Figma "Chỉnh sửa" (1002:5870): the purple mascot avatar with a camera badge,
          then three Bold-16-labelled inputs 16 apart. */}
      <Gap size={20} />
      <View style={{ alignItems: 'center' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Thay đổi ảnh"
          onPress={() => setPhoto(true)}
          style={{ width: 100, height: 100 }}
        >
          {initials ? (
            <Avatar size={100} name={name} />
          ) : (
            <Image
              source={require('../../assets/figma/rank-avatar-2.png')}
              style={{ width: 100, height: 100 }}
            />
          )}
          <View
            style={{
              position: 'absolute',
              left: 72,
              bottom: 0,
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: colors.primary[300],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="camera" size={16} color={colors.primary[600]} />
          </View>
        </Pressable>
      </View>
      <Gap size={16} />
      <Field
        tone="auth"
        spacing={16}
        label="Họ và tên"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError('');
        }}
      />
      {error ? <T size={12}>{error}</T> : null}
      <Field
        tone="auth"
        spacing={16}
        label="Số điện thoại"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <Field
        tone="auth"
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Dialog
        visible={photo}
        title="Ảnh đại diện"
        description="Chọn kiểu ảnh đại diện cho giao diện mẫu."
        onClose={() => setPhoto(false)}
      >
        <Row style={{ justifyContent: 'space-evenly' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ảnh người dùng"
            onPress={() => {
              setInitials(false);
              setPhoto(false);
            }}
          >
            <Avatar size={70} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ảnh chữ viết tắt"
            onPress={() => {
              setInitials(true);
              setPhoto(false);
            }}
          >
            <Avatar size={70} name={name} />
          </Pressable>
        </Row>
      </Dialog>
    </Screen>
  );
}
function Settings() {
  const demo = useDemo();
  const [sound, setSound] = useState(false);
  const [reminder, setReminder] = useState(true);
  const [info, setInfo] = useState<{ title: string; description: string } | null>(null);
  return (
    <Screen title="Cài đặt" onBack={() => back('profile')}>
      {/* Figma "Cài đặt" (1002:6055): titled cards 12 apart; "Đăng xuất" lives on Profile. */}
      <View style={{ gap: 12 }}>
        <MenuGroup title="Tài khoản">
          <MenuRow icon="edit" label="Chỉnh sửa hồ sơ" onPress={() => go('profile-edit')} />
          <MenuRow icon="lock" label="Đổi mật khẩu" onPress={() => go('forgot-password')} />
        </MenuGroup>
        <MenuGroup title="Thông báo">
          <MenuRow icon="task" label="Thông báo nhiệm vụ">
            <Toggle
              label="Thông báo"
              value={demo.notifications}
              onValueChange={demo.setNotifications}
            />
          </MenuRow>
          <MenuRow icon="clock" label="Nhắc nhở học tập">
            <Toggle label="Nhắc nhở học tập" value={reminder} onValueChange={setReminder} />
          </MenuRow>
        </MenuGroup>
        <MenuGroup title="Ứng dụng">
          <MenuRow
            icon="language"
            label="Ngôn ngữ"
            detail="Tiếng việt"
            onPress={() =>
              setInfo({ title: 'Ngôn ngữ', description: 'Ngôn ngữ hiện tại là tiếng Việt.' })
            }
          />
          <MenuRow icon="volume-2" label="Âm thanh">
            <Toggle label="Âm thanh" value={sound} onValueChange={setSound} />
          </MenuRow>
          <MenuRow
            icon="sun"
            label="Giao diện"
            detail="Sáng"
            onPress={() =>
              setInfo({ title: 'Giao diện', description: 'Ứng dụng đang dùng giao diện sáng.' })
            }
          />
        </MenuGroup>
        <MenuGroup title="Tài khoản">
          <MenuRow
            icon="help-circle"
            label="Trợ giúp"
            onPress={() =>
              setInfo({
                title: 'Trợ giúp',
                description:
                  'Dùng 4 tab bên dưới để xem các nhóm màn hình. Các nút trong mỗi màn sẽ đưa bạn qua những bước tương ứng.',
              })
            }
          />
          <MenuRow
            icon="message-circle"
            label="Liên hệ"
            onPress={() =>
              setInfo({
                title: 'Liên hệ',
                description: 'Kênh liên hệ sẽ được bổ sung ở giai đoạn triển khai.',
              })
            }
          />
          <MenuRow
            icon="info"
            label="Về LifeLab"
            onPress={() =>
              setInfo({
                title: 'Về LifeLab',
                description: 'LifeLab 1.0.0 — ứng dụng học kỹ năng sống cùng Mascot.',
              })
            }
          />
        </MenuGroup>
      </View>
      <Notice
        visible={!!info}
        title={info?.title || ''}
        description={info?.description || ''}
        onClose={() => setInfo(null)}
      />
    </Screen>
  );
}
function Streak() {
  // Figma "Streak" (1002:5886): "🔥 7 ngày", the month with learned days as Primary/800
  // discs (today Primary/400 with a light ring), then the three-stat strip.
  const learned = [4, 9, 12, 13, 14, 15, 16, 17];
  const today = 18;
  const cells: (number | null)[] = [
    null,
    null,
    null,
    ...Array.from({ length: 31 }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const card = {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary[200],
    backgroundColor: colors.neutral[50],
  } as const;
  return (
    <Screen title="Chuỗi ngày học" onBack={() => back('profile')}>
      <View style={{ gap: 12 }}>
        <Row style={{ gap: 4, justifyContent: 'center', paddingVertical: 12 }}>
          <SvgXml xml={fireArt} width={29} height={29} />
          <T bold size={24} style={{ lineHeight: 32 }}>
            7 ngày
          </T>
        </Row>
        <View style={[card, figma.cardShadow, { padding: 14, gap: 10 }]}>
          <T bold size={16} style={{ lineHeight: 24 }}>
            Tháng 10, 2026
          </T>
          <Row between>
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
              <T key={d} center size={12} style={{ width: 30, lineHeight: 18, fontWeight: '600' }}>
                {d}
              </T>
            ))}
          </Row>
          <View style={{ gap: 8 }}>
            {weeks.map((week, w) => (
              <Row between key={w}>
                {week.map((day, i) => {
                  const done = day !== null && learned.includes(day);
                  const isToday = day === today;
                  return (
                    <View
                      key={i}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 15,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: isToday
                          ? colors.primary[400]
                          : done
                            ? colors.primary[800]
                            : 'transparent',
                        borderWidth: isToday ? 2 : 0,
                        borderColor: colors.primary[200],
                      }}
                    >
                      {day !== null && (
                        <T
                          size={14}
                          style={{
                            lineHeight: 18,
                            fontWeight: '700',
                            color: done || isToday ? '#FFFFFF' : colors.primary[800],
                          }}
                        >
                          {day}
                        </T>
                      )}
                    </View>
                  );
                })}
              </Row>
            ))}
          </View>
        </View>
        <Row style={[card, { paddingVertical: 8, gap: 0 }]}>
          {[
            ['7 ngày', 'Chuỗi hiện tại'],
            ['14 ngày', 'Chuỗi dài nhất'],
            ['31 ngày', 'Số ngày học'],
          ].map(([value, label], i) => (
            <View
              key={label}
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 5,
                paddingVertical: 8,
                borderRightWidth: i < 2 ? 1 : 0,
                borderRightColor: colors.primary[200],
              }}
            >
              <T size={18} style={{ lineHeight: 26, fontWeight: '600' }}>
                {value}
              </T>
              <T center size={12} style={{ lineHeight: 18 }}>
                {label}
              </T>
            </View>
          ))}
        </Row>
      </View>
    </Screen>
  );
}
function Ranking() {
  const [range, setRange] = useState('Tuần này');
  return (
    <Screen title="Bảng xếp hạng" onBack={() => back('profile')}>
      <TabSegments
        options={['Tuần này', 'Tháng này', 'Tất cả']}
        value={range}
        onChange={setRange}
      />
      <RankingContent />
    </Screen>
  );
}
function Collection({ detail }: { detail: boolean }) {
  const { equipped, setEquipped } = useDemo();
  const { item: itemName } = useLocalSearchParams<{ item?: string }>();
  const [filter, setFilter] = useState('Tất cả');
  const item = items.find((i) => i.name === itemName) || items[2];
  const palette = usePalette();
  return (
    <Screen title="Bộ sưu tập" onBack={() => back('profile')}>
      <Chips
        options={['Tất cả', 'Trang phục', 'Phụ kiện', 'Đồ dùng']}
        value={filter}
        onChange={setFilter}
      />
      <Gap size={12} />
      <View style={S.grid}>
        {items
          .filter(
            (i) =>
              filter === 'Tất cả' ||
              (i.name.includes('Trang phục')
                ? 'Trang phục'
                : i.name.includes('Ba lô')
                  ? 'Đồ dùng'
                  : 'Phụ kiện') === filter,
          )
          .map((i) => (
            <Card
              key={i.name}
              style={{ width: '48%', flexGrow: 1, padding: 10, gap: 4, minHeight: 240 }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Xem ${i.name}`}
                onPress={() => go('item-detail', { item: i.name })}
              >
                <View
                  style={{
                    height: 108,
                    borderRadius: 8,
                    backgroundColor: i.unlocked ? colors.primary[200] : colors.neutral[300],
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                ></View>
              </Pressable>
              <T bold size={13}>
                {i.name}
              </T>
              <Row>
                <Icon
                  name={categories.find((c) => c.name === i.category)?.icon || 'shield'}
                  size={13}
                  color={palette.strong}
                />
                <T muted size={11}>
                  {i.category}
                </T>
              </Row>
              <Badge>
                {equipped === i.name ? 'Đang sử dụng' : i.unlocked ? 'Đã mở khóa' : 'Chưa mở khóa'}
              </Badge>
              {i.unlocked && equipped !== i.name ? (
                <Button label="Trang bị" small onPress={() => setEquipped(i.name)} />
              ) : (
                <View style={{ height: 34 }} />
              )}
            </Card>
          ))}
      </View>
      <Dialog visible={detail} title="" onClose={() => back('collection')}>
        <ItemDetailCard
          title={item.name}
          category={item.category}
          description={
            item.unlocked
              ? 'Vật phẩm đã được mở khóa trong bộ sưu tập.'
              : 'Mở khóa khi hoàn thành kỹ năng Nấu ăn.'
          }
          status={equipped === item.name ? 'equipped' : item.unlocked ? 'unlocked' : 'locked'}
          onAction={() => {
            if (item.unlocked) {
              setEquipped(item.name);
              go('collection', {}, true);
            } else go('skill-detail', { title: 'Nấu ăn cơ bản' });
          }}
        />
        <Button label="Đóng" variant="outline" onPress={() => back('collection')} />
      </Dialog>
    </Screen>
  );
}
const mascotArtwork = [
  skillGroups[1].mascot,
  require('../../assets/figma/mascot-baby-an-toan.png'),
  skillGroups[2].mascot,
  skillGroups[3].mascot,
];
function Mascot({ detail }: { detail: boolean }) {
  const { equipped, setEquipped, earned } = useDemo();
  const { mascot } = useLocalSearchParams<{ mascot?: string }>();
  const initial = Number(mascot);
  const [selected, setSelected] = useState(
    mascot !== undefined && Number.isInteger(initial) && initial >= 0 && initial < 4 ? initial : 1,
  );
  const [notice, setNotice] = useState(false);
  const names = ['Tự lập', 'An toàn', 'Sức khoẻ', 'Xã hội'];
  // The sample progress, plus the pieces earned in the fire-safety games for "An toàn".
  const pieces = Math.min(100, 70 + (selected === 1 ? earned.pieces : 0));
  const stage = pieces >= 100 ? 3 : 2;
  return (
    <Screen
      title={detail ? names[selected] : 'Mascot'}
      onBack={() => back(detail ? 'mascot' : 'profile')}
      footer={
        detail ? (
          <Button
            label="Lưu thay đổi"
            onPress={() => go('mascot', { mascot: String(selected) }, true)}
          />
        ) : undefined
      }
    >
      {/* Figma final "Mascot" (1002:6084): 184px mascot between 28px arrows, dots,
          18/26 name, 70/100 progress, a divider and "Tiến trình phát triển". */}
      <View style={{ gap: 8, paddingTop: 16 }}>
        <Row between style={{ paddingHorizontal: 8 }}>
          <IconButton
            name="chevron-left"
            label="Mascot trước"
            onPress={() => setSelected((selected + 3) % 4)}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Chi tiết mascot"
            onPress={() => !detail && go('mascot-detail', { mascot: String(selected) })}
          >
            <Image source={mascotArtwork[selected]} style={{ width: 184, height: 184 }} />
          </Pressable>
          <IconButton
            name="chevron-right"
            label="Mascot tiếp theo"
            onPress={() => setSelected((selected + 1) % 4)}
          />
        </Row>
        <>
          <Row style={{ justifyContent: 'center', gap: 6 }}>
            {names.map((name, i) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={name}
                onPress={() => setSelected(i)}
                style={{
                  width: i === selected ? 18 : 6,
                  height: 6,
                  borderRadius: 100,
                  backgroundColor: selected === i ? colors.primary[700] : colors.primary[300],
                }}
              />
            ))}
          </Row>
          <View>
            <T center bold size={24} style={{ lineHeight: 32, color: colors.primary[800] }}>
              {names[selected]}
            </T>
            <T
              num={600}
              size={14}
              style={{ textAlign: 'right', lineHeight: 18, color: colors.primary[800] }}
            >
              {pieces}/100
            </T>
            <Progress value={pieces} height={6} />
          </View>
        </>
      </View>
      {detail ? (
        <Gap size={20} />
      ) : (
        <View style={{ height: 1, backgroundColor: colors.primary[200], marginVertical: 16 }} />
      )}
      {detail ? (
        <>
          {/* Figma "Mascot detail" (1002:6108): unlocked items in two columns. The
              equipped card is white with a Primary/700 outline and a dark "Đã trang bị"
              chip; the others are Primary/50 with a "Trang bị" button. */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {items
              .filter((i) => i.unlocked)
              .map((i) => {
                const on = equipped === i.name;
                return (
                  <View
                    key={i.name}
                    style={{
                      width: '48.5%',
                      gap: 8,
                      padding: 12,
                      borderRadius: 8,
                      borderWidth: on ? 2 : 1,
                      borderColor: on ? colors.primary[700] : colors.primary[200],
                      backgroundColor: on ? '#fff' : colors.primary[50],
                      ...figma.cardShadow,
                    }}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={i.name}
                      onPress={() => go('item-detail', { item: i.name })}
                      style={{ gap: 8 }}
                    >
                      <View
                        style={{
                          height: 100,
                          borderRadius: 8,
                          backgroundColor: colors.primary[300],
                        }}
                      />
                      <T
                        size={14}
                        numberOfLines={1}
                        center={!on}
                        style={{ lineHeight: 22, fontWeight: '500' }}
                      >
                        {i.name}
                      </T>
                    </Pressable>
                    {on ? (
                      <View style={{ alignItems: 'flex-start' }}>
                        <Badge dark>Đã trang bị</Badge>
                      </View>
                    ) : (
                      <Button label="Trang bị" size="medium" onPress={() => setEquipped(i.name)} />
                    )}
                  </View>
                );
              })}
          </View>
        </>
      ) : (
        <>
          <T bold size={18} style={{ lineHeight: 26, marginBottom: 8 }}>
            Tiến trình phát triển
          </T>
          <MascotEvolutionRow
            currentStage={stage}
            pieces={pieces}
            onSelectStage={(picked) =>
              picked <= stage ? go('mascot-detail', { mascot: String(selected) }) : setNotice(true)
            }
          />
        </>
      )}
      <Notice
        visible={notice}
        title="Chưa mở khóa"
        description="Hoàn thành thêm bài học để nhận XP và mở khóa giai đoạn tiến hóa tiếp theo."
        onClose={() => setNotice(false)}
      />
    </Screen>
  );
}
