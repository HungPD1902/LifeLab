import { useState } from 'react';
import { Image, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useLocalSearchParams } from 'expo-router';
import {
  Badge,
  chipTone,
  Button,
  Card,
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
  Placeholder,
  Progress,
  Radio,
  Row,
  Screen,
  Section,
  Segments,
  Stats,
  Toggle,
  StatsRow,
  T,
} from '../components/ui';
import { ClassCard, MemberRow, RankingContent, TaskCard } from '../components/content';
import { members, tasks } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo } from '../state/demo';
import { useDesign } from '../design-system/theme';
import { colors, figma } from '../design-system/tokens';

export function ClassesScreen() {
  const { currentClass, savedClasses } = useDemo();
  return currentClass || savedClasses.length ? <ClassList /> : <ClassEmpty />;
}
function ClassEmpty() {
  // Figma "Chưa có lớp": 208px artwork, message, then the two actions 24 below.
  return (
    <Screen title="Lớp học" tabs="classes" onBack={() => go('home', {}, true)}>
      <View style={{ gap: 24 }}>
        <View style={{ alignItems: 'center', gap: 15 }}>
          <View
            style={{
              width: 208,
              height: 208,
              borderRadius: 51,
              backgroundColor: colors.primary[300],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="users" size={72} color={colors.primary[800]} />
          </View>
          <View style={{ gap: 4, paddingHorizontal: 13 }}>
            <T bold center size={14} style={{ lineHeight: 22 }}>
              Bạn chưa có lớp học nào
            </T>
            <T center size={10} style={{ lineHeight: 15 }}>
              Tham gia hoặc tạo một lớp mới để bắt đầu học cùng mọi người ngay thôi nào!
            </T>
          </View>
        </View>
        <ClassActions />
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
  if (id === 'class-create' || id === 'class-created')
    return <CreateClass success={id === 'class-created'} />;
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
  return <ClassDetail joined={id === 'class-joined'} leave={id === 'class-leave'} />;
}
function CreateClass({ success }: { success: boolean }) {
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
        label="Mô tả"
        placeholder="Giới thiệu về lớp"
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <Gap size={8} />
      <Row style={{ gap: 8, paddingHorizontal: 4 }}>
        <View style={{ flex: 1 }}>
          <T size={16}>Giới hạn thành viên</T>
          <T size={10} style={{ color: figma.muted, lineHeight: 15 }}>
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
          <Field label="Số thành viên tối đa" placeholder="32" keyboardType="number-pad" />
        </>
      )}
      <Gap size={20} />
      <View style={{ gap: 8, paddingHorizontal: 4 }}>
        <T size={16}>Cài đặt lớp</T>
        <View style={{ gap: 4 }}>
          <Radio
            label="Công khai"
            description="Mọi người đều có thể tham gia"
            selected={publicClass}
            onPress={() => setPublicClass(true)}
          />
          <Radio
            label="Riêng tư"
            description="Chỉ người có mã lớp mới có thể gửi yêu cầu tham gia."
            selected={!publicClass}
            onPress={() => setPublicClass(false)}
          />
        </View>
      </View>
      <Dialog
        visible={success}
        title="Tạo lớp thành công"
        description={`Bạn đã tạo thành công lớp “${demo.currentClass?.name || 'Kỹ năng sống 8A'}”`}
        image={<Placeholder height={199} style={{ borderRadius: 8 }} />}
        onClose={() => go('classes', {}, true)}
      >
        <Button label="Xem lớp ngay" onPress={() => go('class-detail', {}, true)} />
      </Dialog>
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
        {/* Figma "Tham gia lớp": illustration, instructions, two 48px buttons; 24 apart. */}
        <View style={{ gap: 24, paddingTop: 4 }}>
          <View style={{ paddingVertical: 16, alignItems: 'center' }}>
            <Image
              source={require('../../assets/figma/class-join.png')}
              accessibilityIgnoresInvertColors
              style={{ width: 165, height: 118, borderRadius: 16 }}
            />
          </View>
          <View style={{ gap: 4 }}>
            <T bold center size={18}>
              Nhập mã lớp để tham gia
            </T>
            <T center size={14} style={{ color: figma.muted }}>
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
        {/* Figma "Nhập mã" (1002:5168): #002B76 outlined input, 8px above "Tìm lớp". */}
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
        {error && (
          <>
            <T size={12}>{error}</T>
            <Gap />
          </>
        )}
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
      <Screen
        footer={
          <>
            <Button label="Về lớp học" onPress={() => go('classes', {}, true)} />
            <Button
              label="Xem lớp mẫu đã tham gia"
              variant="outline"
              onPress={() => go('class-joined', {}, true)}
            />
          </>
        }
      >
        {/* Figma "Gửi thành công" (1002:5193): 208 white disc with a 140 Primary/200 circle. */}
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            gap: 24,
            paddingBottom: 80,
          }}
        >
          <View
            style={{
              width: 208,
              height: 208,
              borderRadius: 104,
              backgroundColor: '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#03355F',
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.08,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            <View
              style={{
                width: 140,
                height: 140,
                borderRadius: 70,
                backgroundColor: colors.primary[200],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="check" size={64} color={colors.primary[700]} />
            </View>
          </View>
          <View style={{ gap: 4 }}>
            <T bold center size={20} style={{ lineHeight: 28 }}>
              Gửi yêu cầu thành công
            </T>
            <T center style={{ color: figma.muted, lineHeight: 21 }}>
              Yêu cầu tham gia lớp {name} đã được gửi. Hãy đợi quản trị viên duyệt yêu cầu nhé!
            </T>
          </View>
        </View>
      </Screen>
    );
  return (
    <Screen
      title="Thông tin lớp"
      onBack={() => back('class-code')}
      footer={
        <>
          <View style={{ height: 1, backgroundColor: colors.primary[300], marginBottom: 6 }} />
          <T center size={10} style={{ color: figma.muted }}>
            Bạn cần được quản trị viên chấp nhận trước khi trở thành thành viên.
          </T>
          <Button
            label="Gửi yêu cầu tham gia"
            onPress={() => go('class-request-sent', { name }, true)}
          />
          <Button label="Quay lại" variant="outline" onPress={() => back('class-code')} />
        </>
      }
    >
      {/* Figma "Gửi yêu cầu": class identity, general info rows, description. */}
      <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
        <Image
          source={require('../../assets/figma/class-cover.png')}
          style={{ width: 120, height: 89 }}
          resizeMode="contain"
        />
        <View style={{ gap: 4 }}>
          <T bold center size={18}>
            {name}
          </T>
          <T center size={14} style={{ color: figma.muted }}>
            Mã lớp: {params.code || '123456'}
          </T>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <T bold size={16} style={{ lineHeight: 24 }}>
          Thông tin chung
        </T>
        {[
          ['user', 'Người tạo lớp', 'Nguyễn Minh Anh'],
          ['users', 'Thành viên', '18 thành viên'],
          ['globe', 'Quyền riêng tư', 'Công khai'],
        ].map(([icon, label, value]) => (
          <Row key={label} style={{ gap: 8, paddingHorizontal: 8, minHeight: 40 }}>
            <Icon name={icon} size={20} color={colors.primary[900]} />
            <View style={{ flex: 1 }}>
              <T size={12} style={{ color: colors.primary[700] }}>
                {label}
              </T>
              <T bold size={14} style={{ lineHeight: 22 }}>
                {value}
              </T>
            </View>
          </Row>
        ))}
        <View style={{ gap: 4 }}>
          <T size={12} style={{ color: colors.primary[700], lineHeight: 18 }}>
            Mô tả
          </T>
          <T size={14} style={{ lineHeight: 21 }}>
            Lớp cùng học tập và thực hành các kỹ năng sống.
          </T>
        </View>
      </View>
    </Screen>
  );
}
// Figma "Keyboard" (1002:5174): rows 8 apart, keys 6 apart. Each key is white, r6,
// 1px #2763CA outline with a 3px bottom edge; Baloo 2 digit 22/20 over Capriola 8/10 letters.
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
        borderColor: colors.primary[700],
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

// Figma class info boxes: #FFFFFF, 1px #A0C2FF, radius 8.
const box = {
  backgroundColor: colors.neutral[50],
  borderWidth: 1,
  borderColor: colors.primary[300],
  borderRadius: 8,
} as const;
/** Figma "Tab": underline tabs, Medium 14/22, active #2763CA with a 1px bar. */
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
              style={{ lineHeight: 22, color: on ? colors.primary[700] : figma.muted }}
            >
              {label}
            </T>
            {on && (
              <View
                style={{ alignSelf: 'stretch', height: 1, backgroundColor: colors.primary[700] }}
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
      <View
        style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[100] }}
      />
      <View style={{ flex: 1 }}>
        <T bold size={14} style={{ lineHeight: 22 }}>
          {text}
        </T>
        <T size={12} style={{ color: figma.muted }}>
          {time}
        </T>
      </View>
    </Row>
  );
}
/** Figma small Card_Task used inside a class: title, group chip, date and an action. */
function ClassTaskRow({
  title,
  chip,
  date,
  done,
  onPress,
}: {
  title: string;
  chip: string;
  date: string;
  done?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        backgroundColor: colors.neutral[50],
        borderWidth: 1,
        borderBottomWidth: 3,
        borderColor: colors.primary[800],
      }}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <T bold size={14} style={{ lineHeight: 22 }}>
          {title}
        </T>
        <Row style={{ gap: 4 }}>
          <Badge tone={chipTone(chip)}>{chip}</Badge>
          <T size={10} style={{ lineHeight: 15 }}>
            {done ? 'Hoàn thành: ' : 'Hạn: '}
            <T num size={11}>
              {date}
            </T>
          </T>
        </Row>
      </View>
      {done ? (
        <Badge tone="green">Hoàn thành</Badge>
      ) : (
        <Button small label="Tiếp tục" onPress={onPress} />
      )}
    </Pressable>
  );
}
function ClassDetail({ joined, leave }: { joined: boolean; leave: boolean }) {
  const { currentClass, removeCurrentClass } = useDemo();
  const member = joined || leave;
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
        // Figma "Lớp đã tham gia": class info, tabs, personal progress, tasks, activity; 16 apart.
        <View style={{ gap: 16 }}>
          <View style={[box, { padding: 16, gap: 4 }]}>
            <T bold size={18}>
              {className}
            </T>
            <View>
              <T size={12} style={{ color: figma.muted }}>
                Giáo viên: Nguyễn Thị Lan
              </T>
              <Row style={{ gap: 4 }}>
                <Icon name="users" size={16} color={figma.muted} />
                <T size={12} style={{ color: figma.muted }}>
                  32 thành viên
                </T>
              </Row>
            </View>
          </View>
          <ClassTabs active="Tổng quan" member />
          <ProgressCard title="Tiến độ cá nhân" onDetail={() => go('class-progress')} />
          <View style={{ gap: 4 }}>
            <T bold size={14} style={{ lineHeight: 22 }}>
              Nhiệm vụ hiện tại
            </T>
            <ClassTaskRow
              title="Thực hành an toàn khi có cháy"
              chip="An toàn"
              date="15/10/2026"
              onPress={() => go('class-task-member')}
            />
          </View>
          <View style={{ gap: 4 }}>
            <T bold size={14} style={{ lineHeight: 22 }}>
              Đã hoàn thành gần đây
            </T>
            <ClassTaskRow
              title="Lập kế hoạch chi tiêu"
              chip="Tự lập"
              date="12/10/2026"
              done
              onPress={() => go('class-task-member', { task: '1' })}
            />
          </View>
          <View style={{ gap: 4 }}>
            <T bold size={14} style={{ lineHeight: 22 }}>
              Hoạt động lớp
            </T>
            <ActivityRow
              text="Giáo viên Nguyễn Thị Lan đã giao nhiệm vụ mới: “Nấu ăn cơ bản”"
              time="1 ngày trước"
            />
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
            <T bold size={16} style={{ color: colors.primary[700] }}>
              Hoạt động gần đây
            </T>
            <ActivityRow text="Nguyễn Văn An hoàn thành nhiệm vụ" time="Hôm qua, 12:20" />
            <ActivityRow text="Trần Gia Huy hoàn thành nhiệm vụ" time="Hôm qua, 10:00" />
          </View>
        </View>
      )}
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
          <View style={{ gap: 4 }}>
            <Row between>
              <T bold size={14} style={{ lineHeight: 22 }}>
                Chờ duyệt
              </T>
              <Badge>{`${pendingMembers.length} yêu cầu`}</Badge>
            </Row>
            {pendingMembers
              .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
              .map((n) => (
                <View
                  key={n}
                  style={{
                    paddingVertical: 8,
                    gap: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.primary[300],
                  }}
                >
                  <Row style={{ gap: 8 }}>
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: colors.primary[100],
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <T bold size={14} style={{ lineHeight: 22 }}>
                        {n}
                      </T>
                      <T size={12} style={{ color: figma.muted }}>
                        Đang chờ duyệt
                      </T>
                    </View>
                  </Row>
                  <Row style={{ gap: 16 }}>
                    <Button
                      size="medium"
                      label="Chấp nhận"
                      style={{ flex: 1 }}
                      onPress={() => go('class-accept', { name: n })}
                    />
                    <Button
                      size="medium"
                      label="Từ chối"
                      variant="outline"
                      style={{ flex: 1 }}
                      onPress={() => go('class-reject', { name: n })}
                    />
                  </Row>
                </View>
              ))}
          </View>
        )
      ) : (
        <>
          {readOnly && (
            <T size={12} style={{ color: figma.muted, marginBottom: 4 }}>
              32 thành viên
            </T>
          )}
          {members
            .filter((m) => m.name.toLowerCase().includes(query.toLowerCase()))
            .map((m) => (
              <MemberRow
                key={m.name}
                name={m.name}
                subtitle={m.role}
                progress={readOnly ? undefined : m.progress}
                right={readOnly ? <Icon name="more-horizontal" size={16} /> : undefined}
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
            label={id === 'class-reject' ? 'Từ chối' : 'Chấp nhận'}
            style={{ flex: 1 }}
            onPress={confirm}
          />
          <Button
            label="Huỷ"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => back('class-pending')}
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
              <T bold size={12} style={{ color: colors.primary[700] }}>
                Chi tiết
              </T>
              <Icon name="chevron-right" size={16} color={colors.primary[700]} />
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
            ['3', 'Đang học', colors.primary[700]],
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
  // Figma "Chi tiết tv": profile card, three stats, total progress, task history; 12 apart.
  return (
    <Screen
      title="Thành viên"
      onBack={() => back(role === 'member' ? 'class-members-view' : 'class-members')}
    >
      <View style={{ gap: 12 }}>
        <Row
          style={{
            gap: 16,
            paddingVertical: 8,
            paddingHorizontal: 16,
            minHeight: 88,
            borderRadius: 12,
            backgroundColor: colors.neutral[50],
            borderWidth: 2,
            borderBottomWidth: 4,
            borderColor: colors.primary[800],
          }}
        >
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.primary[100],
            }}
          />
          <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
            <T bold size={18}>
              {name}
            </T>
            <Badge>Học viên</Badge>
          </View>
        </Row>
        <Row style={{ gap: 8 }}>
          {[
            ['12', 'Hoàn thành'],
            ['3', 'Đang làm'],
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
        <ProgressCard title="Tiến độ tổng" />
        <View style={{ gap: 4 }}>
          <T bold size={16} style={{ color: colors.primary[700] }}>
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
                borderBottomColor: colors.primary[300],
              }}
            >
              <View style={{ flex: 1 }}>
                <T bold size={14} style={{ lineHeight: 22 }}>
                  {title}
                </T>
                <T size={12} style={{ color: figma.muted }}>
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
            <T bold size={18} style={{ color: colors.primary[700] }}>
              Danh sách thành viên
            </T>
            {rows.map(([name, activity, status, value]) => (
              <MemberRow
                key={name}
                name={name}
                subtitle={activity}
                onPress={() => go('class-member-detail', { name })}
                right={
                  <Row style={{ gap: 4 }}>
                    <Badge
                      tone={
                        status === 'Hoàn thành'
                          ? 'green'
                          : status === 'Đang làm'
                            ? 'yellow'
                            : 'disable'
                      }
                    >
                      {status}
                    </Badge>
                    <T
                      num={600}
                      size={15}
                      style={{ color: colors.primary[700], width: 40, textAlign: 'right' }}
                    >
                      {value}%
                    </T>
                  </Row>
                }
              />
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
          <>
            <View style={{ gap: 4, alignItems: 'flex-start' }}>
              <Badge>{task.category}</Badge>
              <T bold size={18}>
                {task.title}
              </T>
              <T size={12} style={{ color: figma.muted }}>
                {task.description ||
                  'Học viên thực hành các bước xử lý tình huống khi có cháy xảy ra tại nhà hoặc trường học.'}
              </T>
            </View>
            <View style={{ height: 1, backgroundColor: colors.primary[300], marginVertical: 12 }} />
          </>
        ) : (
          <View style={{ gap: 8, alignItems: 'flex-start', marginBottom: 20 }}>
            <Badge>{task.category}</Badge>
            <View>
              <T bold size={18} style={{ color: colors.primary[700] }}>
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
            <View style={{ gap: 8 }}>
              <T bold size={16}>
                Thông tin nhiệm vụ
              </T>
              <View>
                {[
                  ['Giao cho', '20 thành viên', false],
                  ['Ngày bắt đầu', '10/10/2026', true],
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
            <View style={{ height: 1, backgroundColor: colors.primary[300], marginVertical: 12 }} />
            <View>
              <Progress value={20} label="Tiến độ lớp" />
            </View>
            <Gap size={12} />
            <Row style={{ gap: 8 }}>
              {[
                ['6', 'Hoàn thành'],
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
    owner
      ? filter === 'Đã hoàn thành'
        ? t.progress === 100
        : t.progress < 100
      : filter === 'Đang diễn ra' || filter === 'Tất cả' || t.category === filter,
  );
  return (
    <Screen
      title="Nhiệm vụ lớp"
      onBack={() => back(owner ? 'class-detail' : 'class-joined')}
      footer={
        owner ? (
          <Button label="Tạo nhiệm vụ" icon="plus" onPress={() => go('class-task-create')} />
        ) : undefined
      }
    >
      {owner ? (
        <Segments
          variant="underline"
          options={['Đang diễn ra', 'Đã hoàn thành']}
          value={filter}
          onChange={setFilter}
        />
      ) : (
        <Chips
          options={['Tất cả', 'Tự lập', 'An toàn', 'Sức khỏe', 'Xã hội']}
          value={filter === 'Đang diễn ra' ? 'Tất cả' : filter}
          onChange={setFilter}
        />
      )}
      <View style={{ gap: 12 }}>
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
                  borderColor: colors.primary[300],
                },
                figma.cardShadow,
              ]}
            >
              {/* Figma Card_task (1002:4713): chip, title + progress beside a 48 mascot, due date. */}
              <View style={{ alignItems: 'flex-start' }}>
                <Badge>{t.category}</Badge>
              </View>
              <Row style={{ gap: 8, alignItems: 'flex-start' }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <T bold size={14} style={{ lineHeight: 22 }}>
                    {t.title}
                  </T>
                  <View style={{ gap: 8 }}>
                    <View>
                      <Row style={{ justifyContent: 'flex-end', gap: 2 }}>
                        <T num size={11} style={{ lineHeight: 16 }}>
                          {`${Math.round(t.progress / 10)}/10`}
                        </T>
                        <T size={10} style={{ lineHeight: 15 }}>
                          hoàn thành
                        </T>
                      </Row>
                      <Progress value={t.progress} height={6} />
                    </View>
                    <View style={{ height: 1, backgroundColor: colors.primary[300] }} />
                  </View>
                </View>
                <Image
                  source={require('../../assets/figma/mascot-an-toan.png')}
                  style={{ width: 48, height: 48 }}
                  resizeMode="contain"
                />
              </Row>
              <Row style={{ gap: 4 }}>
                <Icon name="calendar" size={16} color={colors.primary[900]} />
                <T size={10} style={{ lineHeight: 15 }}>
                  Hạn:{' '}
                  <T num size={11}>
                    {t.due}
                  </T>
                </T>
              </Row>
            </Pressable>
          ) : (
            <TaskCard
              key={t.id}
              task={t}
              progressLabel="title"
              onPress={() => go('class-task-member', { task: t.id })}
            />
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
  const [assign, setAssign] = useState('Tất cả thành viên');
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
      <Field
        label="Tên nhiệm vụ"
        placeholder="Ví dụ: Thực hành dọn dẹp phòng ngủ"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError('');
        }}
      />
      {error && <T size={12}>{error}</T>}
      <Field
        label="Mô tả"
        placeholder="Nhập tóm tắt yêu cầu nhiệm vụ..."
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <Section title="Nhóm kỹ năng:" />
      <Chips
        options={['Tự lập', 'An toàn', 'Sức khỏe', 'Xã hội']}
        value={category}
        onChange={setCategory}
      />
      <Section title="Nội dung:" />
      <Card style={{ padding: 12 }} onPress={() => go('skill-category', { category })}>
        <Row between>
          <T size={14}>Kỹ năng xử lý khi có cháy</T>
          <Icon name="chevron-down" size={16} />
        </Row>
      </Card>
      <Gap size={24} />
      <Section title="Giao cho" />
      <Radio
        label="Tất cả thành viên"
        selected={assign === 'Tất cả thành viên'}
        onPress={() => setAssign('Tất cả thành viên')}
      />
      <Radio
        label="Chọn thành viên"
        selected={assign === 'Chọn thành viên'}
        onPress={() => setAssign('Chọn thành viên')}
      />
      {assign === 'Chọn thành viên' && <MemberPicker />}
      <Gap size={20} />
      <Section title="Thời hạn" />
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
function MemberPicker() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <Card>
      {members.slice(0, 4).map((m) => (
        <Pressable
          key={m.name}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selected.includes(m.name) }}
          onPress={() =>
            setSelected(
              selected.includes(m.name)
                ? selected.filter((n) => n !== m.name)
                : [...selected, m.name],
            )
          }
          style={{ paddingVertical: 9 }}
        >
          <Row>
            <Icon name={selected.includes(m.name) ? 'check-square' : 'square'} size={16} />
            <T size={12}>{m.name}</T>
          </Row>
        </Pressable>
      ))}
    </Card>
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
        borderColor: colors.primary[300],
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
              stroke={colors.primary[100]}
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
  // Figma "Tiến độ cá nhân": hero ring, stats, achievements, completion history; 12 apart.
  return (
    <Screen title="Tiến độ" onBack={() => back('class-joined')}>
      <View style={{ gap: 12 }}>
        <ClassProgressSummary value={57} count="" description="4/7 nhiệm vụ hoàn thành" />
        <Stats
          data={[
            { value: '4', label: 'Hoàn thành' },
            { value: '1', label: 'Đang làm' },
            { value: '2', label: 'Còn lại' },
          ]}
        />
        <View style={{ gap: 4 }}>
          <T bold size={16} style={{ color: colors.primary[700] }}>
            Thành tích
          </T>
          {[
            ['Hoàn thành kỹ năng Sức khỏe', 'Đạt 100% tiến trình học tập'],
            ['Chuỗi 5 ngày học liên tiếp', 'Duy trì thói quen rèn luyện'],
          ].map(([title, caption]) => (
            <View key={title} style={[box, { borderRadius: 12, padding: 12 }]}>
              <ActivityRow text={title} time={caption} />
            </View>
          ))}
        </View>
        <View style={{ gap: 4 }}>
          <T bold size={16} style={{ color: colors.primary[700] }}>
            Lịch sử hoàn thành
          </T>
          {['Sơ cứu cơ bản', 'Lập kế hoạch chi tiêu', 'Kỹ năng giao tiếp nhóm'].map((t) => (
            <Row
              key={t}
              between
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                minHeight: 58,
                borderBottomWidth: 1,
                borderBottomColor: colors.primary[300],
              }}
            >
              <T bold size={14} style={{ lineHeight: 22 }}>
                {t}
              </T>
              <Badge tone="green">Hoàn thành</Badge>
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
    <Screen
      title="Cài đặt lớp"
      onBack={() => back('class-detail')}
      footer={
        <Button label="Giải tán lớp" variant="outline" danger onPress={() => setDeleteOpen(true)} />
      }
    >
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
        <MenuRow label="Mã lớp" detail="ABC123" onPress={() => setCodeOpen(true)} />
      </MenuGroup>
      <Gap />
      <Section title="Quyền thành viên" />
      <MenuGroup>{permissionRows.map(toggleRow)}</MenuGroup>
      <Gap />
      <Section title="Thông báo" />
      <MenuGroup>
        {notificationRows.map((label, index) => toggleRow(label, index + permissionRows.length))}
      </MenuGroup>
      <Notice
        visible={codeOpen}
        title="Mã lớp"
        description="ABC123"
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
      <RankingContent />
    </Screen>
  );
}
