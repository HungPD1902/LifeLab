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
  TextButton,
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
import { fireArt, mascotArt, starArt } from '../components/figma-art';
import { usePalette } from '../design-system/theme';
import { colors, figma } from '../design-system/tokens';

export function ProfileScreen() {
  const { name } = useDemo();
  // Figma final "Profile" (1002:5835): name card, "Thành tích học tập" stats and four
  // separate menu rows. No tab bar: the screen is opened from the home avatar.
  const rows: { icon?: string; art?: string; label: string; target: ScreenId }[] = [
    { art: mascotArt, label: 'Mascot của tôi', target: 'mascot' },
    { icon: 'rank', label: 'Bảng xếp hạng', target: 'ranking' },
    { icon: 'fire', label: 'Chuỗi ngày học', target: 'streak' },
    { icon: 'setting', label: 'Chỉnh sửa hồ sơ', target: 'settings' },
  ];
  return (
    <Screen>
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
            source={require('../../assets/figma/profile-avatar.png')}
            style={{ width: 49, height: 50, borderRadius: 25 }}
          />
          <Row style={{ gap: 6 }}>
            <T size={20} style={{ lineHeight: 28, fontWeight: '500' }}>
              {name}
            </T>
            <Icon name="edit" size={24} />
          </Row>
        </Pressable>
        <View style={{ gap: 4 }}>
          <T bold size={16}>
            Thành tích học tập
          </T>
          <Row
            style={{
              padding: 16,
              gap: 8,
              borderRadius: 16,
              backgroundColor: '#fff',
              borderWidth: 1,
              borderColor: colors.primary[300],
              ...figma.cardShadow,
            }}
          >
            {[
              { art: starArt, value: '245', unit: '', label: 'Sao', target: 'ranking' },
              { art: fireArt, value: '7', unit: 'ngày', label: 'Học liên tiếp', target: 'streak' },
              { icon: 'book', value: '8/12', unit: '', label: 'Kỹ năng', target: 'skills' },
            ].map((stat, i) => (
              <Row key={stat.label} style={{ flex: 1, gap: 8 }}>
                {i > 0 && (
                  <View style={{ width: 1, height: 60, backgroundColor: colors.primary[300] }} />
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={stat.label}
                  onPress={() => go(stat.target as ScreenId)}
                  style={{ flex: 1, alignItems: 'center', gap: 6 }}
                >
                  {stat.art ? (
                    <SvgXml xml={stat.art} width={i === 1 ? 27 : 24} height={i === 1 ? 27 : 24} />
                  ) : (
                    <Icon name={stat.icon ?? 'book'} size={24} />
                  )}
                  <Row style={{ gap: 4 }}>
                    <T num={600} size={stat.unit ? 22 : 20} style={{ lineHeight: 28 }}>
                      {stat.value}
                    </T>
                    {!!stat.unit && (
                      <T size={20} style={{ lineHeight: 28, fontWeight: '500' }}>
                        {stat.unit}
                      </T>
                    )}
                  </Row>
                  <T size={10} style={{ color: figma.muted, lineHeight: 16 }}>
                    {stat.label}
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
                  ...figma.cardShadow,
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
                  <Icon name={row.icon ?? 'setting'} size={24} color={colors.primary[800]} />
                )}
              </View>
              <T size={14} style={{ flex: 1, lineHeight: 21 }}>
                {row.label}
              </T>
              <Icon name="chevron-right" size={20} color={colors.primary[800]} />
            </Pressable>
          ))}
        </View>
      </View>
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
      <Gap size={10} />
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 100, height: 100, marginVertical: 10 }}>
          {initials ? (
            <Avatar size={100} name={name} />
          ) : (
            <View
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                borderWidth: 2,
                borderColor: colors.primary[500],
                backgroundColor: colors.primary[300],
              }}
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
              backgroundColor: colors.primary[400],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="camera" size={16} color={colors.primary[800]} />
          </View>
        </View>
        <TextButton label="Thay đổi ảnh" onPress={() => setPhoto(true)} />
      </View>
      <Gap size={6} />
      <Field
        label="Họ và tên"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError('');
        }}
      />
      {error && <T size={12}>{error}</T>}
      <Field label="Số điện thoại" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field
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
  const [logout, setLogout] = useState(false);
  const [info, setInfo] = useState<{ title: string; description: string } | null>(null);
  return (
    <Screen
      title="Cài đặt"
      onBack={() => back('profile')}
      footer={
        <MenuGroup danger>
          <MenuRow danger icon="log-out" label="Đăng xuất" onPress={() => setLogout(true)} />
        </MenuGroup>
      }
    >
      {/* Figma "Cài đặt": titled cards 12 apart; "Đăng xuất" pinned at the bottom in red. */}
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
  const learned = [2, 4, 7, 9];
  const missed = [1, 3, 5, 6, 8, 10, 11];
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
    borderColor: colors.primary[300],
    backgroundColor: colors.primary[100],
  } as const;
  // Figma "Streak": hero, month calendar, streak stats strip and a tip; 8 apart.
  return (
    <Screen title="Chuỗi ngày học" onBack={() => back('profile')}>
      <View style={{ gap: 8 }}>
        <View style={{ alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 16 }}>
          <Row style={{ gap: 4 }}>
            <SvgXml xml={fireArt} width={29} height={29} />
            <T bold size={24} style={{ lineHeight: 32 }}>
              7 ngày
            </T>
          </Row>
          <T size={14} style={{ color: figma.muted, lineHeight: 21 }}>
            Bạn đã học liên tục 7 ngày.
          </T>
        </View>
        <View style={[card, figma.cardShadow, { padding: 14, gap: 10 }]}>
          <Row between>
            <T bold size={16}>
              Tháng 10, 2026
            </T>
            <T size={10} style={{ color: figma.muted }}>
              Hôm nay: {today}
            </T>
          </Row>
          <Row between>
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
              <T key={d} bold center size={12} style={{ width: 30, color: figma.muted }}>
                {d}
              </T>
            ))}
          </Row>
          <View style={{ gap: 8 }}>
            {weeks.map((week, w) => (
              <Row between key={w}>
                {week.map((day, i) => {
                  const streak = day !== null && day >= 12 && day < today;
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
                          : streak
                            ? colors.primary[800]
                            : day && learned.includes(day)
                              ? colors.primary[300]
                              : 'transparent',
                        borderWidth: isToday ? 2 : day && missed.includes(day) ? 1 : 0,
                        borderStyle: isToday ? 'solid' : 'dashed',
                        borderColor: isToday ? colors.primary[300] : '#909090',
                      }}
                    >
                      {day !== null && (
                        <T
                          num={600}
                          size={14}
                          style={{
                            lineHeight: 18,
                            color:
                              streak || isToday
                                ? '#FFFFFF'
                                : day > today
                                  ? colors.neutral[500]
                                  : colors.primary[900],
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
          <Row between>
            {[
              ['Đã học', colors.primary[300], undefined],
              ['Chuỗi hiện tại', colors.primary[800], undefined],
              ['Bỏ lỡ', 'transparent', '#909090'],
            ].map(([label, bg, border]) => (
              <Row key={label} style={{ gap: 5 }}>
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: bg,
                    borderWidth: border ? 1 : 0,
                    borderStyle: 'dashed',
                    borderColor: border,
                  }}
                />
                <T size={10} style={{ color: figma.muted, lineHeight: 15 }}>
                  {label}
                </T>
              </Row>
            ))}
          </Row>
        </View>
        <Row style={[card, { paddingVertical: 8, gap: 0 }]}>
          {[
            ['7 ngày', 'Chuỗi hiện tại'],
            ['14 ngày', 'Chuỗi dài nhất'],
            ['31 ngày', 'Tổng số ngày học'],
          ].map(([value, label], i) => (
            <View
              key={label}
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 5,
                paddingVertical: 8,
                borderRightWidth: i < 2 ? 1 : 0,
                borderRightColor: colors.primary[300],
              }}
            >
              <T bold size={18}>
                {value}
              </T>
              <T center size={10} style={{ color: figma.muted, lineHeight: 15 }}>
                {label}
              </T>
            </View>
          ))}
        </Row>
        <Row
          style={{
            gap: 10,
            paddingVertical: 12,
            paddingHorizontal: 14,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.primary[300],
            backgroundColor: colors.primary[250],
          }}
        >
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              borderWidth: 1,
              borderColor: colors.primary[700],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <T bold size={12} style={{ color: colors.primary[700], lineHeight: 15 }}>
              i
            </T>
          </View>
          <T size={12} style={{ flex: 1, lineHeight: 18 }}>
            Hoàn thành ít nhất một hoạt động học tập mỗi ngày để duy trì chuỗi.
          </T>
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
                    backgroundColor: i.unlocked ? colors.primary[300] : colors.neutral[300],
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
  const { equipped, setEquipped } = useDemo();
  const { mascot } = useLocalSearchParams<{ mascot?: string }>();
  const initial = Number(mascot);
  const [selected, setSelected] = useState(
    mascot !== undefined && Number.isInteger(initial) && initial >= 0 && initial < 4 ? initial : 1,
  );
  const [tab, setTab] = useState('Tất cả');
  const [notice, setNotice] = useState(false);
  const names = ['Tự lập', 'An toàn', 'Sức khoẻ', 'Xã hội'];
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
          {!detail ? (
            <IconButton
              name="chevron-left"
              label="Mascot trước"
              onPress={() => setSelected((selected + 3) % 4)}
            />
          ) : (
            <View style={{ width: 28 }} />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Chi tiết mascot"
            onPress={() => !detail && go('mascot-detail', { mascot: String(selected) })}
          >
            <Image source={mascotArtwork[selected]} style={{ width: 184, height: 184 }} />
          </Pressable>
          {!detail ? (
            <IconButton
              name="chevron-right"
              label="Mascot tiếp theo"
              onPress={() => setSelected((selected + 1) % 4)}
            />
          ) : (
            <View style={{ width: 28 }} />
          )}
        </Row>
        {!detail && (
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
                    backgroundColor: selected === i ? colors.primary[800] : colors.primary[300],
                  }}
                />
              ))}
            </Row>
            <View>
              <T center bold size={18} style={{ lineHeight: 26 }}>
                {names[selected]}
              </T>
              <T
                num={600}
                size={14}
                style={{ textAlign: 'right', lineHeight: 18, color: colors.primary[600] }}
              >
                70/100
              </T>
              <Progress value={70} height={6} />
            </View>
          </>
        )}
      </View>
      <View
        style={{
          height: 1,
          backgroundColor: colors.primary[300],
          marginVertical: detail ? 24 : 16,
        }}
      />
      {detail ? (
        <>
          <View style={{ gap: 12 }}>
            <Chips
              options={['Tất cả', 'Trang phục', 'Phụ kiện', 'Đồ dùng']}
              value={tab}
              onChange={setTab}
            />
            {/* Figma final Card_Vật phẩm: 170x240, 100px thumbnail, 14/22 name, category
                row, "Đã mở" chip; the equipped card is #DFEBFF outlined 1.5px #2763CA. */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {items
                .filter((i) => i.unlocked)
                .filter(
                  (i) =>
                    tab === 'Tất cả' ||
                    (tab === 'Trang phục'
                      ? i.name.includes('Trang phục')
                      : tab === 'Phụ kiện'
                        ? i.name.includes('Phụ kiện') || i.name.includes('Mũ')
                        : i.name.includes('Ba lô')),
                )
                .map((i) => {
                  const on = equipped === i.name;
                  return (
                    <Pressable
                      key={i.name}
                      accessibilityRole="button"
                      accessibilityLabel={i.name}
                      onPress={() => go('item-detail', { item: i.name })}
                      style={{
                        width: '48.5%',
                        height: 240,
                        gap: 8,
                        padding: 12,
                        paddingBottom: on ? 12 : 8,
                        borderRadius: 8,
                        borderWidth: on ? 1.5 : 1,
                        borderColor: on ? colors.primary[700] : colors.primary[300],
                        backgroundColor: on ? colors.primary[200] : colors.primary[50],
                        ...figma.cardShadow,
                      }}
                    >
                      <View
                        style={{
                          height: 100,
                          borderRadius: 8,
                          backgroundColor: colors.primary[300],
                        }}
                      />
                      <View style={{ gap: 4, flex: 1 }}>
                        <T
                          size={14}
                          numberOfLines={1}
                          style={{ lineHeight: 22, fontWeight: '500' }}
                        >
                          {i.name}
                        </T>
                        <Row style={{ gap: 4 }}>
                          <View
                            style={{
                              width: 16,
                              height: 16,
                              borderRadius: 2,
                              backgroundColor: colors.primary[300],
                            }}
                          />
                          <T size={10} style={{ lineHeight: 16 }}>
                            {i.category}
                          </T>
                        </Row>
                        <Badge dark={on}>Đã mở</Badge>
                      </View>
                      {!on && (
                        <Button
                          label="Trang bị"
                          size="medium"
                          onPress={() => setEquipped(i.name)}
                        />
                      )}
                    </Pressable>
                  );
                })}
            </View>
          </View>
        </>
      ) : (
        <>
          <T bold size={18} style={{ lineHeight: 26, marginBottom: 8 }}>
            Tiến trình phát triển
          </T>
          <MascotEvolutionRow
            currentStage={2}
            onSelectStage={(stage) =>
              stage <= 2 ? go('mascot-detail', { mascot: String(selected) }) : setNotice(true)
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
