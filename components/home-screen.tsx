'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Star, Heart, Sticker, Map, Settings, Volume2, VolumeX, ChevronRight } from 'lucide-react';
import { useGameStore } from '@/lib/game-state';
import { getLevelItems } from '@/lib/curriculum';
import { getAnimalForIndex } from '@/lib/animals';
import { AnimalAvatar } from '@/components/animals-svg';

export default function HomeScreen() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{}); }, []);
  const store = useGameStore();
  const stars = store?.stars ?? 0;
  const vitamins = store?.vitamins ?? 0;
  const streak = store?.streak ?? 0;
  const level = (store?.currentLevel ?? 1) as 1|2|3|4;
  const idx = store?.currentItemIndex ?? 0;
  const upper = store?.isUppercase ?? true;
  const soundOn = store?.soundOn ?? true;
  const animalIdx = store?.currentAnimalIndex ?? 0;
  const animal = getAnimalForIndex(animalIdx);
  const items = getLevelItems(level, upper);
  const currentItem = items?.[idx] ?? items?.[0] ?? 'А';
  if (!mounted) return <div className="min-h-screen bg-[#FBF7EE]" />;
  return (
    <div className="min-h-screen bg-[#FBF7EE] flex flex-col items-center px-3 py-4 max-w-md mx-auto">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-4">
        <h1 className="text-lg font-bold text-[#24364A]">🏥 Больница для зверят</h1>
        <button onClick={() => store?.toggleSound?.()} className="p-2 rounded-full bg-white shadow" aria-label="Звук">
          {soundOn ? <Volume2 size={20} className="text-[#2F8F83]" /> : <VolumeX size={20} className="text-gray-400" />}
        </button>
      </div>
      {/* Hero Card */}
      <motion.div initial={{scale:0.95,opacity:0}} animate={{scale:1,opacity:1}} className="w-full bg-[#2F8F83] rounded-2xl p-5 text-white shadow-lg mb-4 relative overflow-hidden">
        <p className="text-sm opacity-80 mb-1">Следующий пациент</p>
        <div className="flex items-center gap-4">
          <AnimalAvatar type={animal?.type ?? 'cat'} size={64} bodyColor={animal?.bodyColor} earColor={animal?.earColor} noseColor={animal?.noseColor} />
          <div className="flex-1 min-w-0">
            <p className="text-base font-semibold">{animal?.name ?? 'Котик'} ждёт помощи!</p>
            <p className="text-3xl font-cursive mt-1" style={{fontFamily:'var(--font-cursive)'}}>{currentItem}</p>
          </div>
        </div>
        <button onClick={() => router.push('/write')} className="mt-4 w-full bg-[#F2B138] text-[#24364A] font-bold py-3 rounded-xl text-lg flex items-center justify-center gap-2 active:scale-95 transition-transform">
          Продолжить <ChevronRight size={20} />
        </button>
      </motion.div>
      {/* Stats */}
      <div className="w-full grid grid-cols-3 gap-2 mb-4">
        {[{ icon: <Star size={20} className="text-[#F2B138]" />, val: stars, label: 'Звёзды' },
          { icon: <Heart size={20} className="text-[#2F8F83]" />, val: vitamins, label: 'Витаминки' },
          { icon: <span className="text-lg">🔥</span>, val: streak, label: 'Стрик' }].map((s, i) => (
          <motion.div key={i} initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:0.1*i}}
            className="bg-white rounded-xl p-3 flex flex-col items-center shadow">
            {s.icon}
            <span className="text-xl font-bold text-[#24364A] mt-1">{s.val}</span>
            <span className="text-xs text-gray-500">{s.label}</span>
          </motion.div>
        ))}
      </div>
      {/* Nav Buttons */}
      <div className="w-full flex flex-col gap-2">
        {[{ label: 'Карта уровней', icon: <Map size={20} />, href: '/map' },
          { label: 'Альбом наклеек', icon: <Sticker size={20} />, href: '/album' },
          { label: 'Взрослым', icon: <Settings size={20} />, href: '/parents' }].map((b, i) => (
          <motion.button key={i} initial={{x:-20,opacity:0}} animate={{x:0,opacity:1}} transition={{delay:0.2+0.1*i}}
            onClick={() => router.push(b.href)}
            className="w-full flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow text-[#24364A] font-semibold active:scale-[0.98] transition-transform">
            <span className="text-[#2F8F83]">{b.icon}</span>{b.label}<ChevronRight size={16} className="ml-auto text-gray-400" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
