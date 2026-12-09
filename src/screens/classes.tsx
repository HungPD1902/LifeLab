import { useEffect, useState } from 'react';
import { Image, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useLocalSearchParams } from 'expo-router';
import {
  Avatar,
  Badge,
  Button,
  chipTone,
  Chips,
  Checkbox,
  SearchField,
  Dialog,
  Empty,
  Field,
  Gap,
  Icon,
  IconButton,
  MenuRow,
  MenuGroup,
  Notice,
  Progress,
  Radio,
  Row,
  Screen,
  Section,
  Segments,
  Toggle,
  StatsRow,
  T,
} from '../components/ui';
import { ClassCard, MemberRow, RankingContent, skillGroups, TaskCard } from '../components/content';
import { members, tasks } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo } from '../state/demo';
import { useDesign } from '../design-system/theme';
import { colors, figma } from '../design-system/tokens';

// The mascot celebrating (3s at 24fps, looping animated WebP with transparency), from the
// mascot video: shown when a class is created and when a join request is sent.
const celebrateMascot = require('../../assets/figma/class-celebrate-mascot.webp');

export function ClassesScreen() {
  const { currentClass, savedClasses } = useDemo();
  return currentClass || savedClasses.length ? <ClassList /> : <ClassEmpty />;
}
function ClassEmpty() {
  // Figma "Chưa có lớp" (1002:4743): 273×262 mascot, Bold 19/28 message over Regular
  // 14/18, the two actions 28 below, then "Gợi ý lớp học" cards 32 below that.
  const suggested = [
    { name: 'Lớp Kỹ năng sinh tồn', members: 8, tasks: 8 },
    { name: 'Lớp Sơ cứu cơ bản', members: 10, tasks: 8 },
  ];
  return (
    <Screen title="Lớp học" tabs="classes" onBack={() => go('home', {}, true)}>
      <View style={{ gap: 32 }}>
        <View style={{ gap: 28 }}>
          <View style={{ alignItems: 'center' }}>
            <Image
              source={require('../../assets/figma/signup-success.png')}
              accessibilityIgnoresInvertColors
              style={{ width: 273, height: 262 }}
              resizeMode="contain"
            />
            <T bold center size={19} style={{ lineHeight: 28 }}>
              Bạn chưa có lớp học nào
            </T>
            <T center size={14} style={{ lineHeight: 18, color: colors.primary[600] }}>
              Tham gia hoặc tạo một lớp mới để bắt đầu học cùng mọi người ngay thôi nào!
            </T>
          </View>
          <ClassActions />
        </View>
        <View style={{ gap: 8 }}>
          <T bold size={16} style={{ lineHeight: 24 }}>
            Gợi ý lớp học
          </T>
          {suggested.map((c) => (
            <ClassCard
              key={c.name}
              name={c.name}
              role="suggested"
              memberCount={c.members}
              taskCount={c.tasks}
              onJoin={() => go('class-request', { name: c.name })}
            />
          ))}
        </View>
      </View>
    </Screen>
  );
}
function ClassActions() {
  return (
    <Row style={{ gap: 16 }}>
      <Button
        style={{ flex: 1 }}
        label="Tham gia"
        icon="maximize"
        onPress={() => go('class-join')}
      />
      <Button
        style={{ flex: 1 }}
        label="Tạo lớp"
        icon="plus"
        variant="outline"
        onPress={() => go('class-create')}
      />
    </Row>
  );
}
function ClassList() {
  const { savedClasses, setCurrentClass } = useDemo();
  const [filter, setFilter] = useState('Tất cả');
  const all = [
    ...(savedClasses.length
      ? savedClasses
      : [
          {
            name: 'Lớp Kỹ năng sinh tồn',
            description: 'Học kỹ năng sống cùng nhau',
            role: 'owner' as const,
          },
        ]),
    { name: 'Lớp Nấu ăn cơ bản', description: 'Giáo viên: Trần Minh Đức', role: 'member' as const },
  ];
  return (
    <Screen title="Lớp học" tabs="classes" onBack={() => go('home', {}, true)}>
      <ClassActions />
      <Gap size={12} />
      <Chips
        options={['Tất cả', 'Lớp của tôi', 'Đã tham gia']}
        value={filter}
        onChange={setFilter}
      />
      <View style={{ gap: 8 }}>
        {all
          .filter(
            (c) =>
              filter === 'Tất cả' ||
              (filter === 'Lớp của tôi' ? c.role === 'owner' : c.role === 'member'),
          )
          .map((c) => (
            <ClassCard
              key={c.name}
              name={c.name}
              role={c.role}
              onPress={() => {
                setCurrentClass(c);
                go(c.role === 'owner' ? 'class-detail' : 'class-joined');
              }}
            />
          ))}
      </View>
    </Screen>
  );
}
export function ClassScreen({ id }: { id: ScreenId }) {
  if (id === 'classes-list') return <ClassList />;
  if (id === 'class-create') return <CreateClass />;
  if (['class-join', 'class-code', 'class-request', 'class-request-sent'].includes(id))
    return <JoinClass id={id} />;
  if (
    [
      'class-members',
      'class-members-view',
      'class-pending',
      'class-pending-empty',
      'class-accept',
      'class-reject',
    ].includes(id)
  )
    return <MembersScreen id={id} />;
  if (id === 'class-member-detail') return <MemberDetail />;
  if (
    [
      'class-tasks',
      'class-tasks-member',
      'class-task-create',
      'class-task-detail',
      'class-task-member',
      'class-task-progress',
    ].includes(id)
  )
    return <ClassTaskScreen id={id} />;
  if (id === 'class-progress') return <PersonalProgress />;
  if (id === 'class-settings') return <ClassSettings />;
  if (id === 'class-ranking') return <ClassRanking />;
  return (
    <ClassDetail
      joined={id === 'class-joined'}
      leave={id === 'class-leave'}
      created={id === 'class-created'}
    />
  );
}
function CreateClass() {
  const demo = useDemo();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [publicClass, setPublicClass] = useState(true);
  const [limit, setLimit] = useState(false);
  const [error, setError] = useState('');
  const create = () => {
    if (!name.trim()) {
      setError('Vui lòng nhập tên lớp.');
      return;
    }
    demo.saveClass({ name: name.trim(), description, role: 'owner' });
    go('class-created', {}, true);
  };
  // Figma "Tạo lớp": form (12 apart), member limit, class settings; sections 20 apart.
  return (
    <Screen
      title="Tạo lớp"
      onBack={() => back('classes')}
      right={<IconButton name="more-vertical" label="Thêm" onPress={() => {}} />}
      footer={<Button label="Tạo lớp" onPress={create} />}
    >
      <Field
        tone="auth"
        label="Tên lớp"
        required
        placeholder="Ví dụ: Kỹ năng sống 01"
        value={name}
        error={error || undefined}
        onChangeText={(v) => {
          setName(v);
          setError('');
        }}
      />
      <Field
        tone="auth"
        label="Mô tả"
        placeholder="Giới thiệu về lớp"
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <Gap size={8} />
      <Row style={{ gap: 8, paddingHorizontal: 4 }}>
        <View style={{ flex: 1 }}>
          <T size={18} style={{ lineHeight: 26, fontWeight: '600' }}>
            Giới hạn thành viên
          </T>
          <T size={12} style={{ lineHeight: 18 }}>
            Thiết lập số lượng người tối đa trong lớp
          </T>
        </View>
        <Checkbox
          label=""
          accessibilityLabel="Giới hạn thành viên"
          checked={limit}
          onChange={setLimit}
        />
      </Row>
      {limit && (
        <>
          <Gap size={12} />
          <Field
            tone="auth"
            label="Số thành viên tối đa"
            placeholder="32"
            keyboardType="number-pad"
          />
        </>
      )}
      <Gap size={20} />
      <View style={{ gap: 8, paddingHorizontal: 4 }}>
        <T size={16} style={{ lineHeight: 24, fontWeight: '600' }}>
          Cài đặt lớp
        </T>
        <View style={{ gap: 4 }}>
          <Radio label="Công khai" selected={publicClass} onPress={() => setPublicClass(true)} />
          <Radio label="Riêng tư" selected={!publicClass} onPress={() => setPublicClass(false)} />
        </View>
      </View>
    </Screen>
  );
}
function JoinClass({ id }: { id: ScreenId }) {
  const params = useLocalSearchParams<{ name?: string; code?: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [qr, setQr] = useState(false);
  if (id === 'class-join')
    return (
      <Screen title="Tham gia lớp" onBack={() => back('classes')}>
        {/* Figma "Tham gia lớp" (1002:5203): mascot with a magnifier, then instructions
            and two 48px buttons 16 below it. */}
        <View style={{ gap: 24, paddingTop: 4 }}>
          <View style={{ paddingVertical: 16, alignItems: 'center' }}>
            <Image
              source={require('../../assets/figma/class-join-mascot.png')}
              accessibilityIgnoresInvertColors
              style={{ width: 160, height: 150 }}
            />
          </View>
          <View style={{ gap: 16 }}>
            <View>
              <T center size={18} style={{ lineHeight: 26, fontWeight: '600' }}>
                Nhập mã lớp để tham gia
              </T>
              <T center size={14} style={{ color: figma.muted, lineHeight: 18 }}>
                Mã lớp thường gồm 6 ký tự, do người tạo lớp cung cấp
              </T>
            </View>
            <View style={{ gap: 8 }}>
              <Button label="Nhập mã lớp" onPress={() => go('class-code')} />
              <Button
                label="Quét mã QR"
                variant="outline"
                icon="maximize"
                onPress={() => setQr(true)}
              />
            </View>
          </View>
        </View>
        <Notice
          visible={qr}
          title="Quét mã QR"
          description="Bản wireframe sử dụng mã lớp mẫu. Chọn Nhập mã lớp để tiếp tục luồng tham gia."
          onClose={() => setQr(false)}
        />
      </Screen>
    );
  const updateCode = (value: string) => {
    setCode(
      value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6),
    );
    setError('');
  };
  if (id === 'class-code')
    return (
      <Screen
        title="Nhập mã lớp"
        onBack={() => back('class-join')}
        footer={
          Platform.OS === 'web' ? (
            <ClassCodeKeypad
              onKey={(digit) => updateCode(code + digit)}
              onDelete={() => updateCode(code.slice(0, -1))}
            />
          ) : undefined
        }
      >
        {/* Figma "Nhập mã" (1002:5168): #00304E outlined input, 8px above "Tìm lớp". */}
        <Field
          strong
          spacing={8}
          accessibilityLabel="Mã lớp"
          placeholder="Nhập mã lớp ( VD: ABC689)"
          value={code}
          onChangeText={updateCode}
          autoCapitalize="characters"
          maxLength={6}
        />
        {error ? (
          <>
            <T size={12}>{error}</T>
            <Gap />
          </>
        ) : null}
        <Button
          label="Tìm lớp"
          onPress={() => {
            if (code.length < 6) setError('Mã lớp gồm 6 ký tự. Thử ABC123.');
            else go('class-request', { code });
          }}
        />
      </Screen>
    );
  const name = params.name || 'Kỹ năng sống 8A';
  if (id === 'class-request-sent')
    return (
      <Screen footer={<Button label="Về lớp học" onPress={() => go('classes', {}, true)} />}>
        {/* Figma "Gửi thành công" (1002:5193): the mascot, celebrating in a loop, over a
            Bold 24/32 title. */}
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 24 }}>
          <Image
            source={celebrateMascot}
            accessibilityIgnoresInvertColors
            style={{ width: 273, height: 273 }}
            resizeMode="contain"
          />
          <T bold center size={24} style={{ lineHeight: 32 }}>
            Gửi yêu cầu thành công
          </T>
        </View>
      </Screen>
    );
  return (
    <Screen
      title="Thông tin lớp"
      onBack={() => back('class-code')}
      footer={
        <>
          <Button label="Gửi yêu cầu" onPress={() => go('class-request-sent', { name }, true)} />
          <Button label="Quay lại" variant="outline" onPress={() => back('class-code')} />
        </>
      }
    >
      {/* Figma "Gửi yêu cầu" (1002:5286): 140×104 cover, SemiBold 18/26 name over a 14/18
          caption; Bold 19/28 headings; info rows Regular 16/24 in one white bordered box. */}
      <View style={{ alignItems: 'center', gap: 4, paddingVertical: 16 }}>
        <Image
          source={require('../../assets/figma/class-cover.png')}
          style={{ width: 140, height: 104 }}
          resizeMode="contain"
        />
        <View>
          <T center size={18} style={{ lineHeight: 26, fontWeight: '600' }}>
            {name}
          </T>
          <T center size={14} style={{ color: figma.muted, lineHeight: 18 }}>
            Mã lớp: {params.code || '123456'}
          </T>
        </View>
      </View>
      <View style={{ gap: 16 }}>
        <View style={{ gap: 8 }}>
          <T bold size={19} style={{ lineHeight: 28 }}>
            Thông tin chung
          </T>
          <View style={[box, { padding: 8, gap: 8 }]}>
            {[
              ['user', 'Nguyễn Minh Anh'],
              ['users', '18 thành viên'],
              ['globe', 'Công khai'],
            ].map(([icon, value]) => (
              <Row key={icon} style={{ gap: 8, paddingHorizontal: 8 }}>
                <Icon name={icon} size={20} color={colors.primary[800]} />
                <T size={16} style={{ flex: 1, lineHeight: 24 }}>
                  {value}
                </T>
              </Row>
            ))}
          </View>
        </View>
        <View>
          <T bold size={19} style={{ lineHeight: 28 }}>
            Mô tả
          </T>
          <T size={16} style={{ lineHeight: 24 }}>
            Lớp cùng học tập và thực hành các kỹ năng sống.
          </T>
        </View>
      </View>
    </Screen>
  );
}
// Figma "Keyboard" (1002:5174): rows 8 apart, keys 6 apart. Each key is white, r6,
// 1px #20B3F3 outline with a 3px bottom edge; Baloo 2 digit 22/20 over Capriola 8/10 letters.
const keypadRows = [
  [
    ['1', ''],
    ['2', 'ABC'],
    ['3', 'DEF'],
  ],
  [
    ['4', 'GHI'],
    ['5', 'JKL'],
    ['6', 'MNO'],
  ],
  [
    ['7', 'PQRS'],
    ['8', 'TUV'],
    ['9', 'WXYZ'],
  ],
] as const;
function KeypadKey({
  digit,
  letters,
  onPress,
}: {
  digit: string;
  letters: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={digit}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 46,
        alignItems: 'center',
        justifyContent: 'center',
        // 8px above and below the label, counting the 1px top / 3px bottom edge.
        paddingTop: 7,
        paddingBottom: 5,
        borderRadius: 6,
        borderWidth: 1,
        borderBottomWidth: 3,
        borderColor: colors.primary[600],
        backgroundColor: pressed ? colors.primary[100] : '#FFFFFF',
      })}
    >
      <T num={600} size={22} style={{ lineHeight: 20 }}>
        {digit}
      </T>
      {letters ? (
        <T size={8} style={{ lineHeight: 10, color: figma.muted }}>
          {letters}
        </T>
      ) : null}
    </Pressable>
  );
}
function ClassCodeKeypad({
  onKey,
  onDelete,
}: {
  onKey: (digit: string) => void;
  onDelete: () => void;
}) {
  return (
    <View style={{ gap: 8, marginTop: 8, marginBottom: -2 }}>
      {keypadRows.map((row) => (
        <Row key={row[0][0]} style={{ gap: 6, alignItems: 'stretch' }}>
          {row.map(([digit, letters]) => (
            <KeypadKey key={digit} digit={digit} letters={letters} onPress={() => onKey(digit)} />
          ))}
        </Row>
      ))}
      <Row style={{ gap: 6, alignItems: 'stretch' }}>
        <View style={{ flex: 1, height: 46 }} />
        <KeypadKey digit="0" letters="" onPress={() => onKey('0')} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xóa"
          onPress={onDelete}
          style={({ pressed }) => ({
            flex: 1,
            height: 46,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 6,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Svg width={23.11} height={17} viewBox="0 0 23.1094 17" fill="none">
            <Path
              d="M11.1094 5.71429L17.1094 11.2857M17.1094 5.71429L11.1094 11.2857M9.10934 2C8.61242 2.00003 8.13331 2.17183 7.76534 2.48193L2.32794 7.81193C2.22466 7.89897 2.14213 8.00511 2.08565 8.12353C2.02918 8.24194 2 8.37002 2 8.49954C2 8.62905 2.02918 8.75713 2.08565 8.87555C2.14213 8.99396 2.22466 9.1001 2.32794 9.18714L7.76534 14.5181C8.13331 14.8282 8.61242 15 9.10934 15H19.1094C19.6398 15 20.1485 14.8043 20.5236 14.4561C20.8987 14.1078 21.1094 13.6354 21.1094 13.1429V3.85714C21.1094 3.3646 20.8987 2.89223 20.5236 2.54394C20.1485 2.19566 19.6398 2 19.1094 2H9.10934Z"
              stroke={colors.primary[900]}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </Svg>
        </Pressable>
      </Row>
    </View>
  );
}

// Figma class info boxes: #FFFFFF, 1px #96DFFF, radius 8.
const box = {
  backgroundColor: colors.neutral[50],
  borderWidth: 1,
  borderColor: colors.primary[200],
  borderRadius: 8,
} as const;
/** Figma "Tab": underline tabs, Medium 14/22, active #20B3F3 with a 1px bar. */
function ClassTabs({ active, member }: { active: string; member: boolean }) {
  const tabs: [string, ScreenId][] = [
    ['Tổng quan', member ? 'class-joined' : 'class-detail'],
    ['Nhiệm vụ', member ? 'class-tasks-member' : 'class-tasks'],
    ['Thành viên', member ? 'class-members-view' : 'class-members'],
    ['Xếp hạng', 'class-ranking'],
  ];
  return (
    <Row
      style={{
        gap: 0,
        paddingTop: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.primary[100],
        alignItems: 'flex-end',
      }}
    >
      {tabs.map(([label, target]) => {
        const on = label === active;
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => !on && go(target)}
            style={{ flex: 1, alignItems: 'center', gap: 4 }}
          >
            <T
              bold
              size={14}
              style={{ lineHeight: 22, color: on ? colors.primary[400] : figma.muted }}
            >
              {label}
            </T>
            {on && (
              <View
                style={{ alignSelf: 'stretch', height: 1, backgroundColor: colors.primary[400] }}
              />
            )}
          </Pressable>
        );
      })}
    </Row>
  );
}
function ActivityRow({ text, time }: { text: string; time: string }) {
  return (
    <Row style={{ gap: 8 }}>
      <Avatar size={40} />
      <View style={{ flex: 1 }}>
        <T size={14} style={{ lineHeight: 22, fontWeight: '600' }}>
          {text}
        </T>
        <T size={12} style={{ color: figma.muted }}>
          {time}
        </T>
      </View>
    </Row>
  );
}
function ClassDetail({
  joined,
  leave,
  created = false,
}: {
  joined: boolean;
  leave: boolean;
  created?: boolean;
}) {
  const { currentClass, removeCurrentClass } = useDemo();
  const member = joined || leave;
  // The success popup has no buttons in Figma: it closes by itself (or on a tap outside).
  useEffect(() => {
    if (!created) return;
    const timer = setTimeout(() => go('class-detail', {}, true), 2000);
    return () => clearTimeout(timer);
  }, [created]);
  const className = currentClass?.name || 'Kỹ năng sống 8A';
  return (
    <Screen
      title="Thông tin lớp"
      tabs={member ? undefined : 'classes'}
      onBack={() => go('classes', {}, true)}
      right={
        <IconButton
          name="more-vertical"
          label="Cài đặt lớp"
          onPress={() => go(member ? 'class-leave' : 'class-settings')}
        />
      }
    >
      {member ? (
        // Figma "Lớp đã tham gia" (1002:5146): Card_class header, then tabs + personal
        // progress, the current task card and class activity, 16 apart.
        <View style={{ gap: 20 }}>
          <View
            style={[
              box,
              { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 10 },
              figma.cardShadow,
            ]}
          >
            <Image
              source={require('../../assets/figma/class-cover.png')}
              style={{ width: 72, height: 72 }}
              resizeMode="contain"
            />
            <View style={{ flex: 1, gap: 8 }}>
              <T
                bold
                size={19}
                numberOfLines={1}
                style={{ lineHeight: 28, color: colors.primary[600] }}
              >
                {className}
              </T>
              <View style={{ gap: 2 }}>
                <T size={14} style={{ lineHeight: 18, color: colors.primary[600] }}>
                  Người tạo: Nguyễn Thị Lan
                </T>
                <Row style={{ gap: 4 }}>
                  <Icon name="users" size={16} color={colors.primary[600]} />
                  <T size={14} style={{ lineHeight: 18, color: colors.primary[600] }}>
                    12 thành viên
                  </T>
                </Row>
              </View>
            </View>
          </View>
          <View style={{ gap: 16 }}>
            <View style={{ gap: 12 }}>
              <ClassTabs active="Tổng quan" member />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tiến độ cá nhân"
                onPress={() => go('class-progress')}
                style={[box, { padding: 16, gap: 4, borderRadius: 10 }, figma.cardShadow]}
              >
                <Row between style={{ height: 18 }}>
                  <T bold size={16} style={{ lineHeight: 24 }}>
                    Tiến độ cá nhân
                  </T>
                  <Icon name="chevron-right" size={16} color={colors.primary[800]} />
                </Row>
                <View style={{ alignItems: 'flex-end' }}>
                  <T size={14} style={{ lineHeight: 22, fontWeight: '600' }}>
                    4/7 nhiệm vụ
                  </T>
                  <View
                    style={{
                      alignSelf: 'stretch',
                      height: 6,
                      borderRadius: 18,
                      backgroundColor: colors.primary[100],
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{
                        width: '57%',
                        height: '100%',
                        borderRadius: 28,
                        backgroundColor: colors.primary[600],
                      }}
                    />
                  </View>
                </View>
              </Pressable>
            </View>
            <View style={{ gap: 4 }}>
              <T bold size={16} style={{ lineHeight: 24 }}>
                Nhiệm vụ hiện tại
              </T>
              <TaskCard task={tasks[0]} onPress={() => go('class-task-member')} />
            </View>
            <View style={{ gap: 4 }}>
              <T bold size={16} style={{ lineHeight: 24 }}>
                Hoạt động lớp
              </T>
              <Row style={{ gap: 8 }}>
                <Avatar size={40} />
                <View style={{ flex: 1 }}>
                  <T bold size={16} numberOfLines={1} style={{ lineHeight: 24 }}>
                    Giáo viên Nguyễn Thị Lan đã giao nhiệm vụ mới: “Nấu ăn cơ bản”
                  </T>
                  <T size={12} style={{ lineHeight: 18 }}>
                    1 ngày trước
                  </T>
                </View>
              </Row>
            </View>
          </View>
        </View>
      ) : (
        // Figma "Lớp đã tạo": class card, tabs, stats, class progress; activity 20 below.
        <View style={{ gap: 20 }}>
          <View style={{ gap: 8 }}>
            <ClassCard name={className} />
            <ClassTabs active="Tổng quan" member={false} />
            <Row style={{ gap: 16 }}>
              {[
                ['32', 'Thành viên', 'class-members'],
                ['5', 'Nhiệm vụ', 'class-tasks'],
              ].map(([value, label, target]) => (
                <Pressable
                  key={label}
                  accessibilityRole="button"
                  accessibilityLabel={`${value} ${label}`}
                  onPress={() => go(target as ScreenId)}
                  style={[box, { flex: 1, alignItems: 'center', paddingVertical: 8 }]}
                >
                  <T num={500} size={20}>
                    {value}
                  </T>
                  <T size={12}>{label}</T>
                </Pressable>
              ))}
            </Row>
            <View style={[box, { padding: 16 }]}>
              <Progress value={65} label="Tiến độ lớp" />
            </View>
          </View>
          <View style={{ gap: 8 }}>
            <T bold size={16} style={{ color: colors.primary[600] }}>
              Hoạt động gần đây
            </T>
            <ActivityRow text="Nguyễn Văn An hoàn thành nhiệm vụ" time="Hôm qua, 12:20" />
            <ActivityRow text="Trần Gia Huy hoàn thành nhiệm vụ" time="Hôm qua, 10:00" />
          </View>
        </View>
      )}
      {/* Figma "Tạo lớp thành công" (1789:12380): the new class, with a mascot popup. */}
      <Dialog
        visible={created}
        title="Tạo lớp thành công"
        image={
          <Image
            source={celebrateMascot}
            accessibilityIgnoresInvertColors
            style={{ width: 140, height: 140, alignSelf: 'center' }}
            resizeMode="contain"
          />
        }
        onClose={() => go('class-detail', {}, true)}
      />
      <Dialog
        visible={leave}
        title="Rời lớp?"
        description={`Bạn sẽ rời khỏi lớp ${className}. Bạn có thể tham gia lại bằng mã lớp.`}
        image={<ClassDialogArtwork />}
        onClose={() => go('class-joined', {}, true)}
      >
        <Row>
          <Button
            label="Rời lớp"
            style={{ flex: 1 }}
            onPress={() => {
              removeCurrentClass();
              go('classes', {}, true);
            }}
          />
          <Button
            label="Hủy"
            style={{ flex: 1 }}
            variant="outline"
            onPress={() => go('class-joined', {}, true)}
          />
        </Row>
      </Dialog>
    </Screen>
  );
}
// Figma member rows use the mascots as avatars: the bear, then the yellow and purple ones.
const memberAvatars = [
  undefined,
  require('../../assets/figma/rank-avatar-3.png'),
  require('../../assets/figma/rank-avatar-2.png'),
];
function MembersScreen({ id }: { id: ScreenId }) {
  const { pendingMembers, setPendingMembers } = useDemo();
  const params = useLocalSearchParams<{ name?: string }>();
  const [query, setQuery] = useState('');
  const design = useDesign();
  const readOnly = id === 'class-members-view';
  const pending = ['class-pending', 'class-accept', 'class-reject', 'class-pending-empty'].includes(
    id,
  );
  const empty = id === 'class-pending-empty' || !pendingMembers.length;
  const name = params.name || pendingMembers[0] || 'Nguyễn Minh Anh';
  const confirm = () => {
    const next = pendingMembers.filter((n) => n !== name);
    setPendingMembers(next);
    go(next.length ? 'class-pending' : 'class-pending-empty', {}, true);
  };
  return (
    <Screen title="Thành viên" onBack={() => back(readOnly ? 'class-joined' : 'class-detail')}>
      {!readOnly &&
        (design ? (
          <SearchField label="Tìm kiếm thành viên" value={query} onChangeText={setQuery} />
        ) : (
          <Field placeholder="Tìm thành viên" value={query} onChangeText={setQuery} />
        ))}
      {!readOnly && (
        <Segments
          variant={design ? 'underline' : 'pill'}
          options={['Thành viên', 'Chờ duyệt']}
          value={pending ? 'Chờ duyệt' : 'Thành viên'}
          onChange={(v) => go(v.startsWith('Chờ') ? 'class-pending' : 'class-members', {}, true)}
        />
      )}
      {pending ? (
        empty ? (
          <View style={{ minHeight: 560, justifyContent: 'center' }}>
            <Empty
              title="Không có yêu cầu chờ duyệt"
              description="Các yêu cầu tham gia lớp mới sẽ hiển thị tại đây."
            />
          </View>
        ) : (
          // Figma "Thành viên (chờ duyệt)" (1002:4890): avatar + Bold 16 name, then
          // "Từ chối" / "Chấp nhận" side by side; rows split by a Primary/200 line.
          <View>
            {pendingMembers
              .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
              .map((n) => (
                <View
                  key={n}
                  style={{
                    paddingVertical: 8,
                    gap: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.primary[200],
                  }}
                >
                  <Row style={{ gap: 8 }}>
                    <Avatar size={40} />
                    <T bold size={16} style={{ flex: 1, lineHeight: 24 }}>
                      {n}
                    </T>
                  </Row>
                  <Row style={{ gap: 16 }}>
                    <Button
                      size="medium"
                      label="Từ chối"
                      variant="outline"
                      style={{ flex: 1 }}
                      onPress={() => go('class-reject', { name: n })}
                    />
                    <Button
                      size="medium"
                      label="Chấp nhận"
                      style={{ flex: 1 }}
                      onPress={() => go('class-accept', { name: n })}
                    />
                  </Row>
                </View>
              ))}
          </View>
        )
      ) : (
        <>
          {readOnly && (
            <T
              size={16}
              style={{
                color: colors.primary[600],
                lineHeight: 24,
                textAlign: 'right',
                marginBottom: 8,
              }}
            >
              32 thành viên
            </T>
          )}
          {members
            .filter((m) => m.name.toLowerCase().includes(query.toLowerCase()))
            .map((m, i) => (
              <MemberRow
                key={m.name}
                card
                avatar={memberAvatars[i]}
                name={m.name}
                subtitle={m.role}
                right={
                  readOnly ? undefined : (
                    <Icon name="chevron-right" size={16} color={colors.primary[800]} />
                  )
                }
                onPress={() =>
                  go('class-member-detail', { name: m.name, role: readOnly ? 'member' : 'owner' })
                }
              />
            ))}
        </>
      )}
      <Dialog
        visible={id === 'class-accept' || id === 'class-reject'}
        title={id === 'class-reject' ? 'Từ chối thành viên?' : 'Chấp nhận thành viên?'}
        description={`Thành viên ${name} ${id === 'class-reject' ? 'sẽ không được tham gia lớp.' : 'sẽ được thêm vào lớp.'}`}
        onClose={() => back('class-pending')}
      >
        <Row style={{ gap: 8 }}>
          <Button
            label="Huỷ"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => back('class-pending')}
          />
          <Button
            label={id === 'class-reject' ? 'Từ chối' : 'Chấp nhận'}
            style={{ flex: 1 }}
            onPress={confirm}
          />
        </Row>
      </Dialog>
    </Screen>
  );
}
/** Figma "Card_Tiến độ": title, "5/10 nhiệm vụ đã hoàn thành", 6px bar, status counts. */
function ProgressCard({
  title,
  onDetail,
  count = '5/10',
  caption = 'nhiệm vụ đã hoàn thành',
  value = 50,
  statuses = true,
}: {
  title: string;
  onDetail?: () => void;
  count?: string;
  caption?: string;
  value?: number;
  statuses?: boolean;
}) {
  return (
    <View style={[box, { padding: 16, gap: 8 }]}>
      <Row between>
        <T bold size={16}>
          {title}
        </T>
        {onDetail && (
          <Pressable accessibilityRole="button" onPress={onDetail} hitSlop={8}>
            <Row style={{ gap: 2 }}>
              <T bold size={12} style={{ color: colors.primary[600] }}>
                Chi tiết
              </T>
              <Icon name="chevron-right" size={16} color={colors.primary[600]} />
            </Row>
          </Pressable>
        )}
      </Row>
      <View>
        <Row style={{ justifyContent: 'flex-end', gap: 2 }}>
          <T num size={14} style={{ lineHeight: 18 }}>
            {count}
          </T>
          <T size={12}>{caption}</T>
        </Row>
        <Progress value={value} />
      </View>
      {statuses && (
        <Row between>
          {[
            ['5', 'Hoàn thành', figma.green[500]],
            ['3', 'Đang học', colors.primary[400]],
            ['2', 'Chưa học', colors.neutral[500]],
          ].map(([n, label, color], i) => (
            <Row key={label} style={{ gap: 2 }}>
              {i === 0 ? (
                <Icon name="check" size={12} color={color} />
              ) : (
                <View style={{ width: 12, alignItems: 'center' }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
                </View>
              )}
              <T num={500} size={11} style={{ color }}>
                {n}
              </T>
              <T size={10} style={{ color }}>
                {label}
              </T>
            </Row>
          ))}
        </Row>
      )}
    </View>
  );
}
function MemberDetail() {
  const { name = 'Nguyễn Văn An', role } = useLocalSearchParams<{ name?: string; role?: string }>();
  const history = [
    ['Tự sơ cứu vết thương', '20/10/2026', 'Hoàn thành'],
    ['Thực hành an toàn khi có cháy', '5/11/2026', 'Đang học'],
    ['Lập kế hoạch chi tiêu', '21/11/2026', 'Chưa học'],
  ];
  // Figma "Chi tiết tv" (1002:4726): profile card, "Tiến độ tổng" bar, task history.
  return (
    <Screen
      title="Thành viên"
      onBack={() => back(role === 'member' ? 'class-members-view' : 'class-members')}
    >
      <View style={{ gap: 20 }}>
        <Row
          style={{
            gap: 12,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 12,
            backgroundColor: colors.neutral[50],
            borderWidth: 1,
            borderColor: colors.primary[600],
          }}
        >
          <Avatar size={64} />
          <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
            <T bold size={19} style={{ lineHeight: 28 }}>
              {name}
            </T>
            <Badge>Học viên</Badge>
          </View>
        </Row>
        <View style={{ gap: 4 }}>
          <T bold size={19} style={{ lineHeight: 28 }}>
            Tiến độ tổng
          </T>
          <T size={14} style={{ alignSelf: 'flex-end', lineHeight: 22, fontWeight: '600' }}>
            4/7 nhiệm vụ
          </T>
          <View>
            <Progress value={57} />
          </View>
        </View>
        <View style={{ gap: 4 }}>
          <T bold size={19} style={{ lineHeight: 28 }}>
            Lịch sử nhiệm vụ
          </T>
          {history.map(([title, date, status], i) => (
            <Pressable
              key={title}
              accessibilityRole="button"
              accessibilityLabel={title}
              onPress={() =>
                go(role === 'member' ? 'class-task-member' : 'class-task-detail', {
                  task: String(i),
                })
              }
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingVertical: 4,
                paddingHorizontal: 8,
                borderBottomWidth: 1,
                borderBottomColor: colors.primary[200],
              }}
            >
              <View style={{ flex: 1 }}>
                <T size={16} style={{ lineHeight: 24 }}>
                  {title}
                </T>
                <T size={12} style={{ lineHeight: 18 }}>
                  {date}
                </T>
              </View>
              <Badge
                tone={
                  status === 'Hoàn thành' ? 'green' : status === 'Chưa học' ? 'disable' : 'default'
                }
              >
                {status}
              </Badge>
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}
function ClassTaskScreen({ id }: { id: ScreenId }) {
  const { classTasks } = useDemo();
  const [filter, setFilter] = useState('Đang diễn ra');
  const params = useLocalSearchParams<{ task?: string }>();
  const task = classTasks.find((t) => t.id === (params.task || '0')) ?? tasks[0];
  if (id === 'class-task-create') return <CreateTask />;
  if (id === 'class-task-progress') {
    const rows = [
      ['Nguyễn Văn An', 'Hoạt động: 2 giờ trước', 'Hoàn thành', 100],
      ['Hoàng Kim Liên', 'Hoạt động: Hôm qua', 'Đang làm', 40],
      ['Phạm Đức Duy', 'Hoạt động: Hôm qua', 'Chưa bắt đầu', 0],
      ['Lê Minh Châu', 'Chưa có hoạt động', 'Chưa bắt đầu', 0],
    ] as const;
    // Figma "Tiến độ nv": hero ring, stats, member list with status chip and percentage.
    return (
      <Screen title={task.title} onBack={() => back('class-task-detail')}>
        <View style={{ gap: 20 }}>
          <ClassProgressSummary value={57} count="6/12" description="thành viên đã hoàn thành" />
          <StatsRow completed={6} inProgress={1} notStarted={5} />
          <View style={{ gap: 4 }}>
            <T bold size={19} style={{ lineHeight: 28 }}>
              Danh sách thành viên
            </T>
            {/* Figma "Tiến độ nv" (1002:4776): name over the last activity, status chip. */}
            {rows.map(([name, activity, status]) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={name}
                onPress={() => go('class-member-detail', { name })}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  paddingVertical: 4,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.primary[200],
                }}
              >
                <View style={{ flex: 1 }}>
                  <T size={16} style={{ lineHeight: 24 }}>
                    {name}
                  </T>
                  <T size={12} style={{ lineHeight: 18 }}>
                    {activity}
                  </T>
                </View>
                <Badge
                  tone={
                    status === 'Hoàn thành' ? 'green' : status === 'Đang làm' ? 'yellow' : 'disable'
                  }
                >
                  {status}
                </Badge>
              </Pressable>
            ))}
          </View>
        </View>
      </Screen>
    );
  }
  if (id === 'class-task-detail' || id === 'class-task-member') {
    const owner = id === 'class-task-detail';
    return (
      <Screen
        title="Chi tiết nhiệm vụ"
        onBack={() => back(owner ? 'class-tasks' : 'class-tasks-member')}
        right={
          owner ? (
            <IconButton
              name="more-horizontal"
              label="Chỉnh sửa nhiệm vụ"
              onPress={() => go('class-task-create', { task: task.id })}
            />
          ) : undefined
        }
        footer={
          owner ? (
            <>
              <Button
                label="Xem tiến độ"
                onPress={() => go('class-task-progress', { task: params.task || '0' })}
              />
              <Button
                label="Chỉnh sửa"
                variant="outline"
                onPress={() => go('class-task-create', { task: params.task || '0' })}
              />
            </>
          ) : (
            <Button
              label={task.progress === 100 ? 'Xem lại' : 'Tiếp tục'}
              onPress={() => go('skill-detail', { title: task.title })}
            />
          )
        }
      >
        {/* Figma "Chi tiết nv": chip, 18/26 heading, then description (owner) or due date. */}
        {owner ? (
          // Figma "Chi tiết nv - người tổ chức" (1002:5121): chip + title card with the
          // group's mascot, then info rows, class progress and three stat boxes.
          <Row
            style={[
              box,
              { gap: 8, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
              figma.cardShadow,
              { marginBottom: 12 },
            ]}
          >
            <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
              <Badge tone={chipTone(task.category)}>{task.category}</Badge>
              <T bold size={16} style={{ lineHeight: 24 }}>
                {task.title}
              </T>
            </View>
            <Image
              source={
                skillGroups.find((g) => g.name === task.category)?.mascot ?? skillGroups[0].mascot
              }
              style={{ width: 64, height: 64 }}
              resizeMode="contain"
            />
          </Row>
        ) : (
          <View style={{ gap: 8, alignItems: 'flex-start', marginBottom: 20 }}>
            <Badge>{task.category}</Badge>
            <View>
              <T bold size={18} style={{ color: colors.primary[600] }}>
                {task.title}
              </T>
              <Row style={{ gap: 4 }}>
                <Icon name="calendar" size={16} color={colors.primary[900]} />
                <T size={10} style={{ lineHeight: 15 }}>
                  Hạn:{' '}
                  <T num size={11}>
                    {task.due}
                  </T>
                </T>
              </Row>
            </View>
          </View>
        )}
        {owner ? (
          <>
            <View style={{ gap: 4 }}>
              <T bold size={19} style={{ lineHeight: 28 }}>
                Thông tin nhiệm vụ
              </T>
              <View>
                {[
                  ['Ngày bắt đầu', '12/10/2026', true],
                  ['Hạn hoàn thành', task.due, true],
                  ['Điều kiện', 'Đạt ít nhất 80 điểm', false],
                ].map(([label, value, date]) => (
                  <Row between key={label as string} style={{ paddingVertical: 4 }}>
                    <T size={14} style={{ color: figma.muted }}>
                      {label}
                    </T>
                    {date ? (
                      <T num={600} size={14} style={{ lineHeight: 18 }}>
                        {value}
                      </T>
                    ) : (
                      <T bold size={12}>
                        {value}
                      </T>
                    )}
                  </Row>
                ))}
              </View>
            </View>
            <Gap size={8} />
            <Row between>
              <T bold size={19} style={{ lineHeight: 28 }}>
                Tiến độ lớp
              </T>
              <T size={14} style={{ lineHeight: 18, color: colors.primary[600] }}>
                {task.progress}%
              </T>
            </Row>
            <View>
              <Progress value={task.progress} />
            </View>
            <Gap size={12} />
            <Row style={{ gap: 8 }}>
              {[
                ['6', 'Thành viên'],
                ['1', 'Đang làm'],
                ['5', 'Chưa bắt đầu'],
              ].map(([value, label]) => (
                <View
                  key={label}
                  style={[
                    box,
                    { flex: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4 },
                  ]}
                >
                  <T num={500} size={20}>
                    {value}
                  </T>
                  <T size={12}>{label}</T>
                </View>
              ))}
            </Row>
          </>
        ) : (
          <View style={{ gap: 20 }}>
            <View style={{ gap: 4 }}>
              <T bold size={14} style={{ lineHeight: 22 }}>
                Nội dung
              </T>
              {['Tìm hiểu kiến thức về phòng cháy chữa cháy', 'Thực hành qua mini-game'].map(
                (t) => (
                  <Row key={t} style={{ gap: 5, paddingHorizontal: 4 }}>
                    <Icon name="check" size={16} color={colors.primary[900]} />
                    <T size={14} style={{ flex: 1, color: figma.muted }}>
                      {t}
                    </T>
                  </Row>
                ),
              )}
            </View>
            <View style={{ gap: 4 }}>
              <Row style={{ gap: 4 }}>
                <Icon name="target" size={20} color={colors.primary[900]} />
                <T bold size={14} style={{ lineHeight: 22 }}>
                  Mục tiêu
                </T>
              </Row>
              <T size={14} style={{ color: figma.muted }}>
                Nhận biết được những đồ vật và hành động có thể gây nguy cơ cháy nổ trong môi trường
                xung quanh.
              </T>
            </View>
            <ProgressCard
              title="Tiến độ hoàn thành"
              count="2/4"
              caption="bài đã hoàn thành"
              statuses={false}
              onDetail={() => go('skill-detail', { title: task.title })}
            />
          </View>
        )}
      </Screen>
    );
  }
  const owner = id === 'class-tasks';
  const shown = classTasks.filter((t) =>
    owner ? (filter === 'Đã hoàn thành' ? t.progress === 100 : t.progress < 100) : true,
  );
  return (
    <Screen
      title="Nhiệm vụ lớp"
      onBack={() => back(owner ? 'class-detail' : 'class-joined')}
      right={
        owner ? (
          <IconButton name="plus" label="Tạo nhiệm vụ" onPress={() => go('class-task-create')} />
        ) : undefined
      }
    >
      {/* Figma "Nhiệm vụ lớp" (1002:5226): the member's list has no filter, cards 16 apart. */}
      {owner && (
        <Segments
          variant="underline"
          options={['Đang diễn ra', 'Đã hoàn thành']}
          value={filter}
          onChange={setFilter}
        />
      )}
      <View style={{ gap: owner ? 12 : 16, paddingTop: owner ? 0 : 8 }}>
        {shown.map((t) =>
          owner ? (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityLabel={t.title}
              onPress={() => go('class-task-detail', { task: t.id })}
              style={[
                {
                  gap: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderRadius: 16,
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: colors.primary[200],
                },
                figma.cardShadow,
              ]}
            >
              {/* Figma Card_task (1002:4713): chip, title + progress beside a 48 mascot, due date. */}
              <Row style={{ gap: 8 }}>
                <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
                  <Badge tone={chipTone(t.category)}>{t.category}</Badge>
                  <T bold size={16} style={{ lineHeight: 24 }}>
                    {t.title}
                  </T>
                  <Row style={{ gap: 8, alignSelf: 'stretch' }}>
                    <View style={{ flex: 1 }}>
                      <Progress value={t.progress} height={4} />
                    </View>
                    <T size={14} style={{ lineHeight: 18, fontWeight: '600' }}>
                      {t.progress}%
                    </T>
                  </Row>
                </View>
                <Image
                  source={
                    skillGroups.find((g) => g.name === t.category)?.mascot ?? skillGroups[0].mascot
                  }
                  style={{ width: 64, height: 64 }}
                  resizeMode="contain"
                />
              </Row>
              <Row style={{ gap: 4 }}>
                <Icon name="calendar" size={20} color={colors.primary[800]} />
                <T size={14} style={{ lineHeight: 18 }}>
                  {t.due}
                </T>
              </Row>
            </Pressable>
          ) : (
            <TaskCard key={t.id} task={t} onPress={() => go('class-task-member', { task: t.id })} />
          ),
        )}
      </View>
    </Screen>
  );
}
function CreateTask() {
  const { classTasks, saveTask, currentClass } = useDemo();
  const { task } = useLocalSearchParams<{ task?: string }>();
  const initial = classTasks.find((t) => t.id === task);
  const [name, setName] = useState((initial?.title as string) || '');
  const [category, setCategory] = useState((initial?.category as string) || 'An toàn');
  const [error, setError] = useState('');
  const [description, setDescription] = useState(initial?.description || '');
  const [due, setDue] = useState(initial?.due || '19/10/2026');
  return (
    <Screen
      title={initial ? 'Chỉnh sửa nhiệm vụ' : 'Tạo nhiệm vụ'}
      onBack={() => back('class-tasks')}
      footer={
        <Button
          label={initial ? 'Lưu thay đổi' : 'Tạo nhiệm vụ'}
          onPress={() => {
            if (!name.trim()) {
              setError('Vui lòng nhập tên nhiệm vụ.');
              return;
            }
            saveTask({
              id: initial?.id || `task-${Date.now()}`,
              title: name.trim(),
              category,
              description,
              due,
              className: currentClass?.name || 'Lớp kỹ năng 8A',
              progress: initial?.progress || 0,
              status: initial?.status || 'Chưa làm',
            });
            go('class-tasks', {}, true);
          }}
        />
      }
    >
      {/* Figma "Tạo nhiệm vụ" (1002:5322): Bold 16 labels, group chips, then the content
          and requirement pickers and the two dates. */}
      <Field
        tone="auth"
        required
        label="Tên nhiệm vụ"
        placeholder="Ví dụ: Thực hành dọn dẹp phòng ngủ"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError('');
        }}
      />
      {error ? <T size={12}>{error}</T> : null}
      <Field
        tone="auth"
        label="Mô tả"
        placeholder="Nhập tóm tắt yêu cầu nhiệm vụ..."
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <T bold size={16} style={{ lineHeight: 24, marginBottom: 8 }}>
        Nhóm kỹ năng
      </T>
      <Chips
        options={['Tự lập', 'An toàn', 'Sức khỏe', 'Xã hội']}
        value={category}
        onChange={setCategory}
      />
      {[
        ['Nội dung', 'Kỹ năng xử lý khi có cháy', () => go('skill-category', { category })],
        ['Yêu cầu', 'Đạt ít nhất 80 điểm', () => {}],
      ].map(([label, value, onPress]) => (
        <View key={label as string} style={{ gap: 4, marginBottom: 16 }}>
          <T bold size={16} style={{ lineHeight: 24 }}>
            {label as string}
          </T>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label as string}
            onPress={onPress as () => void}
            style={{
              minHeight: 48,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 12,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.primary[400],
              backgroundColor: '#FFFFFF',
            }}
          >
            <T size={14} style={{ lineHeight: 18 }}>
              {value as string}
            </T>
            <Icon name="chevron-down" size={20} color={colors.primary[800]} />
          </Pressable>
        </View>
      ))}
      <T bold size={16} style={{ lineHeight: 24, marginBottom: 4 }}>
        Thời hạn
      </T>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Field label="Ngày bắt đầu" defaultValue="12/10/2026" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Hạn hoàn thành" value={due} onChangeText={setDue} />
        </View>
      </Row>
    </Screen>
  );
}
function ClassProgressSummary({
  value,
  count,
  description,
}: {
  value: number;
  count: string;
  description: string;
}) {
  const circumference = 2 * Math.PI * 54;
  // Figma "hero-section": #FFFFFF box, 120px ring, Baloo 32 percentage, "6/12 …" caption.
  return (
    <View
      style={{
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 24,
        gap: 8,
        borderRadius: 16,
        backgroundColor: colors.neutral[50],
        borderWidth: 1,
        borderColor: colors.primary[200],
      }}
    >
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: value }}
        style={{ width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ position: 'absolute' }}>
          <Svg width={120} height={120}>
            <Circle
              cx={60}
              cy={60}
              r={54}
              fill="none"
              stroke={colors.primary[200]}
              strokeWidth={10}
            />
            <Circle
              cx={60}
              cy={60}
              r={54}
              fill="none"
              stroke={colors.primary[700]}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={[circumference, circumference]}
              strokeDashoffset={circumference * (1 - value / 100)}
              rotation={-90}
              originX={60}
              originY={60}
            />
          </Svg>
        </View>
        <T num={500} size={32} style={{ lineHeight: 40 }}>
          {value}%
        </T>
      </View>
      <Row style={{ gap: 4 }}>
        {!!count && (
          <T num={500} size={17} style={{ lineHeight: 24 }}>
            {count}
          </T>
        )}
        <T bold size={16}>
          {description}
        </T>
      </Row>
    </View>
  );
}

function PersonalProgress() {
  // Figma "Tiến độ cá nhân" (1002:5238): the ring card, then "Lịch sử hoàn thành" as white
  // cards with a "Hoàn thành" chip and the skill group's mascot.
  const history = [
    ['Làm việc nhóm', 'Xã hội'],
    ['Thực hành an toàn khi có cháy', 'An toàn'],
    ['Sơ cứu vết trầy xước', 'Sức khỏe'],
  ] as const;
  return (
    <Screen title="Tiến độ" onBack={() => back('class-joined')}>
      <View style={{ gap: 20 }}>
        <ClassProgressSummary value={57} count="" description="4/7 nhiệm vụ" />
        <View style={{ gap: 8 }}>
          <T bold size={16} style={{ lineHeight: 24, color: colors.primary[600] }}>
            Lịch sử hoàn thành
          </T>
          {history.map(([title, group]) => (
            <Row
              key={title}
              style={[
                {
                  gap: 8,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 8,
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: colors.primary[200],
                },
                figma.cardShadow,
              ]}
            >
              <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
                <T size={16} numberOfLines={1} style={{ lineHeight: 24 }}>
                  {title}
                </T>
                <Badge tone="green">Hoàn thành</Badge>
              </View>
              <Image
                source={skillGroups.find((g) => g.name === group)?.mascot}
                style={{ width: 48, height: 48 }}
                resizeMode="contain"
              />
            </Row>
          ))}
        </View>
      </View>
    </Screen>
  );
}
function ClassSettings() {
  const demo = useDemo();
  const [name, setName] = useState(demo.currentClass?.name || 'Kỹ năng sống 8A');
  const [description, setDescription] = useState(
    demo.currentClass?.description || 'Lớp học bồi dưỡng kỹ năng sống',
  );
  const [toggles, setToggles] = useState([true, false, true, true, true]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<'name' | 'description' | null>(null);
  const [codeOpen, setCodeOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const permissionRows = ['Mời thành viên mới', 'Xem tiến độ lẫn nhau', 'Rời lớp'];
  const notificationRows = ['Thông báo nhiệm vụ mới', 'Nhắc nhở hạn hoàn thành'];
  const toggleRow = (label: string, index: number) => (
    <MenuRow key={label} label={label}>
      <Toggle
        label={label}
        value={toggles[index]}
        onValueChange={(value) =>
          setToggles((previous) => previous.map((item, i) => (i === index ? value : item)))
        }
      />
    </MenuRow>
  );
  return (
    <Screen title="Cài đặt lớp" onBack={() => back('class-detail')}>
      <Section title="Thông tin lớp" />
      <MenuGroup>
        <MenuRow
          label="Tên lớp"
          detail={name}
          onPress={() => {
            setDraft(name);
            setEditing('name');
          }}
        />
        <MenuRow
          label="Mô tả"
          detail={description.length > 24 ? description.slice(0, 24) + '…' : description}
          onPress={() => {
            setDraft(description);
            setEditing('description');
          }}
        />
        {/* Figma "Cài đặt lớp" (1789:12610): the code in SemiBold 14 with a copy icon. */}
        <MenuRow label="Mã lớp" onPress={() => setCodeOpen(true)}>
          <Row style={{ gap: 4 }}>
            <T size={14} style={{ lineHeight: 22, fontWeight: '600' }}>
              123456
            </T>
            <Icon name="copy" size={16} color={colors.primary[800]} />
          </Row>
        </MenuRow>
      </MenuGroup>
      <Gap />
      <Section title="Quyền thành viên" />
      <MenuGroup>{permissionRows.map(toggleRow)}</MenuGroup>
      <Gap />
      <Section title="Thông báo" />
      <MenuGroup>
        {notificationRows.map((label, index) => toggleRow(label, index + permissionRows.length))}
      </MenuGroup>
      <Gap size={20} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Giải tán lớp"
        onPress={() => setDeleteOpen(true)}
        style={[
          {
            minHeight: 48,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            backgroundColor: '#FFFFFF',
          },
          figma.card2Shadow,
        ]}
      >
        <T size={14} style={{ lineHeight: 21 }}>
          Giải tán lớp
        </T>
      </Pressable>
      <Notice
        visible={codeOpen}
        title="Mã lớp"
        description="123456"
        onClose={() => setCodeOpen(false)}
      />
      <Dialog
        visible={editing !== null}
        title={editing === 'name' ? 'Tên lớp' : 'Mô tả'}
        onClose={() => setEditing(null)}
      >
        <Field
          value={draft}
          onChangeText={setDraft}
          accessibilityLabel={editing === 'name' ? 'Tên lớp' : 'Mô tả'}
          multiline={editing === 'description'}
        />
        <Button
          label="Lưu thay đổi"
          disabled={editing === 'name' && !draft.trim()}
          onPress={() => {
            const nextName = editing === 'name' ? draft.trim() : name;
            const nextDescription = editing === 'description' ? draft : description;
            demo.saveClass(
              { name: nextName, description: nextDescription, role: 'owner' },
              demo.currentClass?.name,
            );
            setName(nextName);
            setDescription(nextDescription);
            setEditing(null);
          }}
        />
      </Dialog>
      <Dialog
        visible={deleteOpen}
        title="Giải tán lớp?"
        description="Bạn có chắc chắn muốn giải tán lớp. Tất cả dữ liệu lớp học sẽ bị xóa."
        onClose={() => setDeleteOpen(false)}
      >
        <ClassDialogArtwork />
        <Row>
          <Button
            label="Giải tán"
            style={{ flex: 1 }}
            onPress={() => {
              demo.removeCurrentClass();
              go('classes', {}, true);
            }}
          />
          <Button
            label="Hủy"
            style={{ flex: 1 }}
            variant="outline"
            onPress={() => setDeleteOpen(false)}
          />
        </Row>
      </Dialog>
    </Screen>
  );
}
function ClassDialogArtwork() {
  return (
    <Image
      source={require('../../assets/figma/onboarding-image-source.png')}
      resizeMode="cover"
      style={{ width: '100%', height: 150, borderRadius: 8 }}
    />
  );
}

function ClassRanking() {
  const [range, setRange] = useState('Tuần này');
  return (
    <Screen title="Bảng xếp hạng" onBack={() => back('class-detail')}>
      <Segments options={['Tuần này', 'Tháng này', 'Tất cả']} value={range} onChange={setRange} />
      <RankingContent
        podium={[
          ['An', '1100'],
          ['Hà', '1250'],
          ['Huy', '980'],
        ]}
        rows={['Mai', 'Quang', 'Nam', 'Văn']}
      />
    </Screen>
  );
}
