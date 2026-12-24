import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { router, useLocalSearchParams } from 'expo-router';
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
  PercentBar,
  Row,
  Screen,
  TabSegments,
  S,
  T,
} from '../components/ui';
import { ItemDetailCard, RankingContent } from '../components/content';
import { categories, items } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { mascotStage } from '../features/gamedoan/rewards';
import { useDemo } from '../state/demo';
import { bookArt, fireArt, starArt } from '../components/figma-art';
import { MascotGrid, mascotOrder, mascots } from '../components/mascot-grid';
import { usePalette } from '../design-system/theme';
import { colors, figma } from '../design-system/tokens';

export function ProfileScreen() {
  const demo = useDemo();
  const { name, fresh, earned } = demo;
  const [logout, setLogout] = useState(false);
  // Figma final "Profile" (1002:5835): "Tài khoản" header, name card, "Thành tích học tập"
  // stats and separate menu rows ("card 2" shadow). Opened from the home avatar.
  const rows: { icon: string; label: string; target: ScreenId }[] = [
    { icon: 'rank', label: 'Bảng xếp hạng', target: 'ranking' },
    { icon: 'fire', label: 'Chuỗi ngày học', target: 'streak' },
    { icon: 'setting', label: 'Cài đặt', target: 'settings' },
  ];
  // Figma's last row is "Đăng xuất" (moved here from Cài đặt).
  return (
    <Screen title="Tài khoản" onBack={() => back('home')}>
      <View style={{ gap: 12 }}>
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
            <Icon name="edit" size={24} color={colors.primary[800]} />
          </Row>
        </Pressable>
        {/* Figma "Mascot chính": the learner's mascot, 120, 20 from its neighbours. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mascot của tôi"
          onPress={() => {
            demo.setMascotDraft(null);
            go('mascot-detail');
          }}
          style={{ alignSelf: 'center', marginVertical: 8 }}
        >
          <Image source={mascots[demo.mascot].art} style={{ width: 120, height: 120 }} />
        </Pressable>
        <View style={{ gap: 4 }}>
          <T bold size={20}>
            Thành tích học tập
          </T>
          <Row
            style={{
              padding: 15,
              gap: 8,
              opacity: 0.8,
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
        <View style={{ gap: 8 }}>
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
                <Icon name={row.icon} size={24} color={colors.primary[800]} />
              </View>
              <T
                size={16}
                style={{ flex: 1, lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}
              >
                {row.label}
              </T>
              <Icon name="chevron-right" size={20} color={colors.primary[800]} />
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
              <Icon name="log-out" size={24} color={colors.primary[800]} />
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
          then three Bold-18-labelled inputs 16 apart. */}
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
              backgroundColor: colors.primary[100],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="camera" size={16} color={colors.primary[800]} />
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
      {/* Figma "Cài đặt" (1002:6055): titled cards 16 apart; "Đăng xuất" lives on Profile. */}
      <View style={{ gap: 16 }}>
        <MenuGroup title="Tài khoản">
          <MenuRow icon="edit" label="Chỉnh sửa hồ sơ" onPress={() => go('profile-edit')} />
          <MenuRow icon="lock" label="Đổi mật khẩu" onPress={() => go('forgot-password')} />
        </MenuGroup>
        <MenuGroup title="Thông báo">
          <MenuRow label="Thông báo nhiệm vụ">
            <Toggle
              label="Thông báo"
              value={demo.notifications}
              onValueChange={demo.setNotifications}
            />
          </MenuRow>
          <MenuRow label="Nhắc nhở học tập">
            <Toggle label="Nhắc nhở học tập" value={reminder} onValueChange={setReminder} />
          </MenuRow>
        </MenuGroup>
        <MenuGroup title="Ứng dụng">
          <MenuRow
            icon="language"
            label="Ngôn ngữ"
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
  // Figma "Chuỗi ngày học" (1002:5886): "🔥 7 ngày", the month with learned days as Primary/800
  // discs (today Primary/500 with a Primary/300 ring), then the three-stat strip.
  const [month, setMonth] = useState({ year: 2026, index: 9 });
  const changeMonth = (step: number) =>
    setMonth(({ year, index }) => {
      const next = new Date(year, index + step, 1);
      return { year: next.getFullYear(), index: next.getMonth() };
    });
  // The sample data only covers October 2026.
  const hasData = month.year === 2026 && month.index === 9;
  const learned = hasData ? [4, 9, 12, 13, 14, 15, 16, 17] : [];
  const today = hasData ? 18 : 0;
  // Weeks start on Monday.
  const offset = (new Date(month.year, month.index, 1).getDay() + 6) % 7;
  const length = new Date(month.year, month.index + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length }, (_, i) => i + 1),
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
      <View style={{ gap: 8 }}>
        <Row style={{ gap: 4, justifyContent: 'center', paddingVertical: 8 }}>
          <SvgXml xml={fireArt} width={29} height={29} />
          <T bold size={24} style={{ lineHeight: 32 }}>
            7 ngày
          </T>
        </Row>
        <View style={[card, figma.cardShadow, { padding: 13, gap: 10 }]}>
          <Row between>
            <T bold size={18} style={{ lineHeight: 24 }}>
              Tháng {month.index + 1}, {month.year}
            </T>
            <Row style={{ gap: 4 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tháng trước"
                hitSlop={{ top: 12, bottom: 12, left: 16, right: 2 }}
                onPress={() => changeMonth(-1)}
              >
                <Icon name="left" size={20} color={colors.primary[800]} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tháng sau"
                hitSlop={{ top: 12, bottom: 12, left: 2, right: 14 }}
                onPress={() => changeMonth(1)}
              >
                <Icon name="right" size={20} color={colors.primary[800]} />
              </Pressable>
            </Row>
          </Row>
          <Row between>
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
              <T key={d} bold center muted size={12} style={{ width: 30, lineHeight: 16 }}>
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
                          ? colors.primary[500]
                          : done
                            ? colors.primary[800]
                            : 'transparent',
                        borderWidth: isToday ? 2 : 0,
                        borderColor: colors.primary[300],
                      }}
                    >
                      {day !== null && (
                        <T
                          num={600}
                          size={14}
                          style={{
                            lineHeight: 18,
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
        <Row style={[card, { paddingVertical: 7, gap: 0 }]}>
          {[
            ['7 ngày', 'Chuỗi hiện tại'],
            ['14 ngày', 'Chuỗi dài nhất'],
            ['31 ngày', 'Số ngày học'],
          ].map(([value, label], i) => (
            <View
              key={label}
              style={{
                flex: 1,
                height: 62,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                borderRightWidth: i < 2 ? 1 : 0,
                borderRightColor: colors.primary[200],
              }}
            >
              <T bold size={18} style={{ lineHeight: 24 }}>
                {value}
              </T>
              <T center size={14} numberOfLines={1} style={{ lineHeight: 18 }}>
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
          .filter((i) => filter === 'Tất cả' || i.kind === filter)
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
                >
                  {i.art && (
                    <Image source={i.art} resizeMode="contain" style={{ width: 110, height: 92 }} />
                  )}
                </View>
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
          art={item.art}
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
// "Mascot" (`detail`) chooses the mascot; the shirt in its header opens the outfit page.
function Mascot({ detail }: { detail: boolean }) {
  const { equipped, setEquipped, earned, mascot, setMascot, mascotDraft, setMascotDraft } =
    useDemo();
  const selected = mascotDraft ?? mascot;
  const setSelected = setMascotDraft;
  // Pieces grow only their own group's mascot; the games so far are all "An toàn".
  const pieces = selected === 1 ? earned.pieces : 0;
  const { stage, target } = mascotStage(pieces);
  // The outfits drawn for this mascot; so far only "An toàn" has some.
  const outfits = items.filter((i) => i.unlocked && i.category === mascots[selected].name);
  const worn = detail ? undefined : outfits.find((i) => i.name === equipped)?.art;
  return (
    <Screen
      title={detail ? 'Mascot' : mascots[selected].name}
      onBack={() => back(detail ? 'profile' : 'mascot-detail')}
      right={
        detail && <IconButton name="shirt" label="Đổi trang phục" onPress={() => go('mascot')} />
      }
      footer={
        <Button
          label={detail ? 'Lưu' : 'Lưu thay đổi'}
          onPress={() => {
            setMascot(selected);
            router.dismissTo('/profile');
          }}
        />
      }
    >
      {/* Figma "Trang bị mascot" (1002:6108) and "Chọn mascot" (1:3834): the mascot
          between 28px arrows, dots, its name and a 20px bar of the pieces towards the next stage; then the items to equip,
          or the four mascots to choose from. */}
      <View style={{ gap: 8 }}>
        <Row between style={{ paddingHorizontal: 8 }}>
          <IconButton
            name="chevron-left"
            label="Mascot trước"
            color={colors.primary[800]}
            onPress={() => setSelected((selected + 3) % 4)}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đổi mascot"
            disabled={detail}
            onPress={() => back('mascot-detail')}
          >
            <Image
              source={worn ?? mascots[selected].art}
              resizeMode="contain"
              style={{ width: detail ? 196 : 212, height: detail ? 196 : 200 }}
            />
          </Pressable>
          <IconButton
            name="chevron-right"
            label="Mascot tiếp theo"
            color={colors.primary[800]}
            onPress={() => setSelected((selected + 1) % 4)}
          />
        </Row>
        <>
          <Row style={{ justifyContent: 'center', gap: 6 }}>
            {mascots.map(({ name }, i) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={name}
                onPress={() => setSelected(i)}
                style={{
                  width: i === selected ? 18 : 6,
                  height: 6,
                  borderRadius: 100,
                  backgroundColor: selected === i ? colors.primary[800] : colors.primary[300],
                }}
              />
            ))}
          </Row>
          <View style={{ gap: detail ? 4 : 0 }}>
            <T
              center
              size={detail ? 18 : 24}
              style={{ lineHeight: detail ? 26 : 32, fontWeight: '700' }}
            >
              {mascots[selected].name}
            </T>
            <PercentBar value={pieces} max={target} height={20} />
            {!detail && (
              <T center size={14} style={{ lineHeight: 22, marginTop: 4 }}>
                {pieces < target
                  ? `Giai đoạn ${stage} · Cần thêm ${target - pieces} mảnh để lên giai đoạn ${stage + 1}`
                  : `Giai đoạn ${stage} · Mascot đã lớn hết cỡ!`}
              </T>
            )}
          </View>
        </>
      </View>
      {detail ? (
        <>
          <View style={{ height: 1, backgroundColor: colors.primary[200], marginVertical: 16 }} />
          <MascotGrid
            picked={mascotOrder.indexOf(selected)}
            onPick={(i) => setSelected(mascotOrder[i])}
          />
        </>
      ) : (
        // Unlocked items, two side by side. The equipped card is white with a Border/medium
        // outline and a dark "Đã trang bị" chip; the others are Bgr/surface with a button.
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 24 }}>
          {outfits.map((i) => {
            const on = equipped === i.name;
            return (
              <View
                key={i.name}
                style={{
                  flexBasis: '40%',
                  flexGrow: 1,
                  gap: 8,
                  padding: on ? 10.5 : 15,
                  paddingTop: on ? 18.5 : 15,
                  borderRadius: 8,
                  borderWidth: on ? 1.5 : 1,
                  borderColor: on ? colors.primary[600] : colors.primary[200],
                  backgroundColor: on ? '#fff' : colors.primary[50],
                  ...(on ? figma.card2Shadow : figma.cardShadow),
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={i.name}
                  onPress={() => go('item-detail', { item: i.name })}
                  style={{ gap: 8 }}
                >
                  <View style={{ height: 100, alignItems: 'center', justifyContent: 'flex-end' }}>
                    <Image
                      source={i.art}
                      resizeMode="contain"
                      style={{ width: 100, height: i.name === 'Phao bơi' ? 76 : 96 }}
                    />
                  </View>
                  <T size={14} numberOfLines={2} style={{ lineHeight: 22, minHeight: 20 }}>
                    {i.name}
                  </T>
                </Pressable>
                {on ? (
                  <View style={{ alignItems: 'flex-start', marginTop: -4 }}>
                    <Badge dark>Đã trang bị</Badge>
                  </View>
                ) : (
                  <Button label="Trang bị" size="medium" onPress={() => setEquipped(i.name)} />
                )}
              </View>
            );
          })}
          {!outfits.length && (
            <T center size={14} style={{ flex: 1, lineHeight: 22 }}>
              Mascot này chưa có trang phục.
            </T>
          )}
        </View>
      )}
    </Screen>
  );
}
