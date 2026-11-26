'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, CheckCircle, Circle } from 'lucide-react';
import { useGameStore } from '@/lib/game-state';
import { capitalGroups, lowercaseGroups, syllables, words, getLevelName } from '@/lib/curriculum';

const islands = [
  { level: 1, name: 'Крупные буквы', emoji: '🏝️', color: '#2F8F83' },
  { level: 2, name: 'Строчка', emoji: '🌴', color: '#3AA89B' },
  { level: 3, name: 'Слоги', emoji: '🌊', color: '#F2B138' },
  { level: 4, name: 'Слова', emoji: '🏰', color: '#E88B3A' },
];

export default function MapScreen() {
  const router = useRouter();
  const store = useGameStore();
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState<number|null>(null);
  useEffect(() => { setMounted(true); }, []);
  const completed = store?.completedItems ?? [];
  const unlocked = store?.allLevelsUnlocked ?? false;
  if (!mounted) return <div className="min-h-screen bg-[#FBF7EE]" />;

  const getItems = (level: number) => {
    if (level <= 2) {
      const upper = store?.isUppercase ?? true;
      return Object.entries(upper ? capitalGroups : lowercaseGroups).flatMap(([_, v]) => v);
    }
    if (level === 3) return syllables;
    return words;
  };

  return (
    <div className="min-h-screen bg-[#FBF7EE] max-w-md mx-auto px-3 py-4">
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => router.push('/')} className="p-2 rounded-lg" aria-label="Назад"><ArrowLeft size={22} className="text-[#24364A]" /></button>
        <h1 className="text-lg font-bold text-[#24364A]">Карта уровней</h1>
      </div>
      <div className="flex flex-col gap-3">
        {islands.map((island, i) => {
          const items = getItems(island.level);
          const done = items.filter((it: string) => completed.includes(`${island.level}-${store?.isUppercase?'U':'L'}-${it}`)).length;
          const isLocked = !unlocked && i > 0 && done === 0 && i > (store?.currentLevel ?? 1) - 1;
          return (
            <motion.div key={i} initial={{x:-20,opacity:0}} animate={{x:0,opacity:1}} transition={{delay:i*0.1}}>
              <button onClick={() => { if (!isLocked) { store?.setLevel?.(island.level as any); setExpanded(expanded === i ? null : i); } }}
                className={`w-full text-left rounded-2xl p-4 shadow ${isLocked ? 'bg-gray-200 opacity-60' : 'bg-white'} transition-all`}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{island.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#24364A]">{island.name}</p>
                    <p className="text-xs text-gray-500">{done} / {items.length}</p>
                    <div className="w-full h-2 bg-gray-200 rounded-full mt-1"><div className="h-2 rounded-full" style={{width:`${items.length>0?done/items.length*100:0}%`, backgroundColor:island.color}}/></div>
                  </div>
                  {isLocked ? <Lock size={20} className="text-gray-400" /> : <CheckCircle size={20} style={{color:island.color}} />}
                </div>
              </button>
              {expanded === i && !isLocked && (
                <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} className="bg-white rounded-b-2xl px-4 pb-3 -mt-2 pt-2 shadow-inner">
                  <div className="grid grid-cols-6 gap-1.5">
                    {items.map((item: string, j: number) => {
                      const isDone = completed.includes(`${island.level}-${store?.isUppercase?'U':'L'}-${item}`);
                      return (
                        <button key={j} onClick={() => { store?.setLevel?.(island.level as any); store?.setItemIndex?.(j); router.push('/write'); }}
                          className={`p-1.5 rounded-lg text-center text-sm font-semibold ${isDone ? 'bg-[#2F8F83] text-white' : 'bg-[#FBF7EE] text-[#24364A]'}`}
                          style={{fontFamily:'var(--font-cursive)'}}>{item}</button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
