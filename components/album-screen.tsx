'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Star } from 'lucide-react';
import { useGameStore } from '@/lib/game-state';
import { animals } from '@/lib/animals';
import { AnimalAvatar } from '@/components/animals-svg';

const stickerNames = [
  'Звёздочка','Сердечко','Радуга','Солнышко','Цветочек','Бабочка',
  'Мячик','Яблочко','Корона','Ракета','Месяц','Облачко',
  'Рыбка','Грибочек','Ёлочка','Снежинка','Ягодка','Листочек',
  'Колокольчик','Домик','Кораблик','Машинка','Самолётик','Медалька',
];
const stickerEmoji = ['⭐','❤️','🌈','☀️','🌸','🦋','⚽','🍎','👑','🚀','🌙','☁️','🐟','🍄','🎄','❄️','🍓','🍃','🔔','🏠','⛵','🚗','✈️','🏅'];

export default function AlbumScreen() {
  const router = useRouter();
  const store = useGameStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const earned = store?.earnedStickers ?? [];
  const healed = store?.healedAnimals ?? [];
  if (!mounted) return <div className="min-h-screen bg-[#FBF7EE]" />;
  return (
    <div className="min-h-screen bg-[#FBF7EE] max-w-md mx-auto px-3 py-4">
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => router.push('/')} className="p-2" aria-label="Назад"><ArrowLeft size={22} className="text-[#24364A]" /></button>
        <h1 className="text-lg font-bold text-[#24364A]">Альбом наклеек</h1>
        <span className="ml-auto text-sm text-gray-500">{earned.length} / 24</span>
      </div>
      <div className="grid grid-cols-4 gap-2 mb-6">
        {Array.from({length:24}).map((_, i) => {
          const has = earned.includes(i);
          return (
            <motion.div key={i} initial={{scale:0.8,opacity:0}} animate={{scale:1,opacity:1}} transition={{delay:i*0.03}}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center ${has ? 'bg-white shadow' : 'bg-gray-100 border-2 border-dashed border-gray-300'}`}>
              {has ? <span className="text-2xl">{stickerEmoji[i]}</span> : <span className="text-gray-300 text-xl">?</span>}
              <span className="text-[9px] text-gray-500 mt-0.5 truncate w-full text-center px-1">{has ? stickerNames[i] : ''}</span>
            </motion.div>
          );
        })}
      </div>
      {healed.length > 0 && (
        <>
          <h2 className="text-base font-bold text-[#24364A] mb-2">Вылеченные зверята</h2>
          <div className="flex flex-wrap gap-2">
            {healed.map((name: string, i: number) => {
              const a = animals.find((an: any) => an.name === name) ?? animals[0];
              return (
                <div key={i} className="bg-white rounded-xl px-3 py-2 flex items-center gap-2 shadow">
                  <AnimalAvatar type={a?.type ?? 'cat'} size={32} bodyColor={a?.bodyColor} earColor={a?.earColor} noseColor={a?.noseColor} />
                  <span className="text-sm font-semibold text-[#24364A]">{name}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
