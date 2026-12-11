import { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Badge, Chips, IconButton, Button, Dialog, Icon, Row, Screen, T } from '../components/ui';
import { skillGroups, TaskCard } from '../components/content';
import { groupLettering } from '../components/group-art';
import { colors } from '../design-system/tokens';
import { tasks } from '../data/content';
import { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo } from '../state/demo';

// Figma "Trang chủ · Mới" (1002:6353) "Thẻ kỹ năng": An toàn, Sức khỏe / Tự lập, Xã hội, each on
// its own colour with a matching soft shadow and the group name as lettering.
const homeTiles = [
  {
    group: skillGroups[0],
    art: groupLettering.anToan,
    w: 83.6,
    h: 20.1,
    bg: '#FFE1DF',
    shadow: '#DF2F1F',
  },
  {
    group: skillGroups[2],
    art: groupLettering.sucKhoe,
    w: 86.3,
    h: 23,
    bg: '#D0F0FF',
    shadow: '#0075B5',
  },
  {
    group: skillGroups[1],
    art: groupLettering.tuLap,
    w: 69,
    h: 25,
    bg: '#FFF3DB',
    shadow: '#FF8E00',
  },
  {
    group: skillGroups[3],
    art: groupLettering.xaHoi,
    w: 74,
    h: 25,
    bg: '#E5E0FF',
    shadow: '#9870E5',
  },
];

export function HomeScreen({ empty: forceEmpty = false }: { empty?: boolean }) {
  const { name, fresh } = useDemo();
  // The first login of a session is a new learner: "Home - empty". After logging out and in
  // again, the full "Home".
  const empty = forceEmpty || fresh;
  // Figma final "Home" (1571:9772) and "Home - empty" (1002:6353).
  return (
    <Screen tabs="home">
      <View style={{ gap: 20 }}>
        <Row style={{ gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mở hồ sơ"
            onPress={() => go('profile')}
            style={{ flex: 1 }}
          >
            <Row style={{ gap: 8 }}>
              {/* Figma: the learner's mascot (An toàn) on Red/100, as on "Tài khoản". */}
              <Image
                source={require('../../assets/figma/profile-avatar-mascot.png')}
                style={{ width: 40, height: 40 }}
              />
              {/* Figma: Bold 20/28; on "Home" the greeting is Primary/500 at 50%. */}
              <Row style={{ flex: 1, gap: 4 }}>
                <T
                  bold
                  size={20}
                  numberOfLines={1}
                  style={{ lineHeight: 28, flexShrink: 1, color: colors.primary[500] }}
                >
                  {empty ? 'Xin chào bạn' : name}
                </T>
                {empty && <Icon name="down" size={20} color={colors.primary[500]} />}
              </Row>
            </Row>
          </Pressable>
          {!empty && (
            // Figma "Home" streak pill: white, 1px Border/light, radius 23, 32 high, "7" + fire.
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chuỗi 7 ngày học"
              onPress={() => go('streak')}
              style={{
                height: 32,
                paddingHorizontal: 8,
                borderRadius: 23,
                borderWidth: 1,
                borderColor: colors.primary[200],
                backgroundColor: '#fff',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <T bold size={16} style={{ lineHeight: 24 }}>
                7
              </T>
              <Image
                source={require('../../assets/figma/streak-fire.png')}
                style={{ width: 16, height: 16 }}
              />
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Thông báo"
            hitSlop={10}
            onPress={() => go('notifications')}
          >
            <Icon name="bell" size={24} />
          </Pressable>
        </Row>
        {empty ? (
          <View style={{ alignItems: 'center', borderRadius: 12 }}>
            <Image
              source={require('../../assets/figma/home-empty.png')}
              style={{ width: 252, height: 187 }}
              resizeMode="contain"
            />
          </View>
        ) : (
          <View style={{ gap: 4 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Danh sách nhiệm vụ"
              onPress={() => go('tasks')}
            >
              <T bold size={24} style={{ lineHeight: 32, color: colors.primary[800] }}>
                Nhiệm vụ
              </T>
            </Pressable>
            {/* Figma "Trang chủ · Đang học" (1571:9772): the tasks slide sideways, the next
                card peeking in at the edge. */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={312}
              decelerationRate="fast"
              style={{ marginHorizontal: -20 }}
              contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 4, gap: 12 }}
            >
              {tasks.slice(0, 3).map((task) => (
                <View key={task.id} style={{ width: 300 }}>
                  <TaskCard compact task={task} />
                </View>
              ))}
            </ScrollView>
          </View>
        )}
        <View style={{ gap: 8 }}>
          <T bold size={24} style={{ lineHeight: 32, color: colors.primary[800] }}>
            Bắt đầu hành trình
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 13 }}>
            {homeTiles.map(({ group, art, w, h, bg, shadow }) => (
              <Pressable
                key={group.name}
                accessibilityRole="button"
                accessibilityLabel={group.name}
                onPress={() => go('skill-category', { category: group.name })}
                style={({ pressed }) => [
                  {
                    width: '45%',
                    flexGrow: 1,
                    height: 183,
                    borderRadius: 10,
                    paddingHorizontal: 8,
                    paddingVertical: 20,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: bg,
                    shadowColor: shadow,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.5,
                    shadowRadius: 6,
                    elevation: 3,
                  },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Image source={group.mascot} style={{ width: 120, height: 120 }} />
                <SvgXml xml={art} width={w} height={h} />
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

export function HomeDetailScreen({ id }: { id: ScreenId }) {
  const [filter, setFilter] = useState('Tất cả');
  if (id === 'home-empty') return <HomeScreen empty />;
  if (id === 'notifications' || id === 'notifications-empty')
    return <Notifications empty={id === 'notifications-empty'} />;
  const suggestions = id === 'suggestions';
  const available = suggestions
    ? // Figma final "Gợi ý/ đề xuất" (1147:5777).
      [
        { ...tasks[0], id: 'scratch', title: 'Sơ cứu vết trầy xước' },
        { ...tasks[1], id: 'listen', title: 'Lắng nghe để hiểu bạn', category: 'Xã hội' },
        { ...tasks[1], id: 'first-aid', title: 'Sơ cứu vết trầy xước', category: 'Sức khỏe' },
      ]
    : tasks;
  const taskStatus: Record<string, string> = {
    'Hoàn thành': 'Đã hoàn thành',
    'Đang học': 'Đang làm',
    'Chưa học': 'Chưa làm',
  };
  const visible = available.filter(
    (task) =>
      filter === 'Tất cả' ||
      (suggestions ? task.category === filter : task.status === taskStatus[filter]),
  );
  return (
    <Screen
      title={suggestions ? 'Gợi ý' : 'Danh sách nhiệm vụ'}
      right={
        suggestions ? (
          <IconButton name="search" label="Tìm kỹ năng" onPress={() => go('skill-search')} />
        ) : undefined
      }
    >
      <Chips
        options={
          suggestions
            ? ['Tất cả', 'Tự lập', 'An toàn', 'Sức khỏe', 'Xã hội']
            : ['Tất cả', 'Hoàn thành', 'Đang học']
        }
        value={filter}
        onChange={setFilter}
      />
      <View style={{ gap: 12 }}>
        {visible.map((task) => (
          <TaskCard
            key={task.title}
            task={task}
            suggestion={suggestions}
            onPress={() => go('skill-detail', { title: task.title })}
          />
        ))}
      </View>
    </Screen>
  );
}

// Figma UI "Thông báo" (1629:8563).
const notificationItems: {
  id: string;
  icon: string;
  title: string;
  body?: string;
  time: string;
}[] = [
  {
    id: 'reward',
    icon: 'check',
    title: 'Bạn vừa nhận được 20 sao!',
    time: '2 giờ trước',
  },
  {
    id: 'task',
    icon: 'task',
    title: 'Bạn có nhiệm vụ mới!',
    body: 'Bài tập “An toàn phòng cháy”',
    time: '2 giờ trước',
  },
  {
    id: 'study',
    icon: 'clock',
    title: 'Đến giờ học rồi!',
    body: 'Dành 5 phút để giữ chuỗi 7 ngày học nhé.',
    time: '2 giờ trước',
  },
  {
    id: 'class',
    icon: 'multi-user',
    title: 'Lớp mình cùng tiến bộ!',
    body: 'Lớp 7A đã xong 12 nhiệm vụ tuần này. Bạn đang đứng thứ 4 trong lớp!',
    time: 'Hôm qua · 17:30',
  },
];

function Notifications({ empty }: { empty: boolean }) {
  const [read, setRead] = useState(['study', 'class']);
  const [filter, setFilter] = useState('Tất cả');
  const [taskOpen, setTaskOpen] = useState(false);
  const visible = empty
    ? []
    : notificationItems.filter((item) => filter === 'Tất cả' || !read.includes(item.id));

  return (
    <Screen
      title="Thông báo"
      onBack={() => back('home')}
      right={
        <IconButton
          name="read"
          label="Đánh dấu tất cả đã đọc"
          onPress={() => setRead(notificationItems.map((item) => item.id))}
        />
      }
    >
      <Chips options={['Tất cả', 'Chưa đọc']} value={filter} onChange={setFilter} />
      {visible.length ? (
        <View style={{ gap: 8 }}>
          {visible.map((item, index) => {
            const isUnread = !read.includes(item.id);
            return (
              <View key={item.id}>
                {(index === 0 || (item.id === 'class' && visible[index - 1]?.id !== 'class')) && (
                  <T bold size={16} style={{ marginBottom: 4, lineHeight: 24 }}>
                    {item.id === 'class' ? 'Hôm qua' : 'Hôm nay'}
                  </T>
                )}
                {/* Figma "Thông báo" (1629:8563): radius 8, padding 12/16. Unread ones have a
                    1px Border/medium (#0075B5) outline, white with the "card" shadow (the new
                    task on Primary/100); read ones are white with a 1px Border/light outline.
                    24px icon, Bold 18/24 title, Medium 16/24 body; the time is Medium 10/16
                    (unread) or Light 12/15 (read). */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => {
                    setRead((previous) =>
                      previous.includes(item.id) ? previous : [...previous, item.id],
                    );
                    if (item.id === 'task') setTaskOpen(true);
                  }}
                  style={{
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: isUnread ? colors.primary[600] : colors.primary[200],
                    backgroundColor: isUnread && item.id === 'task' ? colors.primary[100] : '#fff',
                    ...(isUnread && item.id !== 'task'
                      ? {
                          shadowColor: '#64CEFC',
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.5,
                          shadowRadius: 6,
                          elevation: 2,
                        }
                      : null),
                  }}
                >
                  <Row style={{ gap: 8 }}>
                    <Icon name={item.icon} size={24} color={colors.primary[900]} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <T bold size={18} style={{ lineHeight: 24 }}>
                        {item.title}
                      </T>
                      {!!item.body && (
                        <T size={16} style={{ lineHeight: 24, fontWeight: '500' }}>
                          {item.body}
                        </T>
                      )}
                    </View>
                  </Row>
                  <T
                    size={isUnread ? 10 : 12}
                    style={{
                      textAlign: 'right',
                      lineHeight: isUnread ? 16 : 15,
                      fontWeight: isUnread ? '500' : '300',
                      color: colors.primary[600],
                    }}
                  >
                    {item.time}
                  </T>
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: colors.primary[100],
            }}
          />
          <T bold center size={18}>
            {empty ? 'Chưa có thông báo nào' : 'Chưa có thông báo đã đọc'}
          </T>
          <T muted center size={12}>
            Lời nhắc học tập, phần thưởng và tin từ lớp sẽ xuất hiện ở đây nhé.
          </T>
        </View>
      )}
      <Dialog
        visible={taskOpen}
        title="An toàn phòng cháy"
        description="Cô Mai · Lớp Kỹ năng 6A"
        onClose={() => setTaskOpen(false)}
      >
        <Row between>
          <T muted size={11}>
            Trước 18:00 ngày mai
          </T>
          <Badge>An toàn</Badge>
        </Row>
        <Button
          label="Xem nhiệm vụ"
          onPress={() => {
            setTaskOpen(false);
            go('class-task-member', { task: '0' });
          }}
        />
        <Button label="Quay lại thông báo" variant="outline" onPress={() => setTaskOpen(false)} />
      </Dialog>
    </Screen>
  );
}
