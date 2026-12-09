import { createContext, PropsWithChildren, useCallback, useContext, useState } from 'react';
import { Task, tasks } from '../data/content';
import { DEMO_ACCOUNT } from '../data/demo-account';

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

// Lessons of "An toàn khi có cháy" unlock in order: winning game N finishes lesson N and opens
// lesson N + 1.
const LESSONS_KEY = 'lifelab.lessonsDone';
const LESSON_COUNT = 4;
function loadLessonsDone() {
  const saved = Number(loadSession(LESSONS_KEY));
  return Math.min(LESSON_COUNT, Math.max(0, Math.floor(saved) || 0));
}
function saveLessonsDone(value: number) {
  saveSession(LESSONS_KEY, String(value));
}

// A session starts as a brand-new learner: Home shows its "empty" design and every learning
// progress reads 0%, like a freshly installed app. Logging out ends that: logging in again in
// the same session opens the full Home with the sample progress.
const RETURNING_KEY = 'lifelab.returning';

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
  /** A brand-new learner (first login of the session): empty Home, every progress at 0%. */
  fresh: boolean;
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
  const [fresh, setFresh] = useState(() => loadSession(RETURNING_KEY) !== '1');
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
    // Logged out: the next login in this session is a returning learner.
    setFresh(false);
    saveSession(RETURNING_KEY, '1');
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
        fresh,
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
