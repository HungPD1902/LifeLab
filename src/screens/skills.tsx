import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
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
  Section,
  T,
} from '../components/ui';
import { colors, figma, themeColors } from '../design-system/tokens';
import { skills } from '../data/skills';
import {
  CategoryGrid,
  skillGroups,
  LearnResultItem,
  LessonItem,
  ScenarioDialogueBox,
  SkillCard,
  TaskCard,
} from '../components/content';
import { categories, lessons, tasks } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { games } from '../features/gamedoan/screens';
import { parseRun, runTexts } from '../features/gamedoan/result';

export function LibraryScreen() {
  return (
    <Screen
      title="Thư viện"
      tabs="skills"
      onBack={() => go('home', {}, true)}
      right={
        <IconButton name="search" label="Tìm kiếm kỹ năng" onPress={() => go('skill-search')} />
      }
    >
      <CategoryGrid />
      <Gap size={20} />
      <Section
        size={16}
        title="Gợi ý cho bạn"
        action="Xem tất cả"
        onPress={() => go('suggestions')}
      />
      <View style={{ gap: 8, marginTop: 4 }}>
        {skills
          .filter((skill) => ['An toàn khi có cháy', 'An toàn giao thông'].includes(skill.title))
          .map((skill) => (
            <SkillCard
              key={skill.title}
              {...skill}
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
          <TaskCard
            key={skill.title}
            task={skill}
            suggestion
            progressLabel="percent"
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
function SkillArtwork({ height }: { height: number }) {
  return (
    <Image
      source={require('../../assets/figma/onboarding-image-source.png')}
      accessibilityLabel="Ảnh minh họa đang chờ thiết kế"
      resizeMode="cover"
      style={{ width: '100%', height, borderRadius: 8 }}
    />
  );
}
export function SkillScreen({ id }: { id: ScreenId }) {
  const params = useLocalSearchParams<{ category?: string; title?: string; run?: string }>();
  const category = categories.find((c) => c.name === params.category) ?? categories[1];
  const title = params.title || 'An toàn khi có cháy';
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  if (id === 'skill-search') return <SkillSearch />;
  if (id === 'skill-category') {
    const visible = skills.filter((skill) => skill.category === category.name);
    return (
      <Screen title="Kỹ năng" tabs="skills" onBack={() => go('skills', {}, true)}>
        {/* Figma Card_skill_overview */}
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
              <T bold size={18}>
                {category.name}
              </T>
              <T muted size={12}>
                {category.fullDescription}
              </T>
            </View>
          </Row>
          <View>
            <Row style={{ justifyContent: 'flex-end', gap: 2 }}>
              <T num size={11} style={{ lineHeight: 16, letterSpacing: 0.33 }}>
                {category.done}/{category.count}
              </T>
              <T size={10}>kỹ năng đã học</T>
            </Row>
            <Progress value={(category.done / category.count) * 100} height={6} />
          </View>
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
        subtitle="Kỹ năng"
        onBack={() => back('skills')}
        footer={<Button label="Bắt đầu học" onPress={() => go('lesson-1', { title })} />}
      >
        <View style={{ gap: 12 }}>
          <SkillArtwork height={102} />
          <T size={12}>
            Luyện nhận biết nguy hiểm, tìm lối thoát và gọi trợ giúp an toàn qua các tình huống
            trong game.
          </T>
          <Row style={{ gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Progress value={25} height={4} />
            </View>
            <T num={600} size={14} style={{ color: themeColors.primaryNavy }}>
              1/4 bài
            </T>
          </Row>
        </View>
        <Gap size={8} />
        <T bold size={16}>
          Bạn sẽ học được
        </T>
        <View style={{ gap: 4, marginTop: 4 }}>
          {[
            'Nhận biết nguy cơ cháy',
            'Biết cách xử lý khi phát hiện cháy',
            'Biết cách gọi trợ giúp',
            'Biết cách tìm lối thoát hiểm',
          ].map((t) => (
            <LearnResultItem key={t} text={t} />
          ))}
        </View>
        <Gap size={8} />
        <T bold size={16}>
          Bài học
        </T>
        <View style={{ gap: 4, marginTop: 4 }}>
          {lessons.map((lesson, i) => (
            <LessonItem
              key={lesson}
              index={i + 1}
              title={i === 0 ? 'Nhận biết' : i === 3 ? 'Kiểm tra' : lesson}
              status={i === 0 ? 'completed' : i === 1 ? 'in_progress' : 'locked'}
              onPress={() => go(`lesson-${i + 1}` as ScreenId, { title })}
            />
          ))}
        </View>
      </Screen>
    );
  if (id === 'result') {
    // A finished game run (from the game player), else the Figma sample values.
    const run = parseRun(params.run);
    const texts = run ? runTexts[run.game] : runTexts[2];
    const score = run?.score ?? 80;
    const done = run ? (run.won ? run.game : run.game - 1) : 3;
    const summary = run
      ? run.won
        ? `Bạn đã hoàn thành ${texts.lesson}`
        : `Bạn chưa hoàn thành ${texts.lesson}. Thử lại nhé!`
      : 'Bạn đã hoàn thành Bài 3: Xử lý tình huống';
    return (
      <Screen
        title=""
        onBack={() => back('skill-detail')}
        footer={
          <>
            <Button
              label="Tiếp tục bài tiếp theo"
              onPress={() =>
                run ? router.replace(games[run.game].next) : go('skill-detail', { title }, true)
              }
            />
            <Button
              label="Chơi lại để cải thiện điểm"
              variant="outline"
              icon="rotate-ccw"
              onPress={() =>
                run ? router.replace(games[run.game].route) : go('lesson-1', { title }, true)
              }
            />
          </>
        }
      >
        {/* Figma "Kết quả": score block, stats, learning results, rewards, lesson stepper; gap 12. */}
        <View style={{ gap: 12 }}>
          <View style={{ alignItems: 'center', gap: 8 }}>
            <View style={{ alignItems: 'center' }}>
              <T bold size={16}>
                Điểm của bạn
              </T>
              <T num={600} size={64} style={{ lineHeight: 77, color: figma.yellow[500] }}>
                {score}
              </T>
              <Row style={{ gap: 5 }}>
                <Icon name="trophy" size={16} color={figma.muted} />
                <T size={10} style={{ color: figma.muted }}>
                  Điểm tốt nhất:{' '}
                  <T num={500} size={11} style={{ color: figma.muted }}>
                    {run?.best ?? 80}/100
                  </T>
                </T>
              </Row>
            </View>
            <T center size={12}>
              {summary}
            </T>
          </View>
          <Row style={{ gap: 8 }}>
            {(
              run?.stats ?? [
                ['8/10', 'Câu đúng'],
                ['2', 'Câu chưa đúng'],
                ['04:30', 'Thời gian'],
              ]
            ).map(([value, label]) => (
              <View
                key={label}
                style={[L.box, { flex: 1, alignItems: 'center', paddingHorizontal: 4 }]}
              >
                <T num={500} size={20}>
                  {value}
                </T>
                <T center size={12}>
                  {label}
                </T>
              </View>
            ))}
          </Row>
          <View style={{ gap: 4 }}>
            <T bold size={14} style={{ lineHeight: 22 }}>
              Kết quả học tập
            </T>
            <View style={[L.box, { padding: 12, gap: 10 }]}>
              {[
                ...texts.learned.map((text) => ['check', text]),
                ['', ''],
                ['rotate-ccw', texts.review],
              ].map(([icon, text], i) =>
                icon ? (
                  <Row key={text} style={{ gap: 5, paddingHorizontal: 4 }}>
                    <Icon name={icon} size={16} color={colors.primary[900]} />
                    <T size={12} style={{ flex: 1 }}>
                      {text}
                    </T>
                  </Row>
                ) : (
                  <View key={i} style={{ height: 1, backgroundColor: colors.primary[300] }} />
                ),
              )}
            </View>
          </View>
          <View style={{ gap: 4 }}>
            <T bold size={14} style={{ lineHeight: 22 }}>
              Phần thưởng nhận được
            </T>
            <Row style={{ gap: 16 }}>
              {[
                ['star', String(score), 'sao'],
                ['bar-chart-2', run && !run.won ? '5' : '20', 'mảnh'],
              ].map(([icon, value, unit]) => (
                <View key={unit} style={[L.box, { flex: 1, alignItems: 'center', gap: 4 }]}>
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={icon} size={20} color={colors.primary[700]} />
                  </View>
                  <T bold size={12}>
                    +{' '}
                    <T num={600} size={14}>
                      {value}
                    </T>{' '}
                    {unit}
                  </T>
                </View>
              ))}
            </Row>
          </View>
          <View style={{ gap: 4 }}>
            <T bold size={14} style={{ lineHeight: 22 }}>
              Tiến độ bài học
            </T>
            <View style={[L.box, { flexDirection: 'row', justifyContent: 'space-between' }]}>
              <View
                style={{
                  position: 'absolute',
                  left: 47,
                  right: 47,
                  top: 22,
                  height: 2,
                  backgroundColor: colors.primary[700],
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
                      backgroundColor: i <= done ? colors.primary[700] : colors.neutral[50],
                      borderWidth: i <= done ? 0 : 1,
                      borderColor: colors.primary[700],
                    }}
                  >
                    <Icon
                      name={i <= done ? 'check' : 'lock'}
                      size={18}
                      color={i <= done ? colors.primary[100] : colors.primary[600]}
                    />
                  </View>
                  <T size={10} style={i <= done ? undefined : { color: figma.muted }}>
                    Bài {i}
                  </T>
                </View>
              ))}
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
  const instructions = [
    ['Quan sát môi trường', 'Tìm những yếu tố có nguy cơ gây cháy nổ.'],
    ['Quan sát môi trường', 'Tìm con đường ngắn nhất để thoát hiểm'],
    [
      'Xem tình huống',
      'Chọn hành động phù hợp',
      'Nhận phản hồi về lựa chọn của mình.',
      'Tiếp tục xử lý các tình huống phát sinh.',
    ],
  ][step - 1];
  const info: { icon?: string; value?: string; unit?: string; label: string }[] = [
    step === 1
      ? { icon: 'clock', value: '90', unit: 'giây', label: 'Thời gian' }
      : step === 2
        ? { icon: 'clock', value: '30', unit: 'lượt', label: 'Lượt đi' }
        : { icon: 'clock', value: '5', unit: 'phút', label: 'Thời gian' },
    step === 4
      ? { icon: 'help-circle', value: '5-10', unit: 'câu', label: 'Số câu hỏi' }
      : { label: 'Độ khó: Vừa' },
    { value: String([8, 12, 20, 15][step - 1]), unit: 'mảnh', label: 'Phần thưởng' },
  ];
  const lessonTitle = ['Nhận biết', lessons[1], lessons[2], lessons[3]][step - 1];
  return (
    <Screen
      title={lessonTitle}
      subtitle={`Bài ${step}`}
      onBack={() => back('skill-detail')}
      footer={
        <Button
          label={step === 4 ? 'Kiểm tra' : step <= 2 ? 'Bắt đầu chơi' : 'Bắt đầu học'}
          onPress={() =>
            step <= 2
              ? router.push(step === 1 ? '/game' : '/game-2')
              : go(step >= 4 ? 'result' : (`lesson-${step + 1}` as ScreenId), { title })
          }
        />
      }
    >
      <View style={{ gap: 16 }}>
        {step <= 2 ? (
          <Image
            source={
              step === 1
                ? require('../../public/games/gamedoan/assets/visual/final.png')
                : require('../../assets/games/escape-map.png')
            }
            accessibilityLabel={
              step === 1
                ? 'Căn phòng trong game tìm nguy cơ gây cháy'
                : 'Bản đồ mê cung trong game thoát hiểm'
            }
            resizeMode="cover"
            style={{
              width: '100%',
              height: 102,
              borderRadius: 8,
              backgroundColor: step === 1 ? '#eee4f4' : '#c8c4e1',
            }}
          />
        ) : step === 3 ? (
          <ScenarioDialogueBox
            speaker="LifeLab Bạn đồng hành"
            dialogue="Khói qua khe cửa rồi... Mình nên làm gì bây giờ?"
            selectedIndex={quizChoice}
            onSelect={setQuizChoice}
            choices={[
              {
                text: 'Dùng khăn ướt bịt mũi miệng, cúi thấp người men theo tường thoát ra ngoài',
                correct: true,
              },
              { text: 'Mở toang cửa sổ và nhảy xuống đất ngay lập tức', correct: false },
              { text: 'Trốn vào gầm giường hoặc tủ quần áo đóng kín', correct: false },
            ]}
            explanation="Khói và khí độc bốc lên cao rất nguy hiểm. Dùng khăn ướt giúp lọc bớt khói và làm mát không khí, cúi thấp người sát sàn giúp hít thở không khí sạch hơn để thoát ra ngoài an toàn!"
          />
        ) : (
          // Figma "Illustration placeholder": 5 topic tiles, 94×74, wrapped and centred.
          <View
            style={{
              borderWidth: 1,
              borderColor: '#4A4A4A',
              borderStyle: 'dashed',
              borderRadius: 10,
              backgroundColor: '#FAFAFA',
              paddingHorizontal: 8,
              paddingVertical: 10,
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Row style={{ width: '100%', gap: 6 }}>
              <View style={{ width: 16, height: 3, borderRadius: 2, backgroundColor: '#8A8A8A' }} />
              <T
                bold
                size={11}
                style={{ color: '#555555', lineHeight: 13, textTransform: 'uppercase' }}
              >
                Tổng hợp kiến thức phòng cháy chữa cháy
              </T>
            </Row>
            {[
              ['Biển thoát hiểm', 'navigation'],
              ['Gọi trợ giúp', 'phone-call'],
              ['Bình chữa cháy', 'shield'],
              ['Lối thoát hiểm', 'log-out'],
              ['Đám cháy', 'zap'],
            ].map(([label, icon]) => (
              <View
                key={label}
                style={{
                  width: 94,
                  height: 74,
                  padding: 7,
                  gap: 5,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: '#C9C9C9',
                  backgroundColor: '#FFFFFF',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={icon} size={25} color="#555555" />
                <T center size={9.5} style={{ color: '#555555', lineHeight: 11 }}>
                  {label}
                </T>
              </View>
            ))}
          </View>
        )}
        <View style={{ gap: 12 }}>
          <View style={{ gap: 4 }}>
            <T bold size={16}>
              Mục tiêu
            </T>
            <T size={12}>{goals[step - 1]}</T>
          </View>
          {step < 4 && (
            <View
              style={[
                L.box,
                { paddingHorizontal: 12, paddingVertical: 8, gap: 4, borderRadius: 10 },
              ]}
            >
              {/* Figma "How to play": Note/Label title, 20px step markers, Body/B12 Light copy. */}
              <T bold size={14} style={{ lineHeight: 22 }}>
                Cách chơi
              </T>
              <View style={{ gap: 8 }}>
                {instructions.map((text, i) => (
                  <Row key={text + i} style={{ gap: 8 }}>
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: colors.primary[900],
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <T num={600} size={12.5} style={{ lineHeight: 18 }}>
                        {i + 1}
                      </T>
                    </View>
                    <T size={12} style={{ flex: 1, lineHeight: 18 }}>
                      {text}
                    </T>
                  </Row>
                ))}
              </View>
            </View>
          )}
          <View style={{ gap: 8 }}>
            <T bold size={16}>
              Thông tin trò chơi
            </T>
            <View
              style={[
                L.box,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 0,
                  borderRadius: 10,
                },
              ]}
            >
              {info.map((item, i) => (
                <Row key={item.label} style={{ flex: 1, gap: 0 }}>
                  {i > 0 && (
                    <View style={{ width: 1, height: 30, backgroundColor: colors.primary[300] }} />
                  )}
                  <View style={{ flex: 1, alignItems: 'center', gap: item.value ? 4 : 8 }}>
                    {item.value ? (
                      <Row style={{ gap: 4, height: 22 }}>
                        {item.icon && (
                          <Icon name={item.icon} size={16} color={colors.primary[700]} />
                        )}
                        <T num={600} size={15} style={{ color: colors.primary[800] }}>
                          {item.value}
                        </T>
                        <T bold size={14} style={{ color: colors.primary[800], lineHeight: 22 }}>
                          {item.unit}
                        </T>
                      </Row>
                    ) : (
                      <Row style={{ gap: 4, marginTop: 10 }}>
                        {[0, 1, 2].map((d) => (
                          <View
                            key={d}
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              backgroundColor: d === 0 ? colors.primary[800] : '#ADAFB1',
                            }}
                          />
                        ))}
                      </Row>
                    )}
                    <T size={10} style={{ color: figma.muted, lineHeight: 15 }}>
                      {item.label}
                    </T>
                  </View>
                </Row>
              ))}
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
// Figma info boxes: #FFFFFF fill, 1px #A0C2FF border, radius 8, padding 8/12.
const L = StyleSheet.create({
  box: {
    backgroundColor: colors.neutral[50],
    borderWidth: 1,
    borderColor: colors.primary[300],
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
});
