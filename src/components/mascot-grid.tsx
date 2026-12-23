import { Image, Pressable, View } from 'react-native';
import { colors } from '../design-system/tokens';
import { babyMascot, skillGroups } from './content';
import { Icon } from './ui';

/** The learner's mascots in the order of the arrows and dots; "An toàn" is drawn as its baby stage. */
export const mascots = [
  { name: 'Tự lập', art: skillGroups[1].mascot },
  { name: 'An toàn', art: babyMascot },
  { name: 'Sức khoẻ', art: skillGroups[2].mascot },
  { name: 'Xã hội', art: skillGroups[3].mascot },
];
/** The cards of MascotGrid (An toàn, Tự lập, Sức khỏe, Xã hội) as indexes in `mascots`. */
export const mascotOrder = [1, 0, 2, 3];

/**
 * Figma "Danh sách mascot" (1992:9076, 2354:11465): the four mascots in a 2×2 grid of 153×150
 * cards. The picked one is white with a Border/medium outline and a blue check.
 */
export function MascotGrid({
  picked,
  onPick,
}: {
  /** Index in `skillGroups`, or null before a pick. */
  picked: number | null;
  onPick: (index: number) => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        width: '100%',
        maxWidth: 318,
        alignSelf: 'center',
      }}
    >
      {skillGroups.map((group, i) => {
        const on = picked === i;
        return (
          <Pressable
            key={group.name}
            accessibilityRole="radio"
            aria-checked={on}
            accessibilityLabel={`Mascot ${group.name}`}
            onPress={() => onPick(i)}
            style={{
              // Two in a row, also on a 320px phone.
              flexBasis: '45%',
              flexGrow: 1,
              maxWidth: 153,
              height: 150,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 7,
              borderWidth: 1,
              borderColor: on ? colors.primary[600] : colors.primary[200],
              backgroundColor: on ? colors.neutral[50] : 'transparent',
            }}
          >
            <Image source={group.mascot} style={{ width: 124, height: 124 }} />
            {on && (
              <View
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 9,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: colors.primary[500],
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="check" size={14} color={colors.neutral[50]} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
