import type { ReactNode } from 'react';
import { Image, Pressable, View } from 'react-native';
import { categories, tasks } from '../data/content';
import { go } from '../navigation';
import { useDesign, usePalette } from '../design-system/theme';
import { colors, figma, radius, themeColors } from '../design-system/tokens';
import { Badge, Button, C, Card, Gap, Icon, Progress, Row, S, T } from './ui';

// Figma skill groups, in the order and colours of the Home/Library grids.
export const skillGroups = [
  {
    name: 'An toàn',
    count: 12,
    bg: figma.red[100],
    mascot: require('../../assets/figma/mascot-an-toan.png'),
  },
  {
    name: 'Tự lập',
    count: 8,
    bg: figma.yellow[100],
    mascot: require('../../assets/figma/mascot-tu-lap.png'),
  },
  {
    name: 'Sức khỏe',
    label: 'Sức khoẻ',
    count: 12,
    bg: 'rgba(223,235,255,0.65)',
    mascot: require('../../assets/figma/mascot-suc-khoe.png'),
  },
  {
    name: 'Xã hội',
    count: 9,
    bg: figma.purple[100],
    mascot: require('../../assets/figma/mascot-xa-hoi.png'),
  },
] as const;

/** Figma "skill-groups-grid": white r14 panel, 2x2 skill_card tiles with mascots. */
export function SkillGroupGrid({ counts = false }: { counts?: boolean }) {
  return (
    <View
      style={{
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 8,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
      }}
    >
      {skillGroups.map((group) => (
        <Pressable
          key={group.name}
          accessibilityRole="button"
          accessibilityLabel={group.name}
          onPress={() => go('skill-category', { category: group.name })}
          style={({ pressed }) => [
            {
              width: '48.5%',
              flexGrow: 1,
              height: 80,
              borderRadius: 10,
              padding: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              backgroundColor: group.bg,
              shadowColor: '#3E91FE',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.23,
              shadowRadius: 2.1,
              elevation: 2,
            },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Image source={group.mascot} style={{ width: 64, height: 64 }} />
          <View>
            <T bold size={16}>
              {'label' in group ? group.label : group.name}
            </T>
            {counts && (
              <Row style={{ gap: 2 }}>
                <T num size={14} style={{ lineHeight: 18 }}>
                  {group.count}
                </T>
                <T size={12}>kỹ năng</T>
              </Row>
            )}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

export function CategoryGrid({ descriptions = false }: { descriptions?: boolean }) {
  const design = useDesign();
  const palette = usePalette();
  if (design) return <SkillGroupGrid counts={!descriptions} />;
  return (
    <View style={S.grid}>
      {categories.map((cat) => (
        <Card
          key={cat.name}
          onPress={() => go('skill-category', { category: cat.name })}
          label={cat.name}
          style={{
            width: '48%',
            flexGrow: 1,
            gap: 10,
            backgroundColor: descriptions ? '#fff' : '#fafafa',
          }}
        >
          <Row between>
            <View style={{ padding: 8, borderRadius: 8, backgroundColor: '#eee' }}>
              <Icon name={cat.icon} color={palette.muted} />
            </View>
            {!descriptions && <Icon name="chevron-right" size={14} color="#999" />}
          </Row>
          <View>
            <T bold>{cat.name}</T>
            <T size={11} muted>
              {descriptions ? cat.description : `${cat.count} kỹ năng`}
            </T>
          </View>
          {!descriptions && <Progress value={(cat.done / cat.count) * 100} height={4} />}
        </Card>
      ))}
    </View>
  );
}
export function TaskCard({
  task = tasks[0],
  onPress,
  compact = false,
  suggestion = false,
  progressLabel,
}: {
  task?: (typeof tasks)[number];
  onPress?: () => void;
  compact?: boolean;
  suggestion?: boolean;
  /** Figma shows "2/4 bài đã học" on Home/tasks, "Tiến độ" on Gợi ý and a % in search. */
  progressLabel?: 'lessons' | 'title' | 'percent';
}) {
  const done = task.progress === 100;
  const inProgress = task.progress > 0 && !done;
  const design = useDesign();
  if (!design) return <WireframeTaskCard task={task} compact={compact} onPress={onPress} />;
  const open = onPress ?? (() => go('skill-detail', { title: task.title }));
  const group = skillGroups.find((g) => g.name === task.category);
  const status = done
    ? { text: 'Hoàn thành', color: figma.green[400] }
    : inProgress
      ? { text: 'Đang học', color: colors.primary[700] }
      : { text: 'Chưa học', color: colors.neutral[500] };
  const action = done ? 'Xem lại' : inProgress ? 'Tiếp tục' : 'Bắt đầu';
  const label = progressLabel ?? (suggestion ? 'title' : 'lessons');

  // Figma final Card_task: white, 1px Border/Light, radius 16, padding 12/20, gap 8,
  // "card" shadow; chip + status, 14/22 title with mascot, then due date and a 32 button.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={task.title}
      onPress={open}
      style={({ pressed }) => [
        {
          borderRadius: radius.card,
          paddingVertical: 12,
          paddingHorizontal: 20,
          gap: 8,
          backgroundColor: '#fff',
          borderWidth: 1,
          borderColor: colors.primary[300],
          ...figma.cardShadow,
        },
        pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
      ]}
    >
      <Row between style={{ height: 20 }}>
        <Badge>{task.category === 'Sức khỏe' ? 'Sức khoẻ' : task.category}</Badge>
        {!compact && (
          <Row style={{ gap: 2 }}>
            {done ? (
              <Icon name="check" size={12} color={status.color} />
            ) : (
              <View style={{ width: 12, alignItems: 'center' }}>
                <View
                  style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: status.color }}
                />
              </View>
            )}
            <T size={10} style={{ color: status.color, lineHeight: 16 }}>
              {status.text}
            </T>
          </Row>
        )}
      </Row>
      <Row style={{ gap: inProgress && !compact ? 16 : 8, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <T size={14} style={{ fontWeight: '500', lineHeight: 22 }}>
            {task.title}
          </T>
          {inProgress && !compact && !suggestion && (
            <View style={{ paddingRight: label === 'percent' ? 0 : 16 }}>
              {label === 'percent' ? (
                <Progress value={task.progress} showValue />
              ) : (
                <>
                  <Row style={{ justifyContent: 'flex-end', gap: 2 }}>
                    {label === 'title' ? (
                      <T size={10}>Tiến độ</T>
                    ) : (
                      <>
                        <T num size={11} style={{ lineHeight: 16, letterSpacing: 0.33 }}>
                          2/4
                        </T>
                        <T size={10} style={{ lineHeight: 15, fontWeight: '300' }}>
                          bài đã học
                        </T>
                      </>
                    )}
                  </Row>
                  <Progress value={task.progress} height={6} />
                </>
              )}
            </View>
          )}
        </View>
        {group && (
          <Image
            source={group.mascot}
            style={{ width: compact ? 54 : 56, height: compact ? 54 : 56 }}
          />
        )}
      </Row>
      <Row between style={{ minHeight: 32, flexDirection: suggestion ? 'row-reverse' : 'row' }}>
        {suggestion ? (
          <View style={{ flex: 1 }} />
        ) : (
          <Row style={{ gap: 4 }}>
            <Icon name="calendar" size={16} color={colors.primary[900]} />
            <T size={10} style={{ lineHeight: 15, fontWeight: '300' }}>
              {done ? 'Hoàn thành:' : 'Hạn:'}
            </T>
            <T num size={11} style={{ letterSpacing: 0.33 }}>
              {task.due}
            </T>
          </Row>
        )}
        <View
          style={{
            height: 32,
            paddingHorizontal: 20,
            borderRadius: radius.buttonSmall,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: inProgress ? colors.primary[400] : '#fff',
            borderWidth: inProgress ? 0 : 1,
            borderColor: colors.primary[700],
            borderBottomWidth: 3,
            borderBottomColor: inProgress ? colors.primary[800] : colors.primary[700],
          }}
        >
          <T
            size={12}
            style={{ color: inProgress ? '#fff' : colors.primary[700], fontWeight: '500' }}
          >
            {action}
          </T>
        </View>
      </Row>
    </Pressable>
  );
}

function WireframeTaskCard({
  task = tasks[0],
  onPress,
  compact = false,
}: {
  task?: (typeof tasks)[number];
  onPress?: () => void;
  compact?: boolean;
}) {
  const done = task.progress === 100;
  return (
    <Card
      style={{
        gap: compact ? 8 : 10,
        padding: compact ? 14 : 16,
        borderColor: task.progress > 0 && !done ? '#404040' : C.line,
        backgroundColor: done ? '#dedede' : '#fff',
      }}
      onPress={onPress}
      label={task.title}
    >
      {compact ? (
        <Row between>
          <T bold size={13} style={{ flex: 1 }}>
            {task.title}
          </T>
          <Badge>{task.category.toUpperCase()}</Badge>
        </Row>
      ) : (
        <>
          <Row between>
            <Badge>{task.category.toUpperCase()}</Badge>
            {!compact && (
              <T size={10} muted={done}>
                {done ? '✓ ' : '• '}
                {task.status}
              </T>
            )}
          </Row>
          <T bold size={16}>
            {task.title}
          </T>
        </>
      )}
      <T muted size={12}>
        {task.className}
      </T>
      {task.progress > 0 && <Progress value={task.progress} label="Tiến độ" />}
      <Row between>
        <Row style={{ gap: 4 }}>
          <Icon name="clock" size={13} color="#888" />
          <T muted size={11}>
            Hạn: {task.due}
          </T>
        </Row>
        <Button
          small
          variant={compact || (task.progress > 0 && !done) ? 'primary' : 'outline'}
          label={done ? 'Xem lại' : task.progress ? 'Tiếp tục' : 'Bắt đầu'}
          onPress={onPress ?? (() => go('skill-detail'))}
        />
      </Row>
    </Card>
  );
}
export function SkillCard({
  title,
  description,
  progress = 0,
  onPress,
  outlined,
}: {
  title: string;
  description?: string;
  progress?: number;
  onPress: () => void;
  /** Skill list variant: #FFFFFF fill, 1px #A0C2FF outline and a status chip. */
  outlined?: boolean;
}) {
  const design = useDesign();
  if (design)
    // Figma Card_Skill: white r8, 12/16 padding, title 16/24, small progress, 20px chevron.
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={onPress}
        style={({ pressed }) => [
          {
            backgroundColor: '#fff',
            borderRadius: 8,
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          },
          outlined
            ? [
                // Skill-list Card_Skill: white, 1px #A0C2FF, 12/8 padding, card shadow.
                figma.cardShadow,
                {
                  backgroundColor: '#fff',
                  borderWidth: 1,
                  borderColor: colors.primary[300],
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                },
              ]
            : figma.cardShadow,
          pressed && { opacity: 0.85 },
        ]}
      >
        <View style={{ flex: 1, gap: outlined ? 4 : 12 }}>
          <T size={outlined ? 14 : 16} numberOfLines={outlined ? 1 : undefined}>
            {title}
          </T>
          <Row between style={{ gap: 16 }}>
            <View style={outlined ? { flex: 1 } : { width: 150 }}>
              <Progress value={progress} showValue />
            </View>
            {outlined && (
              <Badge tone={progress === 100 ? 'green' : progress ? 'default' : 'disable'}>
                {progress === 100 ? 'Hoàn thành' : progress ? 'Đang học' : 'Chưa học'}
              </Badge>
            )}
          </Row>
        </View>
        <Icon name="chevron-right" size={20} />
      </Pressable>
    );
  return (
    <Card label={title} onPress={onPress} style={{ padding: 14, gap: 8 }}>
      <Row>
        <View style={{ flex: 1 }}>
          <T size={14}>{title}</T>
          <T muted size={11}>
            {description}
          </T>
        </View>
        <Icon name="chevron-right" size={16} color={colors.primary[600]} />
      </Row>
      <Row style={{ gap: 10 }}>
        <View style={{ width: 90 }}>
          <Progress value={progress} height={4} />
        </View>
        <T size={10} style={{ color: colors.primary[800] }}>
          {progress}%
        </T>
        <Badge>{progress === 100 ? 'Hoàn thành' : progress ? 'Đang học' : 'Chưa học'}</Badge>
      </Row>
    </Card>
  );
}
export function ClassCard({
  name,
  role = 'owner',
  onPress,
}: {
  name: string;
  role?: 'owner' | 'member';
  onPress?: () => void;
}) {
  // Figma Card_class: #FFFFFF, 1px #A0C2FF, radius 10, padding 8, 72px image, 16px title.
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={name}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.primary[300],
        backgroundColor: colors.primary[100],
      }}
    >
      <Image
        source={require('../../assets/figma/class-cover.png')}
        style={{ width: 72, height: 72 }}
        resizeMode="contain"
      />
      <View style={{ flex: 1, gap: 4 }}>
        <T bold size={16} numberOfLines={1}>
          {name}
        </T>
        <Row between style={{ alignItems: 'center', gap: 4 }}>
          <View>
            {[
              ['users', '32', 'thành viên'],
              ['clipboard', '5', 'nhiệm vụ'],
            ].map(([icon, n, label]) => (
              <Row key={label} style={{ gap: 4 }}>
                <Icon name={icon} size={16} color={colors.primary[900]} />
                <T size={10}>
                  <T num={500} size={11}>
                    {n}
                  </T>{' '}
                  {label}
                </T>
              </Row>
            ))}
          </View>
          <Badge tone={role === 'owner' ? 'default' : 'green'}>
            {role === 'owner' ? 'Lớp của tôi' : 'Đã tham gia'}
          </Badge>
        </Row>
      </View>
      {onPress && <Icon name="chevron-right" color={colors.primary[600]} size={24} />}
    </Pressable>
  );
}

export function MemberRow({
  name,
  progress,
  onPress,
  subtitle = 'Học viên',
  right,
}: {
  name: string;
  progress?: number;
  onPress?: () => void;
  subtitle?: string;
  right?: ReactNode;
}) {
  // Figma "Row_progress+icon": 40px avatar, Medium 14 name, 12 caption, 84px bar + %, "more".
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={name}
      onPress={onPress}
      style={{
        padding: 8,
        gap: 10,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: colors.primary[300],
      }}
    >
      <View
        style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[200] }}
      />
      <View style={{ flex: 1 }}>
        <T bold size={14} style={{ lineHeight: 22 }}>
          {name}
        </T>
        <T size={12} style={{ color: figma.muted }}>
          {subtitle}
        </T>
      </View>
      {progress !== undefined && (
        <Row style={{ gap: 8, width: 120 }}>
          <View style={{ flex: 1 }}>
            <Progress value={progress} height={4} />
          </View>
          <T num={600} size={14} style={{ color: colors.primary[800], lineHeight: 18 }}>
            {progress}%
          </T>
        </Row>
      )}
      {right ?? (progress !== undefined && <Icon name="more-horizontal" size={16} />)}
    </Pressable>
  );
}
export function SuggestionsList() {
  const suggestions = [
    { title: 'Nhận biết nguy cơ cháy', category: 'An toàn', duration: '3 phút' },
    { title: 'Sơ cứu vết trầy xước', category: 'Sức khỏe', duration: '2 phút' },
  ];
  return (
    <View style={{ gap: 12 }}>
      {suggestions.map((item) => (
        <Pressable
          key={item.title}
          accessibilityRole="button"
          accessibilityLabel={item.title}
          onPress={() => go('skill-detail', { title: item.title })}
          style={{
            backgroundColor: '#FFFFFF',
            borderWidth: 1.5,
            borderColor: '#2763CA',
            borderRadius: 16,
            padding: 16,
            gap: 8,
          }}
        >
          <Row between style={{ alignItems: 'center' }}>
            <T bold size={16} style={{ color: '#002B76' }}>
              {item.title}
            </T>
            <Icon name="chevron-right" size={20} color="#2763CA" />
          </Row>
          <Row style={{ alignItems: 'center', gap: 8, marginTop: 4 }}>
            <Badge>{item.category}</Badge>
            <T size={13} style={{ color: '#6B7280' }}>
              {item.duration}
            </T>
          </Row>
        </Pressable>
      ))}
    </View>
  );
}
export function RankingContent() {
  // Figma "Xếp hạng": podium on #FFFFFF, then Row_bxh rows; "Bạn" row highlighted.
  const row = (rank: number, name: string, score: string, me = false) => (
    <Row
      key={name}
      style={[
        { padding: 8, gap: 10, minHeight: 57 },
        me
          ? {
              marginTop: 8,
              borderRadius: 12,
              backgroundColor: colors.primary[200],
              borderWidth: 1,
              borderBottomWidth: 3,
              borderColor: colors.primary[700],
            }
          : { borderBottomWidth: 1, borderBottomColor: colors.primary[300] },
      ]}
    >
      <T num={600} size={15} center style={{ width: 22, lineHeight: 22 }}>
        {rank}
      </T>
      <View
        style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[200] }}
      />
      <View style={{ flex: 1 }}>
        <T bold size={14} style={{ lineHeight: 22 }}>
          {name}
        </T>
        {me && (
          <T size={10} style={{ color: figma.muted }}>
            Vị trí của bạn
          </T>
        )}
      </View>
      <Row style={{ gap: 4 }}>
        <T num={600} size={15} style={{ color: colors.primary[800], lineHeight: 22 }}>
          {score}
        </T>
        <T bold size={14} style={{ color: colors.primary[800], lineHeight: 22 }}>
          sao
        </T>
      </Row>
    </Row>
  );
  return (
    <>
      <Row
        style={{
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          paddingVertical: 20,
          paddingHorizontal: 16,
          marginHorizontal: -20,
          backgroundColor: colors.primary[100],
          borderBottomWidth: 1,
          borderBottomColor: colors.primary[300],
        }}
      >
        {(
          [
            ['Tuấn', '1,100', 2],
            ['Hà', '1,250', 1],
            ['Mai', '980', 3],
          ] as const
        ).map(([name, score, rank]) => {
          const first = rank === 1;
          const size = first ? 72 : 56;
          return (
            <View key={name} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
              <View style={{ width: size + 4, height: size + 4, alignItems: 'center' }}>
                <View
                  style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: first ? colors.primary[300] : colors.primary[200],
                    borderWidth: 2,
                    borderColor: first ? colors.primary[800] : '#80ADFF',
                  }}
                />
                <View
                  style={{
                    position: 'absolute',
                    bottom: -6,
                    width: first ? 26 : 22,
                    height: first ? 26 : 22,
                    borderRadius: 13,
                    backgroundColor: first ? colors.primary[800] : colors.primary[300],
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <T num={600} size={first ? 14 : 12} style={{ color: '#FFFFFF', lineHeight: 18 }}>
                    {rank}
                  </T>
                </View>
              </View>
              <View style={{ alignItems: 'center', gap: 2 }}>
                <T bold size={first ? 16 : 14}>
                  {name}
                </T>
                <T
                  size={10}
                  style={{ color: colors.primary[700], fontWeight: '400', lineHeight: 16 }}
                >
                  {score} sao
                </T>
              </View>
            </View>
          );
        })}
      </Row>
      <Gap size={8} />
      {row(4, 'An', '820')}
      {row(5, 'Ngọc', '790')}
      {row(6, 'Huy', '760')}
      {row(7, 'Văn', '740')}
      {row(8, 'Bạn', '720', true)}
    </>
  );
}

export function MascotStageCard({
  category = 'An toàn',
  stage = 2,
  maxStage = 3,
  currentExp = 70,
  maxExp = 100,
  onPress,
}: {
  category?: string;
  stage?: number;
  maxStage?: number;
  currentExp?: number;
  maxExp?: number;
  onPress?: () => void;
}) {
  const palette = usePalette();
  const design = useDesign();
  return (
    <Card
      onPress={onPress}
      label={`Mascot ${category}`}
      style={{
        padding: 16,
        gap: 12,
        backgroundColor: design ? themeColors.surface : palette.cardBg,
        borderColor: palette.line,
        borderWidth: 1,
      }}
    >
      <Row between>
        <Badge>{`Giai đoạn ${stage}/${maxStage}`}</Badge>
        <T bold size={12} style={{ color: themeColors.primary }}>
          {category}
        </T>
      </Row>
      <View
        style={{
          height: 140,
          borderRadius: 12,
          backgroundColor: design ? themeColors.primaryLight : palette.light,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <Icon name="smile" size={48} color={themeColors.primary} />
        <T bold size={15} style={{ color: themeColors.primaryDark }}>
          Mascot đồng hành
        </T>
      </View>
      <View style={{ gap: 6 }}>
        <Row between>
          <T muted size={11}>
            Tiến độ tiến hóa
          </T>
          <T bold size={11} style={{ color: themeColors.primaryNavy }}>
            {currentExp} / {maxExp} mảnh
          </T>
        </Row>
        <Progress value={(currentExp / maxExp) * 100} height={8} />
        <T muted center size={10}>
          Hoàn thành bài tập để nhận mảnh ghép nâng cấp
        </T>
      </View>
    </Card>
  );
}

export function StreakWeekBadge({
  streakDays = 7,
  days = [
    { day: 'T2', active: true },
    { day: 'T3', active: true },
    { day: 'T4', active: true },
    { day: 'T5', active: true },
    { day: 'T6', active: true },
    { day: 'T7', active: true },
    { day: 'CN', active: true, today: true },
  ],
}: {
  streakDays?: number;
  days?: { day: string; active: boolean; today?: boolean }[];
}) {
  const palette = usePalette();
  return (
    <Card
      style={{
        padding: 16,
        gap: 12,
        backgroundColor: palette.cardBg,
        borderColor: themeColors.fireSoft,
        borderWidth: 1,
      }}
    >
      <Row between>
        <Row style={{ gap: 8 }}>
          <View
            style={{
              padding: 6,
              borderRadius: 16,
              backgroundColor: themeColors.fireSoft,
            }}
          >
            <Icon name="zap" size={18} color={themeColors.fireOrange} />
          </View>
          <View>
            <T bold size={15}>
              {streakDays} ngày học liên tiếp!
            </T>
            <T muted size={11}>
              Duy trì thói quen học tập mỗi ngày
            </T>
          </View>
        </Row>
      </Row>
      <Row between style={{ marginTop: 4 }}>
        {days.map((item, idx) => (
          <View key={idx} style={{ alignItems: 'center', gap: 6 }}>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: item.active ? themeColors.fireSoft : palette.light,
                borderWidth: item.today ? 2 : 1,
                borderColor: item.today
                  ? themeColors.fireOrange
                  : item.active
                    ? themeColors.fireSoft
                    : palette.line,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon
                name={item.active ? 'zap' : 'circle'}
                size={14}
                color={item.active ? themeColors.fireOrange : palette.muted}
              />
            </View>
            <T bold={item.today} muted={!item.today} size={11}>
              {item.day}
            </T>
          </View>
        ))}
      </Row>
    </Card>
  );
}

export function StarScoreBanner({
  score = 85,
  maxScore = 100,
  stars = 80,
  shards = 20,
  lessonTitle = 'Bài 3: Xử lý tình huống',
}: {
  score?: number;
  maxScore?: number;
  stars?: number;
  shards?: number;
  lessonTitle?: string;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 10, marginVertical: 12 }}>
      <T center size={15} muted>
        Điểm số của bạn
      </T>
      <View
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          backgroundColor: themeColors.primaryLight,
          borderWidth: 3,
          borderColor: themeColors.primary,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <T bold size={34} style={{ color: themeColors.primary }}>
          {score}
        </T>
        <T size={11} muted>
          /{maxScore}
        </T>
      </View>
      <T bold size={13} style={{ color: themeColors.successText }}>
        ♧ Điểm tốt nhất: {score}/{maxScore}
      </T>
      <T muted size={12}>
        Bạn đã hoàn thành {lessonTitle}
      </T>
      <Row style={{ gap: 10, marginTop: 6 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: 20,
            backgroundColor: themeColors.starSoft,
            borderWidth: 1,
            borderColor: '#F0D59D',
          }}
        >
          <Icon name="star" size={16} color={themeColors.starGold} />
          <T bold size={13} style={{ color: themeColors.starText }}>
            +{stars} Sao BXH
          </T>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: 20,
            backgroundColor: themeColors.primaryLight,
            borderWidth: 1,
            borderColor: themeColors.border,
          }}
        >
          <Icon name="gift" size={16} color={themeColors.primary} />
          <T bold size={13} style={{ color: themeColors.primaryNavy }}>
            +{shards} Mảnh Mascot
          </T>
        </View>
      </Row>
    </View>
  );
}

export function ScenarioDialogueBox({
  speaker = 'LifeLab',
  dialogue = 'Khói qua khe cửa rồi... Mình nên làm gì bây giờ?',
  choices,
  onSelect,
  selectedIndex,
  explanation,
}: {
  speaker?: string;
  dialogue: string;
  choices: { text: string; correct: boolean }[];
  onSelect?: (index: number) => void;
  selectedIndex?: number | null;
  explanation?: string;
}) {
  const palette = usePalette();
  return (
    <View style={{ gap: 14 }}>
      {/* Speech bubble */}
      <View
        style={{
          padding: 16,
          borderRadius: 16,
          backgroundColor: themeColors.primaryLight,
          borderWidth: 1,
          borderColor: themeColors.border,
          position: 'relative',
        }}
      >
        <Row style={{ gap: 8, marginBottom: 6 }}>
          <View
            style={{
              padding: 4,
              borderRadius: 12,
              backgroundColor: themeColors.surface,
            }}
          >
            <Icon name="message-circle" size={16} color={themeColors.primary} />
          </View>
          <T bold size={13} style={{ color: themeColors.primaryDark }}>
            {speaker}
          </T>
        </Row>
        <T bold size={16} style={{ color: themeColors.primaryDark, lineHeight: 22 }}>
          {dialogue}
        </T>
      </View>

      {/* Choices list */}
      <View style={{ gap: 10 }}>
        {choices.map((choice, i) => {
          const isSelected = selectedIndex === i;
          let bg = palette.cardBg;
          let border = palette.line;
          let textColor = palette.ink;

          if (isSelected) {
            if (choice.correct) {
              bg = themeColors.successGreen;
              border = themeColors.successText;
              textColor = themeColors.successText;
            } else {
              bg = themeColors.errorSoft;
              border = themeColors.errorRed;
              textColor = themeColors.errorRed;
            }
          }

          return (
            <Card
              key={i}
              onPress={() => onSelect?.(i)}
              label={choice.text}
              style={{
                padding: 14,
                backgroundColor: bg,
                borderColor: border,
                borderWidth: isSelected ? 2 : 1,
              }}
            >
              <Row style={{ gap: 10 }}>
                <View
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 13,
                    borderWidth: 1,
                    borderColor: border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSelected
                      ? choice.correct
                        ? themeColors.successText
                        : themeColors.errorRed
                      : themeColors.surface,
                  }}
                >
                  <T
                    bold
                    size={12}
                    style={{
                      color: isSelected ? themeColors.surface : palette.muted,
                    }}
                  >
                    {String.fromCharCode(65 + i)}
                  </T>
                </View>
                <T bold={isSelected} size={14} style={{ flex: 1, color: textColor }}>
                  {choice.text}
                </T>
                {isSelected && (
                  <Icon
                    name={choice.correct ? 'check-circle' : 'alert-circle'}
                    size={18}
                    color={choice.correct ? themeColors.successText : themeColors.errorRed}
                  />
                )}
              </Row>
            </Card>
          );
        })}
      </View>

      {/* Explanation when selected */}
      {selectedIndex != null && explanation && (
        <Card
          style={{
            padding: 12,
            backgroundColor: themeColors.primarySoft,
            borderColor: themeColors.primaryLight,
            gap: 6,
          }}
        >
          <Row style={{ gap: 6 }}>
            <Icon name="info" size={16} color={themeColors.primary} />
            <T bold size={13} style={{ color: themeColors.primary }}>
              Giải thích kiến thức
            </T>
          </Row>
          <T size={12} style={{ color: themeColors.textSecondary, lineHeight: 18 }}>
            {explanation}
          </T>
        </Card>
      )}
    </View>
  );
}

export type LessonStatus = 'completed' | 'in_progress' | 'locked';

export function LessonItem({
  index = 1,
  title = 'Nhận biết',
  status = 'in_progress',
  subtitle,
  onPress,
}: {
  index?: number;
  title: string;
  status?: LessonStatus | 'Đã hoàn thành' | 'Đang học' | 'Chưa mở khoá';
  subtitle?: string;
  onPress?: () => void;
}) {
  const normalizedStatus: LessonStatus =
    status === 'completed' || status === 'Đã hoàn thành'
      ? 'completed'
      : status === 'in_progress' || status === 'Đang học'
        ? 'in_progress'
        : 'locked';

  const statusLabel =
    subtitle ??
    (normalizedStatus === 'completed'
      ? 'Đã hoàn thành'
      : normalizedStatus === 'in_progress'
        ? 'Đang học'
        : 'Chưa mở khoá');

  const isLocked = normalizedStatus === 'locked';
  const active = normalizedStatus === 'in_progress';
  const ink = isLocked ? colors.neutral[500] : colors.primary[800];
  // Figma "Lesson": 44 high, 8/12 padding, r8, 28px step marker with a Baloo number.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} - ${statusLabel}`}
      accessibilityState={{ disabled: isLocked }}
      disabled={isLocked || !onPress}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 44,
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 8,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          borderWidth: 1,
          borderColor: isLocked
            ? colors.neutral[400]
            : active
              ? colors.primary[800]
              : colors.primary[300],
          backgroundColor: isLocked ? '#fff' : active ? colors.primary[200] : colors.primary[100],
        },
        active && { borderWidth: 2, borderBottomWidth: 4 },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 999,
          borderWidth: 1.5,
          borderColor: ink,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <T num={500} size={17} style={{ color: ink, lineHeight: 24 }}>
          {index}
        </T>
      </View>
      <View style={{ flex: 1 }}>
        <T
          size={14}
          style={{ color: isLocked ? colors.neutral[500] : colors.primary[900], lineHeight: 22 }}
        >
          {title}
        </T>
        {subtitle && (
          <T size={10} muted>
            {subtitle}
          </T>
        )}
      </View>
      <Icon
        name={normalizedStatus === 'completed' ? 'check' : active ? 'play' : 'lock'}
        size={24}
        color={isLocked ? colors.neutral[500] : colors.primary[700]}
      />
    </Pressable>
  );
}

export function ItemDetailCard({
  title = 'Ba lô cắm trại',
  category = 'Tự lập',
  description = 'Mở khóa khi hoàn thành kỹ năng An toàn.',
  status = 'unlocked',
  buttonLabel,
  onAction,
}: {
  title?: string;
  category?: string;
  description?: string;
  status?: 'equipped' | 'unlocked' | 'locked';
  buttonLabel?: string;
  onAction?: () => void;
}) {
  const isEquipped = status === 'equipped';
  const isUnlocked = status === 'unlocked' || isEquipped;

  const resolvedButtonLabel =
    buttonLabel ?? (isEquipped ? 'Đang sử dụng' : isUnlocked ? 'Trang bị' : 'Xem kỹ năng');

  return (
    <Card
      style={{
        padding: 14,
        borderRadius: radius.card,
        borderWidth: 1.5,
        borderColor: isEquipped ? colors.primary[700] : colors.primary[300],
        gap: 12,
        backgroundColor: '#FFFFFF',
        shadowColor: '#0843AB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
      }}
    >
      <View
        style={{
          height: 120,
          borderRadius: 12,
          backgroundColor: isUnlocked ? colors.primary[200] : colors.neutral[200],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon
          name="briefcase"
          size={44}
          color={isUnlocked ? colors.primary[700] : colors.neutral[400]}
        />
      </View>

      <View style={{ gap: 4 }}>
        <Row between>
          <T bold size={16} style={{ color: colors.primary[900] }}>
            {title}
          </T>
          <Badge>{isEquipped ? 'Đang sử dụng' : isUnlocked ? 'Đã mở khoá' : 'Chưa mở khoá'}</Badge>
        </Row>
        <Row style={{ gap: 6, marginVertical: 2 }}>
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 4,
              backgroundColor: colors.primary[200],
            }}
          >
            <T size={10} bold style={{ color: colors.primary[800] }}>
              {category}
            </T>
          </View>
        </Row>
        <T muted size={11} style={{ lineHeight: 16 }}>
          {description}
        </T>
      </View>

      <Button
        small
        variant={isEquipped ? 'primary' : 'outline'}
        label={resolvedButtonLabel}
        onPress={onAction ?? (() => {})}
        disabled={!isUnlocked && !onAction}
      />
    </Card>
  );
}

export function MascotEvolutionRow({
  currentStage = 2,
  onSelectStage,
}: {
  currentStage?: number;
  onSelectStage?: (stage: number) => void;
}) {
  const stages = [
    { stage: 1, shards: '8', note: 'Trạng thái ban đầu' },
    { stage: 2, shards: '50', note: 'Đã thu thập' },
    { stage: 3, shards: '100', note: 'Cần thêm 30 mảnh' },
  ];
  // Figma final "Stage cards": default (white, Border/Light), focus (#DFEBFF, Border/Medium)
  // and disabled (#F5F8FF, #909090) cards; 72px image, 14/22 title, chip, shards, caption.
  return (
    <Row style={{ gap: 8, alignItems: 'stretch' }}>
      {stages.map((st) => {
        const locked = st.stage > currentStage;
        const current = st.stage === currentStage;
        const ink = locked ? colors.neutral[500] : colors.primary[900];
        return (
          <Pressable
            key={st.stage}
            accessibilityRole="button"
            accessibilityLabel={`Giai đoạn ${st.stage}: ${st.shards} mảnh`}
            onPress={onSelectStage ? () => onSelectStage(st.stage) : undefined}
            style={{
              flex: 1,
              padding: 8,
              gap: 8,
              borderRadius: 8,
              borderWidth: 1,
              alignItems: 'center',
              borderColor: locked ? '#909090' : current ? colors.primary[700] : colors.primary[300],
              backgroundColor: locked ? colors.primary[50] : current ? colors.primary[200] : '#fff',
              ...figma.cardShadow,
            }}
          >
            <View
              style={{
                width: '100%',
                height: 72,
                borderRadius: 6,
                backgroundColor: locked ? '#D7D7D7' : colors.primary[300],
              }}
            />
            <View style={{ alignItems: 'center', gap: 4 }}>
              <T size={14} style={{ lineHeight: 22, fontWeight: '500', color: ink }}>
                Giai đoạn {st.stage}
              </T>
              <View
                style={{
                  height: 20,
                  paddingHorizontal: 8,
                  borderRadius: 4,
                  justifyContent: 'center',
                  backgroundColor: locked
                    ? '#D7D7D7'
                    : current
                      ? colors.primary[700]
                      : colors.primary[200],
                }}
              >
                <T
                  size={10}
                  style={{
                    lineHeight: 16,
                    color: locked ? colors.neutral[500] : current ? '#fff' : colors.primary[700],
                  }}
                >
                  {current ? 'Hiện tại' : locked ? 'Chưa mở khoá' : 'Đã mở khoá'}
                </T>
              </View>
              <Row style={{ gap: 4 }}>
                <T num size={11} style={{ lineHeight: 16, letterSpacing: 0.33, color: ink }}>
                  {st.shards}
                </T>
                <T size={10} style={{ lineHeight: 16, color: ink }}>
                  mảnh
                </T>
              </Row>
              <T
                center
                size={10}
                style={{
                  lineHeight: 15,
                  fontWeight: '300',
                  color: locked ? colors.neutral[500] : figma.muted,
                }}
              >
                {st.note}
              </T>
            </View>
          </Pressable>
        );
      })}
    </Row>
  );
}
export function LearnResultItem({ text = 'Học được các kỹ năng thoát hiểm' }: { text: string }) {
  return (
    <Row style={{ gap: 5, paddingHorizontal: 4 }}>
      <Icon name="check" size={16} color={figma.green[500]} />
      <T size={14} style={{ flex: 1 }}>
        {text}
      </T>
    </Row>
  );
}

export function StarRewardBadge({ stars = 8 }: { stars?: number }) {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: themeColors.border,
        backgroundColor: themeColors.primaryLight,
        gap: 4,
      }}
    >
      <Icon name="star" size={20} color={themeColors.starGold} />
      <T bold size={11} style={{ color: themeColors.primaryNavy }}>
        +{stars} sao
      </T>
    </View>
  );
}

export function SuccessPillBanner({
  message = 'Chúc mừng bạn đã hoàn thành An toàn điện',
  onPress,
}: {
  message?: string;
  onPress?: () => void;
}) {
  const palette = usePalette();
  const content = (
    <View
      style={{
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: colors.neutral[200],
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 6,
      }}
    >
      <T bold size={12} style={{ color: palette.ink }}>
        {message}
      </T>
    </View>
  );
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress}>
        {content}
      </Pressable>
    );
  }
  return content;
}

export function NotificationRow({
  initials = 'CR',
  title = 'Ronaldo Liked your posted',
  subtitle = 'Favourites Places - 2h ago',
  unread = true,
  avatarColor,
  iconRight,
  onPress,
}: {
  initials?: string;
  title: string;
  subtitle: string;
  unread?: boolean;
  avatarColor?: string;
  iconRight?: string;
  onPress?: () => void;
}) {
  const palette = usePalette();
  const content = (
    <Row
      style={{
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: palette.line,
        gap: 12,
      }}
    >
      <View style={{ position: 'relative' }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: avatarColor ?? themeColors.primaryLight,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <T bold size={13} style={{ color: themeColors.primaryDark }}>
            {initials}
          </T>
        </View>
        {unread && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: -2,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: themeColors.primary,
            }}
          />
        )}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T bold size={13} style={{ color: palette.ink }}>
          {title}
        </T>
        <T muted size={11}>
          {subtitle}
        </T>
      </View>
      {iconRight && (
        <View style={{ padding: 6 }}>
          <Icon name={iconRight} size={16} color={palette.muted} />
        </View>
      )}
    </Row>
  );

  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress}>
        {content}
      </Pressable>
    );
  }
  return content;
}
