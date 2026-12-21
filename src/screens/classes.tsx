import { useEffect, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  Share,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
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
  StatBox,
  TabSegments,
  T,
} from '../components/ui';
import {
  babyMascot,
  ClassCard,
  MemberRow,
  RankingContent,
  skillGroups,
  TaskCard,
} from '../components/content';
import { members, tasks } from '../data/content';
import type { ScreenId } from '../data/screens';
import { back, go } from '../navigation';
import { useDemo, useLearnerProgress } from '../state/demo';
import { useDesign, useNumberFont } from '../design-system/theme';
import { colors, figma } from '../design-system/tokens';

// The mascot celebrating (3s at 24fps, looping animated WebP with transparency), from the
// mascot video: shown when a class is created and when a join request is sent.
const celebrateMascot = require('../../assets/figma/class-celebrate-mascot.webp');
// The animation is ~0.5 MB: start loading it as soon as the create / join flow opens, so it is
// ready (and plays at once) when the success screen shows.
function usePreloadCelebration() {
  useEffect(() => {
    const source = celebrateMascot as string | { uri?: string } | number;
    const uri =
      typeof source === 'string'
        ? source
        : typeof source === 'object'
          ? source.uri
          : Image.resolveAssetSource?.(source)?.uri;
    if (uri) void Image.prefetch(uri).catch(() => {});
  }, []);
}

export function ClassesScreen() {
  const { currentClass, savedClasses } = useDemo();
  return currentClass || savedClasses.length ? <ClassList /> : <ClassEmpty />;
}
function ClassEmpty() {
  // Figma "Lớp học · Trống" (1002:4743): the mascot in a box (210×170), a Bold 24/32 message over
  // Medium 16/24 and the two actions, centred on the screen.
  return (
    <Screen title="Lớp học" tabs="classes" onBack={() => go('home', {}, true)}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 24, paddingBottom: 36 }}>
        <Image
          source={require('../../assets/figma/class-empty.png')}
          accessibilityIgnoresInvertColors
          style={{ width: 210, height: 170, alignSelf: 'center' }}
        />
        <View style={{ gap: 28 }}>
          <View style={{ alignSelf: 'center', maxWidth: 324 }}>
            <T bold center size={24}>
              Bạn chưa có lớp học nào
            </T>
            <T center size={16} style={{ color: colors.primary[600] }}>
              Tham gia hoặc tạo một lớp mới để bắt đầu học cùng mọi người ngay thôi nào!
            </T>
          </View>
          <ClassActions />
        </View>
      </View>
    </Screen>
  );
}
function ClassActions({ icons = false }: { icons?: boolean }) {
  return (
    <Row style={{ gap: 16 }}>
      <Button
        style={{ flex: 1, paddingHorizontal: 12 }}
        label="Tham gia"
        icon={icons ? 'maximize' : undefined}
        onPress={() => go('class-join')}
      />
      <Button
        style={{ flex: 1, paddingHorizontal: 12 }}
        label="Tạo lớp"
        icon={icons ? 'plus' : undefined}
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
      <ClassActions icons />
      <Gap size={32} />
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
  if (id === 'class-invite') return <ClassInvite />;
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
  usePreloadCelebration();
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
  // Figma "Tạo lớp" (1002:4796): form, member limit and class settings, all 16 apart.
  return (
    <Screen
      title="Tạo lớp"
      onBack={() => back('classes')}
      footer={<Button label="Tạo lớp" onPress={create} />}
    >
      <Field
        tone="auth"
        label="Tên lớp"
        spacing={16}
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
        spacing={16}
        placeholder="Giới thiệu về lớp"
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <Row style={{ gap: 8, paddingHorizontal: 4 }}>
        <View style={{ flex: 1 }}>
          <T bold size={17}>
            Giới hạn thành viên
          </T>
          <T size={14}>Thiết lập số lượng người tối đa trong lớp</T>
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
      <Gap size={16} />
      <View style={{ gap: 4, paddingHorizontal: 4 }}>
        <T bold size={16}>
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
  usePreloadCelebration();
  const params = useLocalSearchParams<{ name?: string; code?: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [qr, setQr] = useState(false);
  const sent = id === 'class-request-sent';
  const name = params.name || 'Kỹ năng sống 8A';
  // The success popup has no buttons in Figma: it closes by itself (or on a tap outside).
  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => go('classes', {}, true), 3000);
    return () => clearTimeout(timer);
  }, [sent]);
  if (id === 'class-join')
    return (
      <Screen title="Tham gia lớp" onBack={() => back('classes')}>
        {/* Figma "Tham gia lớp" (1002:5203): the mascot with a QR code (250×204) over two 48px
            buttons 8 apart. */}
        <View style={{ gap: 24 }}>
          <Image
            source={require('../../assets/figma/class-join-qr.png')}
            accessibilityIgnoresInvertColors
            style={{ width: 250, height: 204, marginVertical: 20, alignSelf: 'center' }}
          />
          <View style={{ gap: 8 }}>
            <Button label="Nhập mã lớp" onPress={() => go('class-code')} />
            <Button label="Quét mã QR" variant="outline" onPress={() => setQr(true)} />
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
      <Screen title="Nhập mã lớp" onBack={() => back('class-join')}>
        {/* Figma "Nhập mã lớp" (1002:5168): one input, 16 above "Tìm lớp". */}
        <Field
          tone="auth"
          spacing={16}
          accessibilityLabel="Mã lớp"
          placeholder="Nhập mã lớp ( VD: 123456)"
          value={code}
          onChangeText={updateCode}
          autoCapitalize="characters"
          autoCorrect={false}
          // The phone's own keyboard opens with the screen (the code mixes letters and digits).
          autoFocus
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
  return (
    <Screen
      title="Thông tin lớp"
      onBack={() => (sent ? go('classes', {}, true) : back('class-code'))}
      footer={
        <Button
          label="Gửi yêu cầu"
          onPress={() => go('class-request-sent', { name, code: params.code ?? '' }, true)}
        />
      }
    >
      {/* Figma "Gửi yêu cầu" (1002:5286): 140×104 cover, SemiBold 18/26 name over a 14/18
          caption; Bold 20/28 headings; info rows Medium 16/24 in one white bordered box. */}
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
          <T bold size={20}>
            Thông tin chung
          </T>
          <View style={[box, { padding: 7, gap: 8 }]}>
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
          <T bold size={20}>
            Mô tả
          </T>
          <T size={16} style={{ lineHeight: 24 }}>
            Lớp cùng học tập và thực hành các kỹ năng sống.
          </T>
        </View>
      </View>
      {/* Figma "Đã gửi yêu cầu" (1002:5193): the mascot over the message, on the class. */}
      <Dialog
        visible={sent}
        title="Gửi yêu cầu thành công"
        image={
          <Image
            source={celebrateMascot}
            accessibilityIgnoresInvertColors
            style={{ width: 104, height: 104, alignSelf: 'center' }}
            resizeMode="contain"
          />
        }
        onClose={() => go('classes', {}, true)}
      />
    </Screen>
  );
}

// Figma class info boxes: #FFFFFF, 1px #96DFFF, radius 8.
const box = {
  backgroundColor: colors.neutral[50],
  borderWidth: 1,
  borderColor: colors.primary[200],
  borderRadius: 8,
} as const;
// Figma "Text_info" (1002:5118): 40 avatar, Medium 16/24 line and 12/18 time in Text/primary,
// rows 12 apart with a 1px Primary/100 rule under each.
function ActivityRow({
  text,
  time,
  avatar,
}: {
  text: string;
  time: string;
  avatar?: ImageSourcePropType;
}) {
  return (
    <View style={{ gap: 12 }}>
      <Row style={{ gap: 8 }}>
        {avatar ? (
          <Image source={avatar} style={{ width: 40, height: 40, borderRadius: 20 }} />
        ) : (
          <Avatar size={40} />
        )}
        <View style={{ flex: 1 }}>
          <T
            size={16}
            numberOfLines={1}
            style={{ lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}
          >
            {text}
          </T>
          <T size={12} style={{ lineHeight: 18, fontWeight: '500', color: colors.primary[800] }}>
            {time}
          </T>
        </View>
      </Row>
      <View style={{ height: 1, backgroundColor: colors.primary[200] }} />
    </View>
  );
}
// Figma "Tab" rows of "Lớp đã tạo" / "Lớp đã tham gia" (1986:11722): white, radius 8, padding 8,
// "card 2" shadow, a 24px icon in a 32 slot, Medium 16/24 label and a 20px chevron; 4 apart.
function ClassMenu({ member }: { member: boolean }) {
  const rows: [string, string, ScreenId][] = [
    ['users', 'Thành viên', member ? 'class-members-view' : 'class-members'],
    ['clipboard', 'Nhiệm vụ', member ? 'class-tasks-member' : 'class-tasks'],
    ['rank', 'Xếp hạng', 'class-ranking'],
  ];
  return (
    <View style={{ gap: 4 }}>
      {rows.map(([icon, label, target]) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => go(target)}
          style={({ pressed }) => [
            {
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              padding: 8,
              borderRadius: 8,
              backgroundColor: '#fff',
              ...figma.card2Shadow,
            },
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={icon} size={24} color={colors.primary[800]} />
          </View>
          <T
            size={16}
            style={{ flex: 1, lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}
          >
            {label}
          </T>
          <Icon name="chevron-right" size={20} color={colors.primary[800]} />
        </Pressable>
      ))}
    </View>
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
        // Figma "Lớp đã tham gia" (1986:11568): Card_class header, then the menu, the current
        // task card and class activity, 16 apart.
        <View style={{ gap: 20 }}>
          <View
            style={[
              box,
              {
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                height: 104,
                paddingHorizontal: 7,
                borderRadius: 24,
                borderColor: colors.primary[600],
              },
            ]}
          >
            <Image
              source={require('../../assets/figma/class-cover.png')}
              style={{ width: 72, height: 72 }}
              resizeMode="contain"
            />
            <View style={{ flex: 1, gap: 12 }}>
              <T
                bold
                size={20}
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
            <ClassMenu member />
            <View style={{ gap: 4 }}>
              <T bold size={16}>
                Nhiệm vụ hiện tại
              </T>
              <TaskCard task={tasks[0]} onPress={() => go('class-task-member')} />
            </View>
            <View style={{ gap: 4 }}>
              <T bold size={16}>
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
          </View>
          <ClassMenu member={false} />
          {/* Figma "row-Tên lớp" (1986:11470): "Mã lớp", padding 12/16, the "card" shadow. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mã lớp"
            onPress={() => go('class-invite')}
            style={({ pressed }) => [
              {
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                backgroundColor: '#fff',
                ...figma.cardShadow,
              },
              pressed && { opacity: 0.85 },
            ]}
          >
            <T
              size={16}
              style={{ flex: 1, lineHeight: 24, fontWeight: '500', color: colors.primary[800] }}
            >
              Mã lớp
            </T>
            <Icon name="chevron-right" size={20} color={colors.primary[800]} />
          </Pressable>
          <View style={{ gap: 8 }}>
            <T bold size={20} style={{ lineHeight: 28, color: colors.primary[800] }}>
              Hoạt động gần đây
            </T>
            <View style={{ gap: 12 }}>
              <ActivityRow text="Nguyễn Văn An hoàn thành nhiệm vụ" time="Hôm qua, 12:20" />
              <ActivityRow
                text="Trần Gia Huy hoàn thành nhiệm vụ"
                time="Hôm qua, 10:00"
                avatar={require('../../assets/figma/rank-avatar-2.png')}
              />
            </View>
          </View>
        </View>
      )}
      {/* Figma "Đã tạo lớp" (1789:12380): the new class, under a popup with its QR code. */}
      <Dialog visible={created} title="" onClose={() => go('class-detail', {}, true)}>
        <ClassQr name={className} scale={0.675} />
        <Button
          label="Chia sẻ"
          icon="share"
          onPress={() => void shareClass(className).catch(() => {})}
        />
      </Dialog>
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
// Figma member rows use the mascots as avatars: the bear, then the red and purple ones.
const memberAvatars = [
  undefined,
  require('../../assets/figma/profile-avatar-mascot.png'),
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
          <SearchField
            label="Tìm kiếm thành viên"
            value={query}
            onChangeText={setQuery}
            spacing={pending ? 12 : 16}
          />
        ) : (
          <Field placeholder="Tìm thành viên" value={query} onChangeText={setQuery} />
        ))}
      {!readOnly && (
        <Segments
          variant={design ? 'underline' : 'pill'}
          spacing={8}
          counts={pending && !empty ? { 'Chờ duyệt': pendingMembers.length } : undefined}
          options={['Thành viên', 'Chờ duyệt']}
          value={pending ? 'Chờ duyệt' : 'Thành viên'}
          onChange={(v) => go(v.startsWith('Chờ') ? 'class-pending' : 'class-members', {}, true)}
        />
      )}
      {pending ? (
        empty ? (
          <View style={{ flex: 1, minHeight: 360, justifyContent: 'center' }}>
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
                    paddingVertical: 16,
                    marginBottom: 4,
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
                right={<Icon name="chevron-right" size={16} color={colors.primary[800]} />}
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
            style={{ flex: 1, paddingHorizontal: 8 }}
            onPress={() => back('class-pending')}
          />
          <Button
            label={id === 'class-reject' ? 'Từ chối' : 'Chấp nhận'}
            style={{ flex: 1, paddingHorizontal: 8 }}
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
    ['Tự sơ cứu vết thương', 'Hoàn thành: 20/10/2026', 'Hoàn thành'],
    ['Thực hành an toàn khi có cháy', 'Hạn: 5/11/2026', 'Đang học'],
    ['Lập kế hoạch chi tiêu', 'Hạn: 21/11/2026', 'Chưa học'],
  ];
  // Figma "Hồ sơ thành viên" (1002:4726): profile card, "Tiến độ" bar, task history.
  return (
    <Screen
      title="Thành viên"
      onBack={() => back(role === 'member' ? 'class-members-view' : 'class-members')}
    >
      <View style={{ gap: 16 }}>
        <Row
          style={{
            gap: 16,
            height: 88,
            paddingHorizontal: 15,
            borderRadius: 12,
            backgroundColor: colors.neutral[50],
            borderWidth: 1,
            borderColor: colors.primary[600],
          }}
        >
          <Avatar size={56} />
          <View style={{ flex: 1, gap: 8, alignItems: 'flex-start' }}>
            <T bold size={20}>
              {name}
            </T>
            <Badge pill>Học viên</Badge>
          </View>
        </Row>
        <View style={{ height: 62, paddingVertical: 8 }}>
          {/* The 28px title line sits in an 18px row, as in Figma. */}
          <T bold size={20} style={{ marginVertical: -5 }}>
            Tiến độ
          </T>
          <T size={14} style={{ alignSelf: 'flex-end', lineHeight: 22 }}>
            4/7 nhiệm vụ
          </T>
          <View>
            <Progress value={57} />
          </View>
        </View>
        <View style={{ gap: 4 }}>
          <T bold size={20}>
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
                gap: 8,
                paddingVertical: i ? 8 : 4,
                marginHorizontal: 8,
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
                width={76}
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
  const learner = useLearnerProgress();
  const classTasks = useDemo().classTasks.map((t) => ({ ...t, progress: learner(t.progress) }));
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
          <ClassProgressSummary value={57} />
          <TaskStats />
          <View style={{ gap: 4 }}>
            <T bold size={20}>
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
                  width={76}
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
              {
                gap: 16,
                paddingVertical: 11,
                paddingHorizontal: 15,
                borderRadius: 16,
                marginBottom: 8,
              },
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
                task.category === 'An toàn'
                  ? babyMascot
                  : (skillGroups.find((g) => g.name === task.category)?.mascot ?? babyMascot)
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
                <Icon name="calendar" size={16} color={colors.primary[800]} />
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
              <T bold size={20}>
                Thông tin nhiệm vụ
              </T>
              <View style={{ paddingHorizontal: 8 }}>
                {[
                  ['Ngày bắt đầu', '12/10/2026'],
                  ['Hạn hoàn thành', task.due],
                  ['Điều kiện', 'Đạt ít nhất 80 điểm'],
                ].map(([label, value]) => (
                  <Row between key={label} style={{ paddingVertical: 4 }}>
                    <T size={14} style={{ color: figma.muted }}>
                      {label}
                    </T>
                    <T bold size={12} style={{ lineHeight: 16 }}>
                      {value}
                    </T>
                  </Row>
                ))}
              </View>
            </View>
            <Gap size={4} />
            <Row between style={{ alignItems: 'flex-end', marginBottom: 4 }}>
              <T bold size={20}>
                Tiến độ lớp
              </T>
              <T size={14} style={{ lineHeight: 22, color: colors.primary[600] }}>
                {task.progress}%
              </T>
            </Row>
            <View>
              <Progress value={task.progress} />
            </View>
            <Gap size={8} />
            <TaskStats />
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
                    <Icon name="check" size={16} color={colors.primary[800]} />
                    <T size={14} style={{ flex: 1, color: figma.muted }}>
                      {t}
                    </T>
                  </Row>
                ),
              )}
            </View>
            <View style={{ gap: 4 }}>
              <Row style={{ gap: 4 }}>
                <Icon name="target" size={20} color={colors.primary[800]} />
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
      {/* Figma "Nhiệm vụ được giao" (1002:5226): the member's list has no filter, cards 16
          apart; the organiser's (1002:4706) are 8 apart and without a button. */}
      {owner && (
        <Segments
          variant="underline"
          options={['Đang diễn ra', 'Đã hoàn thành']}
          value={filter}
          onChange={setFilter}
          spacing={16}
        />
      )}
      <View style={{ gap: owner ? 8 : 16 }}>
        {shown.map((t) =>
          owner ? (
            <TaskCard
              key={t.id}
              task={t}
              action={false}
              onPress={() => go('class-task-detail', { task: t.id })}
            />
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
        spacing={16}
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
        spacing={16}
        placeholder="Nhập tóm tắt yêu cầu nhiệm vụ..."
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <T bold size={16} style={{ lineHeight: 24, marginBottom: 4 }}>
        Nhóm kỹ năng
      </T>
      <Chips
        options={['Tự lập', 'An toàn', 'Sức khỏe', 'Xã hội']}
        value={category}
        onChange={setCategory}
      />
      <Gap size={4} />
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
              borderWidth: 1.5,
              borderColor: colors.primary[200],
              backgroundColor: '#FFFFFF',
            }}
          >
            <T size={16}>{value as string}</T>
            <Icon name="chevron-down" size={24} color={colors.primary[800]} />
          </Pressable>
        </View>
      ))}
      <T bold size={16} style={{ lineHeight: 24, marginBottom: 4 }}>
        Thời hạn
      </T>
      <Row style={{ gap: 16 }}>
        <DateField label="Ngày bắt đầu" defaultValue="12/10/2026" />
        <DateField label="Hạn hoàn thành" value={due} onChangeText={setDue} />
      </Row>
    </Screen>
  );
}
// Figma "Ngày chọn" (1002:5345): Medium 12/18 label over a 34px box, 1px Border/light, the date
// in Baloo 14/18.
function DateField({ label, ...props }: TextInputProps & { label: string }) {
  const fontFamily = useNumberFont();
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <T size={12}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        {...props}
        style={{
          height: 34,
          paddingVertical: 0,
          paddingHorizontal: 12,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: colors.primary[200],
          color: colors.primary[800],
          fontFamily,
          fontSize: 14,
          letterSpacing: 0.28,
          width: '100%',
        }}
      />
    </View>
  );
}
// Figma stats_row of the task screens (1002:5140, 1002:4788).
function TaskStats() {
  return (
    <Row style={{ gap: 8 }}>
      <StatBox value={6} label="Thành viên" />
      <StatBox value={1} label="Đang làm" />
      <StatBox value={5} label="Chưa bắt đầu" />
    </Row>
  );
}
function ClassProgressSummary({ value, description }: { value: number; description?: string }) {
  const circumference = 2 * Math.PI * 54;
  // Figma "Tổng quan" (1002:4780): Bgr/surface box with a 1px Primary/300 outline, 120px ring,
  // Baloo 32 percentage.
  return (
    <View
      style={{
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 24,
        gap: 8,
        borderRadius: 16,
        backgroundColor: colors.primary[50],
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
        <T num={700} size={32} style={{ lineHeight: 40 }}>
          {value}%
        </T>
      </View>
      {!!description && (
        <T bold size={16}>
          {description}
        </T>
      )}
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
        <ClassProgressSummary value={57} description="4/7 nhiệm vụ" />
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
    demo.currentClass?.description ||
      'Lớp học bồi dưỡng kỹ năng tư duy phản biện, làm việc nhóm và quản lý tài chính cá nhân',
  );
  const [toggles, setToggles] = useState([true, false, true, true, false]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<'name' | 'description' | null>(null);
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
    // Figma "Cài đặt lớp" (1904:9390): the QR button at the right of the header opens
    // "Mời vào lớp" (1975:8152).
    <Screen
      title="Cài đặt lớp"
      onBack={() => back('class-detail')}
      right={
        <IconButton name="maximize" label="Mã QR của lớp" onPress={() => go('class-invite')} />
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
          detail={description}
          onPress={() => {
            setDraft(description);
            setEditing('description');
          }}
        />
      </MenuGroup>
      <Gap />
      <Section title="Quyền thành viên" />
      <MenuGroup>{permissionRows.map(toggleRow)}</MenuGroup>
      <Gap />
      <Section title="Thông báo" />
      <MenuGroup>
        {notificationRows.map((label, index) => toggleRow(label, index + permissionRows.length))}
      </MenuGroup>
      <Gap />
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
          figma.cardShadow,
        ]}
      >
        <T size={16}>Giải tán lớp</T>
      </Pressable>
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
// The sad fire-safety mascot in a moving box, for leaving or closing a class.
function ClassDialogArtwork() {
  return (
    <Image
      source={require('../../assets/figma/class-leave-mascot.png')}
      accessibilityIgnoresInvertColors
      resizeMode="contain"
      style={{ width: 164, height: 150, alignSelf: 'center' }}
    />
  );
}

function ClassRanking() {
  const [range, setRange] = useState('Tuần này');
  return (
    <Screen title="Bảng xếp hạng" onBack={() => back('class-detail')}>
      <TabSegments
        options={['Tuần này', 'Tháng này', 'Tất cả']}
        value={range}
        onChange={setRange}
      />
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

const CLASS_CODE = '123456';
const shareClass = (name: string) =>
  Share.share({ message: `Tham gia lớp ${name} trên LifeLab với mã lớp ${CLASS_CODE}.` });
// Figma "Thông tin lời mời" (1975:8158; 2395:8530 at 67.5%): the class name (H24), its QR code in
// a 294px white card (r18, Border/light, shadow 0 2 6) and a white pill "Mã lớp: 123456" with a
// copy icon (a check once pressed).
function ClassQr({
  name,
  scale = 1,
  onCopy,
}: {
  name: string;
  scale?: number;
  onCopy?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <View style={{ alignItems: 'center', gap: 16 }}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ minHeight: 55, justifyContent: 'center' }}>
          <T bold center size={24}>
            {name}
          </T>
        </View>
        <View
          style={{
            width: 294 * scale,
            height: 294 * scale,
            borderRadius: 18 * scale,
            borderWidth: 1,
            borderColor: colors.primary[200],
            backgroundColor: colors.neutral[50],
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0px ${2 * scale}px ${6 * scale}px 0px rgba(0,0,0,0.25)`,
          }}
        >
          <View style={{ width: 255 * scale, height: 255 * scale, overflow: 'hidden' }}>
            <Image
              source={require('../../assets/figma/class-invite-qr.png')}
              accessibilityLabel={`Mã QR để tham gia lớp ${name}`}
              style={{
                position: 'absolute',
                left: -17.5 * scale,
                top: -17 * scale,
                width: 289 * scale,
                height: 289 * scale,
              }}
            />
          </View>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Sao chép mã lớp ${CLASS_CODE}`}
        onPress={() => {
          if (Platform.OS === 'web')
            void navigator.clipboard?.writeText(CLASS_CODE).catch(() => {});
          setCopied(true);
          onCopy?.();
        }}
        style={{
          width: 294,
          maxWidth: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          borderRadius: 58,
          backgroundColor: colors.neutral[50],
        }}
      >
        <T size={18} style={{ fontWeight: '600', lineHeight: 32 }}>
          <T size={18} style={{ fontWeight: '600', color: colors.neutral[300] }}>
            Mã lớp:
          </T>{' '}
          {CLASS_CODE}
        </T>
        <Icon name={copied ? 'check' : 'copy'} size={24} color={colors.primary[800]} />
      </Pressable>
    </View>
  );
}

// Figma "Mời vào lớp" (1975:8152): the invitation, and "Chia sẻ lời mời" at the bottom.
function ClassInvite() {
  const [notice, setNotice] = useState<string | null>(null);
  const name = 'Kỹ năng sống 8A';
  const share = async () => {
    try {
      await shareClass(name);
    } catch {
      setNotice('Đã sao chép lời mời vào lớp.');
    }
  };
  return (
    <Screen
      title="Mời vào lớp"
      onBack={() => back('class-settings')}
      footer={<Button label="Chia sẻ lời mời" icon="download" onPress={share} />}
    >
      <ClassQr name={name} onCopy={() => setNotice(`Đã sao chép mã lớp ${CLASS_CODE}.`)} />
      <Notice
        visible={notice !== null}
        title="Mời vào lớp"
        description={notice ?? ''}
        onClose={() => setNotice(null)}
      />
    </Screen>
  );
}
