import { useRef, useState } from 'react';
import { Animated, Platform, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import type { Task } from '../data/content';
import { TaskCard } from './content';

// Figma "Trang chủ · Đang học" (1986:11955): the card in the middle is 315 wide, its neighbours
// are the same card at 262.5 (5/6), 8 apart, running off both edges of the screen.
const CARD = 315;
const SIDE = 262.5 / CARD;
const STEP = CARD / 2 + 8 + (CARD * SIDE) / 2;

/** The learner's tasks as a snapping carousel that opens on `start`. */
export function TaskCarousel({ tasks, start = 0 }: { tasks: Task[]; start?: number }) {
  const { width } = useWindowDimensions();
  // The app's column is at most 430 wide on the web.
  const column = Platform.OS === 'web' ? Math.min(width, 430) : width;
  const [x] = useState(() => new Animated.Value(start * STEP));
  const scroller = useRef<ScrollViewInstance>(null);
  const placed = useRef(false);
  return (
    <Animated.ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={STEP}
      decelerationRate="fast"
      scrollEventThrottle={16}
      onContentSizeChange={() => {
        if (placed.current) return;
        placed.current = true;
        scroller.current?.scrollTo({ x: start * STEP, animated: false });
      }}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
        useNativeDriver: Platform.OS !== 'web',
      })}
      // Room for the cards' shadow inside the scroll view, without moving the layout.
      style={{ marginHorizontal: -20, marginVertical: -8 }}
      contentContainerStyle={{
        paddingHorizontal: (column - CARD) / 2,
        paddingVertical: 8,
        alignItems: 'center',
      }}
    >
      {tasks.map((task, i) => (
        <Animated.View
          key={task.id}
          style={{
            width: CARD,
            marginRight: i < tasks.length - 1 ? STEP - CARD : 0,
            transform: [
              {
                scale: x.interpolate({
                  inputRange: [(i - 1) * STEP, i * STEP, (i + 1) * STEP],
                  outputRange: [SIDE, 1, SIDE],
                  extrapolate: 'clamp',
                }),
              },
            ],
          }}
        >
          <TaskCard compact task={task} />
        </Animated.View>
      ))}
    </Animated.ScrollView>
  );
}
