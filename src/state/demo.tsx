import { createContext, PropsWithChildren, useCallback, useContext, useRef, useState } from 'react';
import { Task, tasks } from '../data/content';
import { DEMO_ACCOUNT } from '../data/demo-account';
import { rewardFor, type Reward, type RewardRecord } from '../features/gamedoan/rewards';
import type { GameNo } from '../features/gamedoan/scoring';

// Everything below lasts one session: on the web, the browser tab (sessionStorage, so a reload
// keeps it and a new visit starts over); on a phone, as long as the app runs.
function loadSession(key: string) {
  try {
    return globalThis.sessionStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}
function saveSession(key: string, value: string) {
  try {
    globalThis.sessionStorage?.setItem(key, value);
  } catch {}
}

// Lessons of "An toàn khi có cháy" count in order: winning game N finishes lesson N and unlocks
// lesson N + 1. Any game can be played before that; one won early counts once its turn comes.
const LESSONS_KEY = 'lifelab.lessonsDone';
const LESSON_COUNT = 4;
function loadLessonsDone() {
  const saved = Number(loadSession(LESSONS_KEY));
  return Math.min(LESSON_COUNT, Math.max(0, Math.floor(saved) || 0));
}
function saveLessonsDone(value: number) {
  saveSession(LESSONS_KEY, String(value));
}

// Stars and mascot pieces earned in this session, and what each game has paid (rewards.ts).
const REWARDS_KEY = 'lifelab.rewards.v4';
type Earned = { stars: number; pieces: number; games: Record<string, RewardRecord> };
const NOTHING_EARNED: Earned = { stars: 0, pieces: 0, games: {} };
function loadEarned(): Earned {
  try {
    const saved = JSON.parse(loadSession(REWARDS_KEY) ?? 'null') as Earned | null;
    return saved ? { ...NOTHING_EARNED, ...saved } : NOTHING_EARNED;
  } catch {
    return NOTHING_EARNED;
  }
}

// A session starts as a brand-new learner: Home shows its "empty" design and every learning
// progress reads 0%, like a freshly installed app. Logging out ends that: logging in again in
// the same session opens the full Home with the sample progress. Signing up starts it over.
const RETURNING_KEY = 'lifelab.returning';
// Set once the learner has finished a game run: Home then shows its "Đang học" design.
const PLAYED_KEY = 'lifelab.played';

// The learner's mascot, as an index of `mascots` (mascot-grid.tsx): "An toàn" until they pick.
const MASCOT_KEY = 'lifelab.mascot';
const DEFAULT_MASCOT = 1;
function loadMascot() {
  const saved = Number(loadSession(MASCOT_KEY) ?? DEFAULT_MASCOT);
  return [0, 1, 2, 3].includes(saved) ? saved : DEFAULT_MASCOT;
}

type ClassData = { name: string; description: string; role: 'owner' | 'member' };
type DemoState = {
  name: string;
  setName: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  registrationPhone: string;
  setRegistrationPhone: (value: string) => void;
  currentClass: ClassData | null;
  setCurrentClass: (value: ClassData | null) => void;
  savedClasses: ClassData[];
  saveClass: (value: ClassData, previousName?: string) => void;
  removeCurrentClass: () => void;
  classTasks: Task[];
  saveTask: (task: Task) => void;
  equipped: string;
  setEquipped: (value: string) => void;
  /** The learner's mascot, an index of `mascots`. Setting it ends the draft. */
  mascot: number;
  setMascot: (value: number) => void;
  /** The mascot being looked at on "Mascot" and its outfit page, null before a change. */
  mascotDraft: number | null;
  setMascotDraft: (value: number | null) => void;
  notifications: boolean;
  setNotifications: (value: boolean) => void;
  pendingMembers: string[];
  setPendingMembers: (value: string[]) => void;
  /** How many lessons are finished (0–4); lesson `lessonsDone + 1` is the one to play next. */
  lessonsDone: number;
  /** Marks lesson `lesson` finished (never lowers the progress). */
  completeLesson: (lesson: number) => void;
  /** Stars and mascot pieces earned from games in this session. */
  earned: { stars: number; pieces: number };
  /** Pays the reward of a finished run of `game` and returns it. */
  claimReward: (game: GameNo, score: number, finished: boolean) => Reward;
  /** A brand-new learner (first login of the session): empty Home, every progress at 0%. */
  fresh: boolean;
  /** The learner has finished at least one game run (Home "Đang học" instead of "Mới"). */
  played: boolean;
  /** A sign-up went through: a brand-new learner, whatever this session did before. */
  startNewAccount: () => void;
  /** Logs out. */
  reset: () => void;
};
const DemoContext = createContext<DemoState | null>(null);

export function DemoProvider({ children }: PropsWithChildren) {
  const [name, setName] = useState<string>(DEMO_ACCOUNT.name);
  const [email, setEmail] = useState<string>(DEMO_ACCOUNT.email);
  const [registrationPhone, setRegistrationPhone] = useState('');
  const [currentClass, setCurrentClass] = useState<ClassData | null>(null);
  const [savedClasses, setSavedClasses] = useState<ClassData[]>([]);
  const [classTasks, setClassTasks] = useState<Task[]>(tasks);
  const saveClass = (value: ClassData, previousName?: string) => {
    setSavedClasses((list) => [
      value,
      ...list.filter((c) => c.name !== (previousName || value.name)),
    ]);
    setCurrentClass(value);
  };
  const removeCurrentClass = () => {
    setSavedClasses((list) => list.filter((c) => c.name !== currentClass?.name));
    setCurrentClass(null);
  };
  const saveTask = (task: Task) =>
    setClassTasks((list) => [task, ...list.filter((t) => t.id !== task.id)]);
  const [equipped, setEquipped] = useState('Phao bơi');
  const [mascot, storeMascot] = useState(loadMascot);
  const [mascotDraft, setMascotDraft] = useState<number | null>(null);
  const setMascot = (value: number) => {
    storeMascot(value);
    saveSession(MASCOT_KEY, String(value));
    setMascotDraft(null);
  };
  const [notifications, setNotifications] = useState(true);
  const [pendingMembers, setPendingMembers] = useState([
    'Nguyễn Minh Anh',
    'Trần Gia Huy',
    'Lê Bảo Ngọc',
  ]);
  const [earned, setEarned] = useState(loadEarned);
  // The latest value, so that a claim returns its reward at once.
  const earnedRef = useRef(earned);
  const [lessonsDone, setLessonsDone] = useState(loadLessonsDone);
  const completeLesson = useCallback((lesson: number) => {
    // A game has a record once it has been won.
    const won = earnedRef.current.games;
    setLessonsDone((done) => {
      if (lesson !== done + 1) return done;
      let next = lesson;
      while (next < LESSON_COUNT && won[next + 1]) next++;
      saveLessonsDone(next);
      return next;
    });
  }, []);
  const storeEarned = useCallback((value: Earned) => {
    earnedRef.current = value;
    setEarned(value);
    saveSession(REWARDS_KEY, JSON.stringify(value));
  }, []);
  const [played, setPlayed] = useState(() => loadSession(PLAYED_KEY) === '1');
  const claimReward = useCallback(
    (game: GameNo, score: number, finished: boolean) => {
      setPlayed(true);
      saveSession(PLAYED_KEY, '1');
      const now = earnedRef.current;
      const { reward, record } = rewardFor(game, score, finished, now.games[game]);
      storeEarned({
        stars: now.stars + reward.stars,
        pieces: now.pieces + reward.pieces,
        games: record ? { ...now.games, [game]: record } : now.games,
      });
      return reward;
    },
    [storeEarned],
  );
  const [fresh, setFresh] = useState(() => loadSession(RETURNING_KEY) !== '1');
  // Clears what the last account did in this session.
  const clearAccount = (brandNew: boolean) => {
    setCurrentClass(null);
    setSavedClasses([]);
    setClassTasks(tasks);
    setEquipped('Phao bơi');
    setMascot(DEFAULT_MASCOT);
    setNotifications(true);
    setPendingMembers(['Nguyễn Minh Anh', 'Trần Gia Huy', 'Lê Bảo Ngọc']);
    setLessonsDone(0);
    saveLessonsDone(0);
    storeEarned(NOTHING_EARNED);
    setFresh(brandNew);
    saveSession(RETURNING_KEY, brandNew ? '' : '1');
    setPlayed(false);
    saveSession(PLAYED_KEY, '');
  };
  const startNewAccount = () => clearAccount(true);
  const reset = () => {
    setName(DEMO_ACCOUNT.name);
    setEmail(DEMO_ACCOUNT.email);
    setRegistrationPhone('');
    // Logged out: the next login in this session is a returning learner.
    clearAccount(false);
  };
  return (
    <DemoContext.Provider
      value={{
        name,
        setName,
        email,
        setEmail,
        registrationPhone,
        setRegistrationPhone,
        currentClass,
        setCurrentClass,
        savedClasses,
        saveClass,
        removeCurrentClass,
        classTasks,
        saveTask,
        equipped,
        setEquipped,
        mascot,
        setMascot,
        mascotDraft,
        setMascotDraft,
        notifications,
        setNotifications,
        pendingMembers,
        setPendingMembers,
        lessonsDone,
        completeLesson,
        earned,
        claimReward,
        fresh,
        played,
        startNewAccount,
        reset,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

/** A sample learning progress as this learner sees it: 0% while they are brand new. */
export function useLearnerProgress() {
  const { fresh } = useDemo();
  return useCallback((value: number) => (fresh ? 0 : value), [fresh]);
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error('DemoProvider is required');
  return value;
}
