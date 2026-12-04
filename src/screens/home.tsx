import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import {
  Avatar,
  Badge,
  Chips,
  IconButton,
  Button,
  Card,
  Dialog,
  Icon,
  Progress,
  Row,
  Screen,
  T,
} from '../components/ui';
import { SkillGroupGrid, skillGroups, TaskCard } from '../components/content';
import { colors, figma } from '../design-system/tokens';
import { tasks } from '../data/content';
import { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo } from '../state/demo';

const mascots = [
  { name: 'An toàn', image: require('../../assets/figma/mascot-main.png'), size: 196 },
  { name: 'Tự lập', image: skillGroups[1].mascot, size: 176 },
  { name: 'Sức khoẻ', image: skillGroups[2].mascot, size: 176 },
  { name: 'Xã hội', image: skillGroups[3].mascot, size: 176 },
];

export function HomeScreen({ empty = false }: { empty?: boolean }) {
  const { name } = useDemo();
  const [mascot, setMascot] = useState(0);
  return (
    <Screen tabs="home">
      <View style={{ gap: 16 }}>
        <Row between style={{ gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mở hồ sơ"
            onPress={() => go('profile', {}, true)}
            style={{ flex: 1 }}
          >
            <Row style={{ gap: 8 }}>
              {empty ? (
                <View
                  style={{
                    width: 64,
                    height: 60,
                    borderTopLeftRadius: 30,
                    borderTopRightRadius: 34,
                    borderBottomRightRadius: 26,
                    borderBottomLeftRadius: 30,
                    backgroundColor: figma.yellow[200],
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Image source={skillGroups[1].mascot} style={{ width: 50, height: 50 }} />
                </View>
              ) : (
                <Avatar size={40} />
              )}
              <View style={{ flex: 1 }}>
                <T bold size={16}>
                  Xin chào {empty ? 'bạn' : name}
                </T>
                <T muted size={10}>
                  Sẵn sàng học kỹ năng mới?
                </T>
              </View>
            </Row>
          </Pressable>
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
          <>
            <View
              style={{
                height: 275,
                borderRadius: 21,
                backgroundColor: '#fff',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={require('../../assets/figma/home-empty.png')}
                style={{ width: 342, maxWidth: '100%', height: 254 }}
                resizeMode="contain"
              />
            </View>
            <View>
              <T center size={16}>
                Người bạn đồng hành đang chờ bạn
              </T>
              <T center muted size={12}>
                Bắt đầu học để khám phá mascot của riêng mình.
              </T>
            </View>
            <View style={{ gap: 4 }}>
              <T bold size={18}>
                Bắt đầu hành trình của bạn
              </T>
              <SkillGroupGrid />
            </View>
          </>
        ) : (
          <>
            <SkillGroupGrid />
            <View style={{ paddingVertical: 8, gap: 8 }}>
              <Row between style={{ paddingHorizontal: 8 }}>
                <IconButton
                  name="chevron-left"
                  label="Mascot trước"
                  onPress={() => setMascot((mascot + 3) % 4)}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Xem mascot"
                  onPress={() => go('mascot')}
                  style={{ width: 220, height: 196, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Image
                    source={mascots[mascot].image}
                    style={{ width: mascots[mascot].size, height: mascots[mascot].size }}
                  />
                </Pressable>
                <IconButton
                  name="chevron-right"
                  label="Mascot tiếp theo"
                  onPress={() => setMascot((mascot + 1) % 4)}
                />
              </Row>
              <Row style={{ justifyContent: 'center', gap: 6 }}>
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={{
                      width: i === mascot ? 18 : 6,
                      height: 6,
                      borderRadius: 100,
                      backgroundColor: i === mascot ? colors.primary[800] : colors.primary[300],
                    }}
                  />
                ))}
              </Row>
              <View>
                <T bold center size={18}>
                  {mascots[mascot].name}
                </T>
                <T num={600} size={14} style={{ textAlign: 'right', color: colors.primary[800] }}>
                  70/100
                </T>
                <Progress value={70} />
              </View>
            </View>
            <View style={{ gap: 4 }}>
              <Row between>
                <T bold size={18}>
                  Nhiệm vụ của tôi
                </T>
                <Pressable accessibilityRole="button" hitSlop={8} onPress={() => go('tasks')}>
                  <T size={12}>2 việc cần làm</T>
                </Pressable>
              </Row>
              <TaskCard compact onPress={() => go('tasks')} />
            </View>
          </>
        )}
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
    ? [
        tasks[1],
        { ...tasks[1], id: 'listen', title: 'Lắng nghe để hiểu bạn', category: 'Xã hội' },
        { ...tasks[1], id: 'first-aid', title: 'Sơ cứu vết trầy xước', category: 'Sức khỏe' },
        tasks[0],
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
            : ['Tất cả', 'Hoàn thành', 'Đang học', 'Chưa học']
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

const notificationItems = [
  {
    id: 'reminder',
    icon: 'clock',
    title: 'Đến giờ học rồi!',
    body: 'Dành 5 phút ôn kỹ năng an toàn và giữ chuỗi 7 ngày học nhé.',
    time: '5 phút trước',
  },
  {
    id: 'reward',
    icon: 'check',
    title: 'Bạn vừa nhận được 20 Sao!',
    body: 'Phần thưởng từ bài học đã được cộng vào bảng xếp hạng.',
    time: '20 phút trước',
  },
  {
    id: 'task',
    icon: 'clipboard',
    title: 'Bạn có nhiệm vụ mới',
    body: 'Cô Mai giao bài “An toàn phòng cháy”. Hoàn thành trước 18:00 ngày mai nhé.',
    time: '1 giờ trước',
  },
  {
    id: 'invite',
    icon: 'users',
    title: 'Lời mời tham gia lớp học',
    body: 'Cô Mai mời bạn vào lớp Kỹ năng 5A. Cùng bạn bè học điều hay mỗi ngày!',
    time: '2 giờ trước',
  },
  {
    id: 'class',
    icon: 'users',
    title: 'Lớp mình cùng tiến bộ!',
    body: 'Lớp 5A đã xong 12 nhiệm vụ tuần này. Bạn đang đứng thứ 4 trong lớp!',
    time: 'Hôm qua · 17:30',
  },
];

function Notifications({ empty }: { empty: boolean }) {
  const [read, setRead] = useState(['class']);
  const [filter, setFilter] = useState('Tất cả');
  const [taskOpen, setTaskOpen] = useState(false);
  const visible = empty
    ? []
    : notificationItems.filter((item) => filter === 'Tất cả' || read.includes(item.id));
  const unread = empty ? 0 : notificationItems.length - read.length;

  return (
    <Screen
      title="Thông báo"
      onBack={() => back('home')}
      right={
        <IconButton
          name="check-square"
          label="Đánh dấu tất cả đã đọc"
          onPress={() => setRead(notificationItems.map((item) => item.id))}
        />
      }
    >
      <Chips options={['Tất cả', 'Đã đọc']} value={filter} onChange={setFilter} small />
      {!!unread && (
        <T muted size={10} style={{ textAlign: 'right' }}>
          {unread} thông báo chưa đọc
        </T>
      )}
      {visible.length ? (
        <View style={{ gap: 8 }}>
          {visible.map((item, index) => {
            const isUnread = !read.includes(item.id);
            return (
              <View key={item.id}>
                {(index === 0 || item.id === 'class') && (
                  <T muted size={11} style={{ marginBottom: 4 }}>
                    {item.id === 'class' ? 'Hôm qua' : 'Hôm nay'}
                  </T>
                )}
                <Card
                  onPress={() => {
                    setRead((previous) =>
                      previous.includes(item.id) ? previous : [...previous, item.id],
                    );
                    if (item.id === 'task') setTaskOpen(true);
                  }}
                  style={{
                    padding: 12,
                    backgroundColor:
                      item.id === 'task' && isUnread ? colors.primary[200] : colors.primary[100],
                    borderColor:
                      item.id === 'task' && isUnread ? colors.primary[800] : colors.primary[200],
                  }}
                >
                  <Row style={{ alignItems: 'flex-start', gap: 10 }}>
                    <Icon name={item.icon} size={17} color={colors.primary[800]} />
                    <View style={{ flex: 1 }}>
                      <T bold size={14}>
                        {item.title}
                      </T>
                      <T muted size={12}>
                        {item.body}
                      </T>
                      <T muted size={10} style={{ textAlign: 'right' }}>
                        {item.time}
                      </T>
                    </View>
                    {isUnread && (
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          marginTop: 6,
                          borderRadius: 3,
                          backgroundColor: colors.primary[700],
                        }}
                      />
                    )}
                  </Row>
                </Card>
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
              backgroundColor: colors.primary[200],
            }}
          />
          <T bold center size={18}>
            {empty ? 'Chưa có thông báo nào' : 'Chưa có thông báo đã đọc'}
          </T>
          <T muted center size={13}>
            Lời nhắc học tập, phần thưởng và tin từ lớp sẽ xuất hiện ở đây nhé.
          </T>
          <Button label="Khám phá bài học" size="medium" onPress={() => go('skills')} />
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
