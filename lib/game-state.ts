import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PracticeEntry {
  date: string;
  count: number;
  accuracy: number;
}

export interface GameState {
  currentLevel: number;
  currentItemIndex: number;
  isUppercase: boolean;
  completedItems: string[];
  stars: number;
  vitamins: number;
  earnedStickers: number[];
  healedAnimals: string[];
  streak: number;
  lastPracticeDate: string;
  totalLettersWritten: number;
  totalMinutes: number;
  accuracyHistory: number[];
  practiceHistory: PracticeEntry[];
  soundOn: boolean;
  lineThickness: number;
  difficultyTolerance: number;
  allLevelsUnlocked: boolean;
  currentAnimalIndex: number;
}

export interface GameActions {
  completeItem: (itemKey: string, accuracy: number) => void;
  setLevel: (level: number) => void;
  setItemIndex: (index: number) => void;
  toggleCase: () => void;
  toggleSound: () => void;
  setLineThickness: (t: number) => void;
  setDifficultyTolerance: (t: number) => void;
  unlockAll: () => void;
  resetProgress: () => void;
}

const initialState: GameState = {
  currentLevel: 1,
  currentItemIndex: 0,
  isUppercase: true,
  completedItems: [],
  stars: 0,
  vitamins: 0,
  earnedStickers: [],
  healedAnimals: [],
  streak: 0,
  lastPracticeDate: '',
  totalLettersWritten: 0,
  totalMinutes: 0,
  accuracyHistory: [],
  practiceHistory: [],
  soundOn: true,
  lineThickness: 4,
  difficultyTolerance: 0.65,
  allLevelsUnlocked: false,
  currentAnimalIndex: 0,
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      completeItem: (itemKey: string, accuracy: number) => {
        const s = get();
        const today = new Date().toISOString().slice(0, 10);
        const newCompleted = s.completedItems?.includes(itemKey) ? s.completedItems : [...(s.completedItems ?? []), itemKey];
        const newStreak = s.lastPracticeDate === today ? s.streak : (isYesterday(s.lastPracticeDate) ? (s.streak ?? 0) + 1 : 1);
        const newStickers = [...(s.earnedStickers ?? [])];
        if ((s.totalLettersWritten ?? 0) % 5 === 4 && newStickers.length < 24) {
          const nextSlot = newStickers.length;
          if (!newStickers.includes(nextSlot)) newStickers.push(nextSlot);
        }
        const healedNew = [...(s.healedAnimals ?? [])];
        if ((s.totalLettersWritten ?? 0) % 10 === 9) {
          const aIdx = (s.currentAnimalIndex ?? 0) % 10;
          const aNames = ['Котик','Зайчик','Мишка','Лисичка','Щенок','Совёнок','Слонёнок','Пингвин','Поросёнок','Панда'];
          if (!healedNew.includes(aNames[aIdx] ?? '')) healedNew.push(aNames[aIdx] ?? '');
        }
        const histEntry = s.practiceHistory?.find((e: PracticeEntry) => e.date === today);
        const newHistory = histEntry
          ? (s.practiceHistory ?? []).map((e: PracticeEntry) => e.date === today ? { ...e, count: e.count + 1, accuracy: Math.round((e.accuracy * e.count + accuracy) / (e.count + 1)) } : e)
          : [...(s.practiceHistory ?? []), { date: today, count: 1, accuracy: Math.round(accuracy) }];
        set({
          completedItems: newCompleted,
          stars: (s.stars ?? 0) + (accuracy >= (s.difficultyTolerance ?? 0.65) * 100 ? 3 : 1),
          vitamins: (s.vitamins ?? 0) + 1,
          earnedStickers: newStickers,
          healedAnimals: healedNew,
          streak: newStreak,
          lastPracticeDate: today,
          totalLettersWritten: (s.totalLettersWritten ?? 0) + 1,
          accuracyHistory: [...(s.accuracyHistory ?? []).slice(-99), accuracy],
          practiceHistory: newHistory.slice(-30),
          currentAnimalIndex: ((s.currentAnimalIndex ?? 0) + 1) % 10,
        });
      },
      setLevel: (level: number) => set({ currentLevel: level, currentItemIndex: 0 }),
      setItemIndex: (index: number) => set({ currentItemIndex: index }),
      toggleCase: () => set((s) => ({ isUppercase: !s.isUppercase, currentItemIndex: 0 })),
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
      setLineThickness: (t: number) => set({ lineThickness: t }),
      setDifficultyTolerance: (t: number) => set({ difficultyTolerance: t }),
      unlockAll: () => set({ allLevelsUnlocked: true }),
      resetProgress: () => set({ ...initialState, soundOn: get().soundOn, lineThickness: get().lineThickness, difficultyTolerance: get().difficultyTolerance }),
    }),
    { name: 'propis-game-state' }
  )
);

function isYesterday(dateStr: string): boolean {
  if (!dateStr) return false;
  try {
    const d = new Date(dateStr);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return d.toISOString().slice(0,10) === yesterday.toISOString().slice(0,10);
  } catch { return false; }
}
