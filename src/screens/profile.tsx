import { useState } from 'react';
import { Pressable, View } from 'react-native';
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
  Placeholder,
  Progress,
  Row,
  Screen,
  Section,
  TabSegments,
  S,
  T,
  TextButton,
} from '../components/ui';
import { ItemDetailCard, MascotEvolutionRow, RankingContent } from '../components/content';
import { categories, items } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo } from '../state/demo';
import { usePalette } from '../design-system/theme';
import { colors, figma } from '../design-system/tokens';

export function ProfileScreen() {
  const { name } = useDemo();
  // Figma "Profile": avatar + name, "Thành tích học tập" stats card, menu card (r16).
  return (
    <Screen tabs="profile">
      <View style={{ gap: 16 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chỉnh sửa hồ sơ"
          onPress={() => go('profile-edit')}
          style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: colors.primary[300],
              borderWidth: 2,
              borderColor: colors.primary[500],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="user" size={36} color={colors.primary[800]} />
          </View>
          <Row style={{ gap: 6 }}>
            <T bold size={20}>
              {name}
            </T>
            <Icon name="edit" size={24} />
          </Row>
        </Pressable>
        <View style={{ gap: 10 }}>
          <T bold size={16}>
            Thành tích học tập
          </T>
          <Row
            style={{
              padding: 16,
              gap: 8,
              borderRadius: 16,
              backgroundColor: colors.primary[100],
              borderWidth: 1,
              borderColor: colors.primary[300],
            }}
          >
            {[
              { icon: 'star', value: '245', unit: '', label: 'Sao', target: 'ranking' },
              { icon: 'zap', value: '7', unit: 'ngày', label: 'Học liên tiếp', target: 'streak' },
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
                  <Icon name={stat.icon} size={24} />
                  <Row style={{ gap: 4 }}>
                    <T num={600} size={stat.unit ? 22 : 20} style={{ lineHeight: 28 }}>
                      {stat.value}
                    </T>
                    {!!stat.unit && (
                      <T bold size={20}>
                        {stat.unit}
                      </T>
                    )}
                  </Row>
                  <T size={10} style={{ color: figma.muted }}>
                    {stat.label}
                  </T>
                </Pressable>
              </Row>
            ))}
          </Row>
        </View>
        <MenuGroup>
          <MenuRow icon="home" label="Mascot của tôi" onPress={() => go('mascot')} />
          <MenuRow icon="bar-chart-2" label="Bảng xếp hạng" onPress={() => go('ranking')} />
          <MenuRow icon="zap" label="Chuỗi ngày học" onPress={() => go('streak')} />
          <MenuRow icon="gift" label="Bộ sưu tập" onPress={() => go('collection')} />
          <MenuRow icon="settings" label="Cài đặt" onPress={() => go('settings')} />
        </MenuGroup>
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
      <Gap size={18} />
      <View style={{ alignItems: 'center' }}>
        <Avatar size={96} name={initials ? name : undefined} />
        <Gap size={12} />
        <TextButton label="Thay đổi ảnh" onPress={() => setPhoto(true)} />
      </View>
      <Gap size={30} />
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
  const [sound, setSound] = useState(true);
  const [reminder, setReminder] = useState(false);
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
          <MenuRow icon="bell" label="Thông báo nhiệm vụ">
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
            icon="globe"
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
            detail="1.0.0"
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
        <View
          style={[
            card,
            {
              backgroundColor: colors.primary[200],
              alignItems: 'center',
              gap: 4,
              paddingVertical: 20,
              paddingHorizontal: 16,
            },
          ]}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: figma.yellow[100],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="zap" size={24} color={figma.yellow[400]} />
          </View>
          <T bold size={24} style={{ lineHeight: 32 }}>
            7 ngày
          </T>
          <T size={14} style={{ color: figma.muted }}>
            Bạn đã học liên tục 7 ngày.
          </T>
        </View>
        <View style={[card, { padding: 14, gap: 10 }]}>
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
                        borderColor: isToday ? colors.primary[300] : colors.neutral[400],
                      }}
                    >
                      {day !== null && (
                        <T
                          num={600}
                          size={14}
                          style={{
                            lineHeight: 18,
                            color: streak || isToday ? '#FFFFFF' : colors.primary[900],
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
              ['Bỏ lỡ', colors.primary[100], colors.neutral[400]],
            ].map(([label, bg, border]) => (
              <Row key={label} style={{ gap: 5 }}>
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: bg,
                    borderWidth: border ? 1 : 0,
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
            backgroundColor: colors.primary[200],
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
          <T size={12} style={{ flex: 1 }}>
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
function Mascot({ detail }: { detail: boolean }) {
  const { equipped } = useDemo();
  const { mascot } = useLocalSearchParams<{ mascot?: string }>();
  const initial = Number(mascot);
  const [selected, setSelected] = useState(
    mascot !== undefined && Number.isInteger(initial) && initial >= 0 && initial < 4 ? initial : 1,
  );
  const [tab, setTab] = useState('Tất cả');
  const [notice, setNotice] = useState(false);
  const names = ['Tự lập', 'An toàn', 'Sức khỏe', 'Xã hội'];
  const palette = usePalette();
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
      <Gap size={25} />
      <Row between>
        {!detail && (
          <IconButton
            name="chevron-left"
            label="Mascot trước"
            onPress={() => setSelected((selected + 3) % 4)}
          />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chi tiết mascot"
          onPress={() => !detail && go('mascot-detail', { mascot: String(selected) })}
          style={{ flex: 1 }}
        >
          <Placeholder height={204} icon={categories[selected].icon} label="Mascot" />
        </Pressable>
        {!detail && (
          <IconButton
            name="chevron-right"
            label="Mascot tiếp theo"
            onPress={() => setSelected((selected + 1) % 4)}
          />
        )}
      </Row>
      {!detail && (
        <>
          <Gap size={12} />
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
                  borderRadius: 4,
                  backgroundColor: selected === i ? palette.strong : '#ccc',
                }}
              />
            ))}
          </Row>
          <Gap />
          <T center bold size={21}>
            {names[selected]}
          </T>

          <Gap size={7} />
          <Row>
            <Progress value={70} height={6} />
            <T size={10}>70/100</T>
          </Row>
          <Gap size={6} />
          <T muted center size={12}>
            Thu thập thêm 20 mảnh để mở khóa giai đoạn 3
          </T>
        </>
      )}
      <Gap size={40} />
      {detail ? (
        <>
          <Chips
            options={['Tất cả', 'Trang phục', 'Phụ kiện', 'Vật phẩm']}
            value={tab}
            onChange={setTab}
          />
          <View style={S.grid}>
            {items
              .filter(
                (i) =>
                  tab === 'Tất cả' ||
                  (tab === 'Trang phục'
                    ? i.name.includes('Trang phục')
                    : tab === 'Phụ kiện'
                      ? i.name.includes('Phụ kiện') || i.name.includes('Mũ')
                      : i.name.includes('Ba lô')),
              )
              .map((i) => (
                <Card
                  key={i.name}
                  label={i.name}
                  onPress={() => go('item-detail', { item: i.name })}
                  style={{ width: '48%', flexGrow: 1, padding: 10, gap: 10 }}
                >
                  <Placeholder label="" height={85} icon={i.icon} />
                  <T size={12} bold>
                    {i.name}
                  </T>
                  {equipped === i.name && <Badge>Đang sử dụng</Badge>}
                </Card>
              ))}
          </View>
        </>
      ) : (
        <>
          <Section title="Tiến trình phát triển" />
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
