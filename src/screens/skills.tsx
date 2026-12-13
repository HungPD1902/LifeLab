import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Gap,
  Icon,
  IconButton,
  Chips,
  Empty,
  SearchField,
  Progress,
  Row,
  Screen,
  T,
} from '../components/ui';
import { colors, figma, themeColors } from '../design-system/tokens';
import { skills } from '../data/skills';
import { CategoryGrid, skillGroups, LessonItem, SkillCard } from '../components/content';
import { categories, lessons, tasks } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo, useLearnerProgress } from '../state/demo';
import { games, type GameNumber } from '../features/gamedoan/screens';
import { parseRun } from '../features/gamedoan/result';

export function LibraryScreen() {
  const learner = useLearnerProgress();
  return (
    <Screen
      title="Kỹ năng"
      tabs="skills"
      onBack={() => go('home', {}, true)}
      right={
        <IconButton name="search" label="Tìm kiếm kỹ năng" onPress={() => go('skill-search')} />
      }
    >
      <CategoryGrid />
      <Gap size={20} />
      {/* Figma UI "Kỹ năng" (1002:5775): "Gợi ý cho bạn" lists two skills (H20). */}
      <T bold size={20} style={{ lineHeight: 28, color: colors.primary[800] }}>
        Gợi ý cho bạn
      </T>
      <View style={{ gap: 8, marginTop: 8 }}>
        {['An toàn khi có cháy', 'An toàn giao thông']
          .flatMap((name) => skills.filter((skill) => skill.title === name))
          .map((skill) => (
            <SkillCard
              key={skill.title}
              {...skill}
              progress={learner(skill.progress)}
              outlined
              onPress={() => go('skill-detail', { title: skill.title })}
            />
          ))}
      </View>
    </Screen>
  );
}
function SkillSearch() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tất cả');
  const normalize = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .toLowerCase();
  const searchTasks = [
    tasks[1],
    { ...tasks[1], id: 'first-aid', title: 'Sơ cứu vết trầy xước', category: 'Sức khỏe' },
    tasks[0],
  ];
  const visible = searchTasks.filter(
    (skill) =>
      (category === 'Tất cả' || skill.category === category) &&
      normalize(skill.title).includes(normalize(query.trim())),
  );
  return (
    <Screen title="Tìm kiếm" tabs="skills" onBack={() => back('skills')}>
      <SearchField
        label="Tìm kiếm kỹ năng"
        placeholder="Tìm kỹ năng"
        value={query}
        onChangeText={setQuery}
      />
      <Chips
        options={['Tất cả', 'Tự lập', 'An toàn', 'Sức khỏe', 'Xã hội']}
        value={category}
        onChange={setCategory}
        small
      />
      <View style={{ gap: 8 }}>
        {visible.map((skill) => (
          <SearchCard
            key={skill.title}
            task={skill}
            onPress={() => go('skill-detail', { title: skill.title, category: skill.category })}
          />
        ))}
      </View>
      {!visible.length && (
        <Empty
          icon="search"
          title="Không tìm thấy kỹ năng"
          description="Thử từ khóa hoặc danh mục khác."
        />
      )}
    </Screen>
  );
}
// Figma "Tìm kiếm kỹ năng" Card_task (1002:5773): white r16, 1px Border/light, padding 16,
// gap 4; chip, then a Bold 18/24 title over a 32-high pill button (Bold 16/24, padding 20,
// radius 24) beside an 80 mascot.
function SearchCard({ task, onPress }: { task: (typeof tasks)[number]; onPress: () => void }) {
  const learner = useLearnerProgress();
  const progress = learner(task.progress);
  const started = progress > 0 && progress < 100;
  const group = skillGroups.find((g) => g.name === task.category);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={task.title}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: colors.primary[200],
          borderRadius: 16,
          padding: 16,
          gap: 4,
          ...figma.cardShadow,
        },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Row style={{ height: 20 }}>
        <Badge>{task.category === 'Sức khỏe' ? 'Sức khoẻ' : task.category}</Badge>
      </Row>
      <Row style={{ gap: 8, alignItems: 'stretch' }}>
        <View style={{ flex: 1, justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <T bold size={18} style={{ lineHeight: 24 }}>
            {task.title}
          </T>
          <View
            style={{
              height: 32,
              paddingHorizontal: 20,
              borderRadius: 24,
              justifyContent: 'center',
              backgroundColor: started ? colors.primary[400] : '#fff',
              borderWidth: started ? 0 : 1,
              borderColor: colors.primary[600],
              borderBottomWidth: 3,
              borderBottomColor: colors.primary[600],
            }}
          >
            <T
              bold
              size={16}
              style={{
                lineHeight: 24,
                fontFamily: 'SNPro_800ExtraBold',
                color: started ? '#fff' : colors.primary[600],
              }}
            >
              {started ? 'Tiếp tục' : 'Bắt đầu'}
            </T>
          </View>
        </View>
        {group && <Image source={group.mascot} style={{ width: 80, height: 80 }} />}
      </Row>
    </Pressable>
  );
}
function SkillArtwork({ height }: { height: number }) {
  // Figma "skill - chi tiết" (1002:5496): Reddy with a shield beside a crossed-out fire.
  return (
    <Image
      source={require('../../assets/figma/skill-detail.png')}
      accessibilityLabel="Reddy cầm khiên cạnh đám cháy bị gạch chéo"
      resizeMode="contain"
      style={{ width: '100%', height, borderRadius: 8 }}
    />
  );
}
export function SkillScreen({ id }: { id: ScreenId }) {
  const params = useLocalSearchParams<{ category?: string; title?: string; run?: string }>();
  const category = categories.find((c) => c.name === params.category) ?? categories[1];
  const title = params.title || 'An toàn khi có cháy';
  const { lessonsDone } = useDemo();
  const learner = useLearnerProgress();
  // The lesson to play next (all four done: the last one, to replay).
  const nextLesson = Math.min(4, lessonsDone + 1);
  if (id === 'skill-search') return <SkillSearch />;
  if (id === 'skill-category') {
    // "An toàn khi có cháy" is the playable course: its % is the learner's own, 25% per lesson
    // finished (4 lessons), instead of the design's sample value.
    const visible = skills
      .filter((skill) => skill.category === category.name)
      .map((skill) =>
        skill.title === 'An toàn khi có cháy'
          ? { ...skill, progress: lessonsDone * 25 }
          : { ...skill, progress: learner(skill.progress) },
      );
    const groupProgress = visible.length
      ? visible.reduce((sum, skill) => sum + skill.progress, 0) / visible.length
      : 0;
    return (
      <Screen title="Kỹ năng" tabs="skills" onBack={() => go('skills', {}, true)}>
        {/* Figma "Nhóm An toàn" (1002:5705) / "Nhóm Sức khỏe, Xã hội, Tự lập" (1951:6759, 6813,
            6867): the overview card shows the group's progress bar once a skill in it has begun. */}
        <View
          style={{
            backgroundColor: '#fff',
            borderWidth: 1,
            borderColor: themeColors.primaryBorder,
            borderRadius: 12,
            padding: 12,
            gap: 12,
          }}
        >
          <Row style={{ gap: 8 }}>
            <Image
              source={(skillGroups.find((g) => g.name === category.name) ?? skillGroups[0]).mascot}
              style={{ width: 62, height: 62 }}
            />
            <View style={{ flex: 1 }}>
              {/* Figma Heading/Title: Quicksand SemiBold 18/26. */}
              <T size={18} style={{ fontWeight: '600', lineHeight: 26 }}>
                {category.name}
              </T>
              <T muted size={12} style={{ lineHeight: 18 }}>
                {category.fullDescription}
              </T>
            </View>
          </Row>
          {groupProgress > 0 && <Progress value={groupProgress} height={6} />}
        </View>
        <Gap size={20} />
        <T bold size={16}>
          Danh sách kỹ năng
        </T>
        <View style={{ gap: 8, marginTop: 8 }}>
          {visible.map((skill) => (
            <SkillCard
              key={skill.title}
              {...skill}
              outlined
              onPress={() => go('skill-detail', { title: skill.title, category: category.name })}
            />
          ))}
        </View>
      </Screen>
    );
  }
  if (id === 'skill-detail')
    return (
      <Screen
        title={title}
        onBack={() => back('skills')}
        footer={
          <Button
            label={
              lessonsDone === 0 ? 'Bắt đầu học' : lessonsDone >= 4 ? 'Học lại' : 'Tiếp tục học'
            }
            onPress={() => go(`lesson-${nextLesson}` as ScreenId, { title })}
          />
        }
      >
        {/* Figma "skill - chi tiết" (1002:5491): intro, progress, then the lessons; gap 12. */}
        <View style={{ gap: 8 }}>
          <SkillArtwork height={144} />
          <T size={16} style={{ lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}>
            Luyện tập kỹ năng nhận biết nguy hiểm, tìm lối thoát và gọi trợ giúp an toàn qua các
            tình huống trong game.
          </T>
          <Row style={{ gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Progress value={(lessonsDone / 4) * 100} height={4} />
            </View>
            <T
              size={14}
              style={{ color: themeColors.primaryNavy, fontWeight: '600', lineHeight: 22 }}
            >
              {lessonsDone}/4 bài
            </T>
          </Row>
        </View>
        <Gap size={12} />
        <T bold size={16} style={{ lineHeight: 24 }}>
          Bài học
        </T>
        <View style={{ gap: 8, marginTop: 8 }}>
          {lessons.map((lesson, i) => (
            <LessonItem
              key={lesson}
              index={i + 1}
              title={
                i === 0
                  ? 'Nhận biết'
                  : i === 1
                    ? 'Kỹ năng thoát hiểm'
                    : i === 3
                      ? 'Kiểm tra'
                      : lesson
              }
              status={i < lessonsDone ? 'completed' : i === lessonsDone ? 'in_progress' : 'locked'}
              onPress={() => go(`lesson-${i + 1}` as ScreenId, { title })}
            />
          ))}
        </View>
      </Screen>
    );
  if (id === 'result') {
    // A finished game run (from the game player), else the Figma sample values.
    const run = parseRun(params.run);
    const score = run?.score ?? 80;
    const done = run ? Math.max(lessonsDone, run.won ? run.game : run.game - 1) : 3;
    const rewards: [string, number][] = [
      ['star', run?.reward?.stars ?? 20],
      ['piece', run?.reward?.pieces ?? (run && !run.won ? 5 : 20)],
    ];
    return (
      <Screen
        title="Kết quả"
        onBack={() => back('skill-detail')}
        footer={
          <>
            <Button
              label="Tiếp tục"
              onPress={() =>
                router.dismissTo({
                  pathname: '/[screen]',
                  params: { screen: 'skill-detail', title },
                })
              }
            />
            <Button
              label="Chơi lại"
              variant="outline"
              icon="rotate-ccw"
              onPress={() =>
                run ? router.replace(games[run.game].route) : go('lesson-1', { title }, true)
              }
            />
          </>
        }
      >
        {/* Figma UI "Kết quả" (1002:5716): score, stats, rewards and the lesson stepper. */}
        <View style={{ gap: 20 }}>
          <View style={{ gap: 8 }}>
            <View style={{ alignItems: 'center' }}>
              {/* Figma: Baloo 2 Bold 96/1.2, Yellow/500. */}
              <T num={700} size={96} style={{ lineHeight: 115, color: figma.yellow[500] }}>
                {score}
              </T>
              <Row style={{ gap: 5, height: 16 }}>
                <Icon name="trophy" size={16} color={colors.primary[800]} />
                <T size={14} style={{ lineHeight: 18 }}>
                  Điểm tốt nhất: {run?.best ?? 80}/100
                </T>
              </Row>
            </View>
            <Row style={{ gap: 8, alignItems: 'flex-start' }}>
              {(
                run?.stats ?? [
                  ['8/10', 'Câu đúng'],
                  ['2', 'Câu chưa đúng'],
                  ['04:30', 'Thời gian'],
                ]
              ).map(([value, label]) => (
                <View
                  key={label}
                  style={[L.box, { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 4 }]}
                >
                  <T bold size={20} style={{ lineHeight: 28, color: colors.primary[800] }}>
                    {value}
                  </T>
                  <T center size={14} style={{ lineHeight: 18 }}>
                    {label}
                  </T>
                </View>
              ))}
            </Row>
          </View>
          <View style={{ gap: 12 }}>
            <View style={{ gap: 4 }}>
              <Row between>
                <T bold size={16} style={{ lineHeight: 24 }}>
                  Phần thưởng
                </T>
                {run?.reward && (
                  <T bold size={14} style={{ lineHeight: 24, color: colors.primary[600] }}>
                    {run.reward.rating}
                  </T>
                )}
              </Row>
              <Row style={{ gap: 16 }}>
                {rewards.map(([kind, value]) => (
                  <Row
                    key={kind}
                    style={[
                      L.box,
                      figma.cardShadow,
                      { flex: 1, justifyContent: 'center', gap: 4, paddingVertical: 16 },
                    ]}
                  >
                    <T bold size={20} style={{ lineHeight: 28, color: colors.primary[800] }}>
                      + {value}
                    </T>
                    <Image
                      source={kind === 'star' ? rewardIcons.star : rewardIcons.piece}
                      accessibilityLabel={kind === 'star' ? 'sao' : 'mảnh'}
                      style={{ width: 32, height: 32 }}
                    />
                  </Row>
                ))}
              </Row>
              {run?.reward?.note ? (
                <T center size={14} style={{ lineHeight: 18 }}>
                  {run.reward.note}
                </T>
              ) : null}
            </View>
            <View style={{ gap: 4 }}>
              <T bold size={16} style={{ lineHeight: 24 }}>
                Tiến độ bài học
              </T>
              <View style={[L.box, { flexDirection: 'row', justifyContent: 'space-between' }]}>
                <View
                  style={{
                    position: 'absolute',
                    left: 45.5,
                    right: 45.5,
                    top: 21,
                    height: 2,
                    backgroundColor: colors.primary[600],
                  }}
                />
                {[1, 2, 3, 4].map((i) => (
                  <View key={i} style={{ width: 54, alignItems: 'center', gap: 4 }}>
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: i <= done ? colors.primary[700] : colors.primary[50],
                        borderWidth: i <= done ? 0 : 1,
                        borderColor: colors.primary[600],
                      }}
                    >
                      <Icon
                        name={i <= done ? 'check' : 'lock'}
                        size={18}
                        color={i <= done ? colors.primary[100] : colors.primary[700]}
                      />
                    </View>
                    <T size={14} style={{ fontWeight: '600', lineHeight: 22 }}>
                      Bài {i}
                    </T>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Screen>
    );
  }
  const step = Number(id.replace('lesson-', '')) || 1;
  // Texts of the Figma "Bài 1–4" frames. Game facts (timer, moves) follow the real games.
  const goals = [
    'Nhận biết được những đồ vật và hành động có thể gây nguy cơ cháy nổ trong môi trường xung quanh.',
    'Phân biệt được những việc nên làm và không nên làm khi phát hiện đám cháy.',
    'Biết lựa chọn hành động phù hợp và an toàn khi gặp tình huống cháy.',
    'Kiểm tra và củng cố kiến thức về cách nhận biết nguy cơ và xử lý khi xảy ra cháy.',
  ];
  // Figma "Game information" (1147:6490): time and reward, split by a 1px Border/light line.
  // Values follow the real games.
  const time = [
    { value: '5 phút', label: 'Thời gian' },
    { value: '34 lượt', label: 'Lượt đi' },
    { value: '5 phút', label: 'Thời gian' },
    { value: '5 phút', label: 'Thời gian' },
  ][step - 1];
  const reward = [8, 12, 20, 15][step - 1];
  const lessonTitle = ['Nhận biết', lessons[1], lessons[2], lessons[3]][step - 1];
  return (
    <Screen
      title={`Bài ${step}: ${lessonTitle}`}
      subtitle={`Bài ${step}`}
      onBack={() => back('skill-detail')}
      footer={
        <Button
          label={step > lessonsDone + 1 ? 'Chưa mở khoá' : 'Bắt đầu học'}
          disabled={step > lessonsDone + 1}
          onPress={() => router.push(games[Math.min(4, Math.max(1, step)) as GameNumber].route)}
        />
      }
    >
      <View style={{ gap: 16 }}>
        {/* Figma "Image" of Bài 1–4: Reddy in each lesson's scene. */}
        <Image
          source={lessonArt[step - 1]}
          accessibilityLabel={lessonArtLabels[step - 1]}
          resizeMode="contain"
          style={{ width: '100%', height: step === 4 ? 156 : 126, borderRadius: 8 }}
        />
        <View style={{ gap: 12 }}>
          <View style={{ gap: 4 }}>
            <T bold size={20} style={{ lineHeight: 28, color: colors.primary[800] }}>
              Mục tiêu
            </T>
            {/* Figma Bài 1–4 (1002:5514…): Body/B16 Medium 16/24. */}
            <T size={16} style={{ lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}>
              {goals[step - 1]}
            </T>
          </View>
          <View style={{ gap: 4 }}>
            <T bold size={20} style={{ lineHeight: 28, color: colors.primary[800] }}>
              Thông tin trò chơi
            </T>
            <View
              style={[
                L.box,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 0,
                  paddingVertical: 12,
                  borderRadius: 10,
                },
                figma.cardShadow,
              ]}
            >
              <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Row style={{ gap: 8, height: 22 }}>
                  <Image source={rewardIcons.time} style={{ width: 20, height: 20 }} />
                  <T bold size={16} style={{ lineHeight: 24 }}>
                    {time.value}
                  </T>
                </Row>
                <T size={14} style={{ lineHeight: 18 }}>
                  {time.label}
                </T>
              </View>
              <View style={{ width: 1, height: 36, backgroundColor: colors.primary[200] }} />
              <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Row style={{ gap: 4, height: 22 }}>
                  <T bold size={16} style={{ lineHeight: 24 }}>
                    {reward}
                  </T>
                  <Image
                    source={rewardIcons.piece}
                    accessibilityLabel="mảnh"
                    style={{ width: 20, height: 20 }}
                  />
                </Row>
                <T size={14} style={{ lineHeight: 18 }}>
                  Phần thưởng
                </T>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
// Figma "Image" of the Bài 1–4 frames (1629:8242, 1629:8255, 1629:8276, 1788:7616).
const lessonArt = [
  require('../../assets/figma/lesson-1.png'),
  require('../../assets/figma/lesson-2.png'),
  require('../../assets/figma/lesson-3.png'),
  require('../../assets/figma/lesson-4.png'),
];
const lessonArtLabels = [
  'Reddy cầm kính lúp tìm nguy cơ cháy',
  'Reddy chạy tới cửa thoát hiểm EXIT',
  'Reddy suy nghĩ cách xử lý tình huống cháy',
  'Reddy bên bảng kiểm tra đạt điểm 100',
];
// Figma game icons: the alarm clock, the red "mảnh" piece and the star.
const rewardIcons = {
  time: require('../../assets/figma/icon-time.png'),
  piece: require('../../assets/figma/icon-piece.png'),
  star: require('../../assets/figma/icon-star.png'),
};
// Figma info boxes: #FFFFFF fill, 1px #96DFFF border, radius 8, padding 8/12.
const L = StyleSheet.create({
  box: {
    backgroundColor: colors.neutral[50],
    borderWidth: 1,
    borderColor: colors.primary[200],
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
});
