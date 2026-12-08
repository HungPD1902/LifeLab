import { createContext, PropsWithChildren, useCallback, useContext, useState } from 'react';
import { Task, tasks } from '../data/content';
import { DEMO_ACCOUNT } from '../data/demo-account';

// Lessons of "An toàn khi có cháy" unlock in order: winning game N finishes lesson N and opens
// lesson N + 1. Kept in localStorage where there is one (web); on a phone it lasts the session.
const LESSONS_KEY = 'lifelab.lessonsDone';
const LESSON_COUNT = 4;
function loadLessonsDone() {
  try {
    const saved = Number(globalThis.localStorage?.getItem(LESSONS_KEY));
    return Math.min(LESSON_COUNT, Math.max(0, Math.floor(saved) || 0));
  } catch {
    return 0;
  }
}
function saveLessonsDone(value: number) {
  try {
    globalThis.localStorage?.setItem(LESSONS_KEY, String(value));
  } catch {}
}

// Whether this learner has opened a lesson's game yet: until then Home shows its "empty" design
// (no "Nhiệm vụ của tôi" card). It outlives logging out, so the next login opens the full Home.
const PLAYED_KEY = 'lifelab.hasPlayed';
function loadHasPlayed() {
  try {
    return globalThis.localStorage?.getItem(PLAYED_KEY) === '1';
  } catch {
    return false;
  }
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
  notifications: boolean;
  setNotifications: (value: boolean) => void;
  pendingMembers: string[];
  setPendingMembers: (value: string[]) => void;
  /** How many lessons are finished (0–4); lesson `lessonsDone + 1` is the one to play next. */
  lessonsDone: number;
  /** Marks lesson `lesson` finished (never lowers the progress). */
  completeLesson: (lesson: number) => void;
  /** True once a lesson's game has been opened; Home shows its full design from then on. */
  hasPlayed: boolean;
  markPlayed: () => void;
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
  const [equipped, setEquipped] = useState('Ba lô cắm trại');
  const [notifications, setNotifications] = useState(true);
  const [pendingMembers, setPendingMembers] = useState([
    'Nguyễn Minh Anh',
    'Trần Gia Huy',
    'Lê Bảo Ngọc',
  ]);
  const [lessonsDone, setLessonsDone] = useState(loadLessonsDone);
  const completeLesson = useCallback((lesson: number) => {
    setLessonsDone((done) => {
      const next = Math.min(LESSON_COUNT, Math.max(done, lesson));
      if (next !== done) saveLessonsDone(next);
      return next;
    });
  }, []);
  const [hasPlayed, setHasPlayed] = useState(loadHasPlayed);
  const markPlayed = useCallback(() => {
    setHasPlayed(true);
    try {
      globalThis.localStorage?.setItem(PLAYED_KEY, '1');
    } catch {}
  }, []);
  const reset = () => {
    setName(DEMO_ACCOUNT.name);
    setEmail(DEMO_ACCOUNT.email);
    setRegistrationPhone('');
    setCurrentClass(null);
    setSavedClasses([]);
    setClassTasks(tasks);
    setEquipped('Ba lô cắm trại');
    setNotifications(true);
    setPendingMembers(['Nguyễn Minh Anh', 'Trần Gia Huy', 'Lê Bảo Ngọc']);
    setLessonsDone(0);
    saveLessonsDone(0);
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
        notifications,
        setNotifications,
        pendingMembers,
        setPendingMembers,
        lessonsDone,
        completeLesson,
        hasPlayed,
        markPlayed,
        reset,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error('DemoProvider is required');
  return value;
}
