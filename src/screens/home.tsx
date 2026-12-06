import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import {
  Avatar,
  Badge,
  Chips,
  IconButton,
  Button,
  Dialog,
  Icon,
  Progress,
  Row,
  Screen,
  T,
} from '../components/ui';
import { skillGroups, TaskCard } from '../components/content';
import { colors, figma } from '../design-system/tokens';
import { tasks } from '../data/content';
import { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo } from '../state/demo';

const mascots = [
  { name: 'An toàn', image: skillGroups[0].mascot },
  { name: 'Xã hội', image: skillGroups[3].mascot },
  { name: 'Tự lập', image: skillGroups[1].mascot },
  { name: 'Sức khoẻ', image: skillGroups[2].mascot },
];

// Figma final "Home - empty" skill_card tiles: label colours per group.
const groupLabel = [figma.red[500], figma.yellow[500], colors.primary[700], figma.purple[500]];
const groupTile = [figma.red[100], figma.yellow[100], '#E1EDFF', figma.purple[100]];

const suggestionRows = [
  { title: 'Nhận biết nguy cơ cháy', group: 'An toàn', time: '3 phút' },
  { title: 'Sơ cứu vết trầy xước', group: 'Sức khoẻ', time: '5 phút' },
  { title: 'Lắng nghe để hiểu bạn', group: 'Xã hội', time: '4 phút' },
];

function SectionHeading({
  title,
  action,
  underline,
  onPress,
}: {
  title: string;
  action: string;
  underline?: boolean;
  onPress: () => void;
}) {
  return (
    <Row between>
      <T bold size={18} style={{ lineHeight: 26 }}>
        {title}
      </T>
      <Pressable accessibilityRole="button" hitSlop={8} onPress={onPress}>
        <T
          size={12}
          style={{
            lineHeight: 18,
            fontWeight: '300',
            color: colors.primary[700],
            textDecorationLine: underline ? 'underline' : 'none',
          }}
        >
          {action}
        </T>
      </Pressable>
    </Row>
  );
}

export function HomeScreen({ empty = false }: { empty?: boolean }) {
  const { name } = useDemo();
  const [mascot, setMascot] = useState(1);
  // Figma final "Home" (1002:6377) and "Home - empty" (1002:6353).
  return (
    <Screen tabs="home">
      <View style={{ gap: 16 }}>
        <Row style={{ gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mở hồ sơ"
            onPress={() => go('profile')}
            style={{ flex: 1 }}
          >
            <Row style={{ gap: 8 }}>
              <Avatar size={40} />
              <View style={{ flex: 1 }}>
                <T bold size={16} style={{ lineHeight: 24 }}>
                  Xin chào {empty ? 'bạn' : name}
                </T>
                <T muted size={10} style={{ lineHeight: 16 }}>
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
          {!empty && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Danh sách nhiệm vụ"
              hitSlop={10}
              onPress={() => go('tasks')}
            >
              <Icon name="task" size={24} />
            </Pressable>
          )}
        </Row>
        {empty ? (
          <>
            <View style={{ alignItems: 'center', borderRadius: 12 }}>
              <Image
                source={require('../../assets/figma/home-empty.png')}
                style={{ width: 252, height: 187 }}
                resizeMode="contain"
              />
            </View>
            <View style={{ gap: 8 }}>
              <T bold size={16} style={{ lineHeight: 24 }}>
                Bắt đầu hành trình của bạn
              </T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
                {skillGroups.map((group, i) => (
                  <Pressable
                    key={group.name}
                    accessibilityRole="button"
                    accessibilityLabel={group.name}
                    onPress={() => go('skill-category', { category: group.name })}
                    style={({ pressed }) => [
                      {
                        width: '47.5%',
                        flexGrow: 1,
                        height: 178,
                        borderRadius: 10,
                        padding: 8,
                        gap: 4,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: groupTile[i],
                        shadowColor: '#A0C2FF',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.5,
                        shadowRadius: 4,
                        elevation: 2,
                      },
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Image source={group.mascot} style={{ width: 120, height: 120 }} />
                    <T bold size={16} style={{ lineHeight: 24, color: groupLabel[i] }}>
                      {'label' in group ? group.label : group.name}
                    </T>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        ) : (
          <>
            <View style={{ gap: 4 }}>
              <SectionHeading
                title="Nhiệm vụ của tôi"
                action="2 việc cần làm"
                underline
                onPress={() => go('tasks')}
              />
              <TaskCard compact onPress={() => go('tasks')} />
            </View>
            <View style={{ paddingVertical: 8, gap: 8 }}>
              <Row between style={{ paddingHorizontal: 8, height: 196 }}>
                <IconButton
                  name="chevron-left"
                  label="Mascot trước"
                  onPress={() => setMascot((mascot + 3) % 4)}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Xem mascot"
                  onPress={() => go('mascot')}
                  style={{
                    width: 196,
                    height: 196,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Image source={mascots[mascot].image} style={{ width: 174, height: 174 }} />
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
                <T bold center size={18} style={{ lineHeight: 26 }}>
                  {mascots[mascot].name}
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
            </View>
            <View style={{ gap: 8 }}>
              <SectionHeading title="Gợi ý" action="Xem thêm" onPress={() => go('suggestions')} />
              {suggestionRows.map((row) => (
                <Pressable
                  key={row.title}
                  accessibilityRole="button"
                  accessibilityLabel={row.title}
                  onPress={() => go('skill-detail', { title: row.title })}
                  style={({ pressed }) => [
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      paddingVertical: 12,
                      paddingHorizontal: 16,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: colors.primary[300],
                      backgroundColor: '#fff',
                      ...figma.cardShadow,
                    },
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <T size={14} numberOfLines={1} style={{ lineHeight: 22, fontWeight: '500' }}>
                      {row.title}
                    </T>
                    <Row style={{ gap: 4 }}>
                      <Badge>{row.group}</Badge>
                      <T size={10} style={{ lineHeight: 15, fontWeight: '300' }}>
                        {row.time}
                      </T>
                    </Row>
                  </View>
                  <Icon name="chevron-right" size={24} />
                </Pressable>
              ))}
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
    title: 'Bạn có nhiệm vụ mới',
    body: 'Cô Mai giao bài “An toàn phòng cháy”. Hoàn thành trước 18:00 ngày mai nhé.',
    time: '1 giờ trước',
  },
  {
    id: 'reward',
    icon: 'check',
    title: 'Bạn vừa nhận được 20 Sao!',
    body: 'Thật tuyệt! Phần thưởng từ bài học đã được cộng vào bảng xếp hạng',
    time: '20 phút trước',
  },
  {
    id: 'task',
    icon: 'task',
    title: 'Bạn có nhiệm vụ mới',
    body: 'Cô Mai giao bài “An toàn phòng cháy”. Hoàn thành trước 18:00 ngày mai nhé.',
    time: '1 giờ trước',
  },
  {
    id: 'invite',
    icon: 'multi-user',
    title: 'Lời mời tham gia lớp học',
    body: 'Cô Mai mời bạn vào lớp Kỹ năng 5A. Cùng bạn bè học điều hay mỗi ngày!',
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
  const [read, setRead] = useState(['invite', 'class']);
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
      <Row style={{ alignItems: 'flex-end', gap: 4 }}>
        <Chips
          options={empty ? ['Tất cả', 'Chưa đọc', 'Đã đọc'] : ['Tất cả', 'Đã đọc']}
          value={filter}
          onChange={setFilter}
        />
        {!!unread && (
          <T muted size={10} style={{ flex: 1, textAlign: 'right', lineHeight: 16 }}>
            {unread} thông báo chưa đọc
          </T>
        )}
      </Row>
      {visible.length ? (
        <View style={{ gap: 8 }}>
          {visible.map((item, index) => {
            const isUnread = !read.includes(item.id);
            return (
              <View key={item.id}>
                {(index === 0 || item.id === 'class') && (
                  <T
                    size={12}
                    style={{
                      marginBottom: 4,
                      lineHeight: 18,
                      fontWeight: '500',
                      color: item.id === 'class' ? figma.muted : colors.primary[600],
                    }}
                  >
                    {item.id === 'class' ? 'Hôm qua' : 'Hôm nay'}
                  </T>
                )}
                {/* Figma Notification: white (task highlighted #DFEBFF), 1px Border/Light,
                    radius 8, padding 8/16, 24px icon, 14/22 title, 12/18 light body,
                    10/16 time on the right and a 6px #FFC054 unread dot. */}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => {
                    setRead((previous) =>
                      previous.includes(item.id) ? previous : [...previous, item.id],
                    );
                    if (item.id === 'task' || item.id === 'reminder') setTaskOpen(true);
                  }}
                  style={{
                    paddingVertical: 8,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: colors.primary[300],
                    backgroundColor: item.id === 'task' && isUnread ? colors.primary[200] : '#fff',
                    ...(isUnread ? figma.cardShadow : null),
                  }}
                >
                  <Row style={{ alignItems: 'flex-start', gap: 10, paddingHorizontal: 16 }}>
                    <Icon name={item.icon} size={24} color={colors.primary[700]} />
                    <View style={{ flex: 1 }}>
                      <T size={14} style={{ lineHeight: 22, fontWeight: '500' }}>
                        {item.title}
                      </T>
                      <T size={12} style={{ lineHeight: 18, fontWeight: '300' }}>
                        {item.body}
                      </T>
                    </View>
                  </Row>
                  <T
                    size={10}
                    style={{
                      textAlign: 'right',
                      paddingRight: 16,
                      lineHeight: 16,
                      color: isUnread ? colors.primary[600] : figma.muted,
                    }}
                  >
                    {item.time}
                  </T>
                  {isUnread && (
                    <View
                      style={{
                        position: 'absolute',
                        right: 12,
                        top: 17,
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: figma.yellow[400],
                      }}
                    />
                  )}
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
              backgroundColor: colors.primary[200],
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
