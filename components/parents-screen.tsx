'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Unlock } from 'lucide-react';
import { useGameStore, type PracticeEntry } from '@/lib/game-state';
import dynamic from 'next/dynamic';
const BarChart = dynamic(() => import('recharts').then(m => m.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(m => m.Bar), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(m => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(m => m.YAxis), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(m => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(m => m.ResponsiveContainer), { ssr: false });

export default function ParentsScreen() {
  const router = useRouter();
  const store = useGameStore();
  const [mounted, setMounted] = useState(false);
  const [gateAnswer, setGateAnswer] = useState('');
  const [gateOpen, setGateOpen] = useState(false);
  const [gateQ, setGateQ] = useState({ q: '5 + 3', ans: 8 });
  useEffect(() => { const a = 3 + Math.floor(Math.random() * 6); const b = 2 + Math.floor(Math.random() * 5); setGateQ({ q: `${a} + ${b}`, ans: a + b }); }, []);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <div className="min-h-screen bg-[#FBF7EE]" />;
  const history = (store?.practiceHistory ?? []) as PracticeEntry[];
  const totalWritten = store?.totalLettersWritten ?? 0;
  const streak = store?.streak ?? 0;
  const avgAcc = (store?.accuracyHistory ?? []).length > 0 ? Math.round((store?.accuracyHistory ?? []).reduce((a: number, b: number) => a + b, 0) / (store?.accuracyHistory ?? []).length) : 0;
  const chartData = history.slice(-7).map((e: PracticeEntry) => ({ date: e.date?.slice(5) ?? '', count: e.count ?? 0 }));

  if (!gateOpen) {
    return (
      <div className="min-h-screen bg-[#FBF7EE] flex flex-col items-center justify-center px-6">
        <p className="text-lg font-bold text-[#24364A] mb-4">Раздел для взрослых</p>
        <p className="text-base text-gray-600 mb-2">Реши пример: {gateQ.q} = ?</p>
        <input type="number" inputMode="numeric" value={gateAnswer} onChange={e => setGateAnswer(e.target.value)}
          className="w-32 text-center text-2xl border-2 border-[#2F8F83] rounded-xl py-2 mb-3 bg-white" />
        <button onClick={() => { if (parseInt(gateAnswer) === gateQ.ans) setGateOpen(true); }}
          className="bg-[#2F8F83] text-white font-bold px-8 py-3 rounded-xl">Войти</button>
        <button onClick={() => router.push('/')} className="mt-4 text-gray-500 text-sm">Назад</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF7EE] max-w-md mx-auto px-3 py-4">
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => router.push('/')} className="p-2"><ArrowLeft size={22} className="text-[#24364A]" /></button>
        <h1 className="text-lg font-bold text-[#24364A]">Статистика</h1>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-white rounded-xl p-3 text-center shadow"><p className="text-xl font-bold text-[#2F8F83]">{totalWritten}</p><p className="text-xs text-gray-500">Букв</p></div>
        <div className="bg-white rounded-xl p-3 text-center shadow"><p className="text-xl font-bold text-[#F2B138]">{streak}</p><p className="text-xs text-gray-500">Стрик</p></div>
        <div className="bg-white rounded-xl p-3 text-center shadow"><p className="text-xl font-bold text-[#24364A]">{avgAcc}%</p><p className="text-xs text-gray-500">Точность</p></div>
      </div>
      {chartData.length > 0 && (
        <div className="bg-white rounded-xl p-3 shadow mb-4" style={{height:200}}>
          <p className="text-sm font-semibold text-[#24364A] mb-2">Активность (последние 7 дней)</p>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={chartData}>
              <XAxis dataKey="date" tickLine={false} tick={{fontSize:10}} />
              <YAxis tickLine={false} tick={{fontSize:10}} />
              <Tooltip />
              <Bar dataKey="count" fill="#2F8F83" radius={[4,4,0,0]} name="Букв" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <h2 className="text-base font-bold text-[#24364A] mb-2">Настройки</h2>
      <div className="flex flex-col gap-2">
        <div className="bg-white rounded-xl px-4 py-3 shadow flex items-center justify-between">
          <span className="text-sm font-semibold text-[#24364A]">Звук</span>
          <button onClick={() => store?.toggleSound?.()} className="p-1">{store?.soundOn ? <Volume2 size={20} className="text-[#2F8F83]" /> : <VolumeX size={20} className="text-gray-400" />}</button>
        </div>
        <div className="bg-white rounded-xl px-4 py-3 shadow">
          <span className="text-sm font-semibold text-[#24364A]">Толщина линии: {store?.lineThickness ?? 4}px</span>
          <input type="range" min={2} max={10} value={store?.lineThickness ?? 4} onChange={e => store?.setLineThickness?.(Number(e.target.value))} className="w-full mt-1" />
        </div>
        <div className="bg-white rounded-xl px-4 py-3 shadow">
          <span className="text-sm font-semibold text-[#24364A]">Точность проверки: {Math.round((store?.difficultyTolerance ?? 0.65) * 100)}%</span>
          <input type="range" min={40} max={90} value={Math.round((store?.difficultyTolerance ?? 0.65) * 100)} onChange={e => store?.setDifficultyTolerance?.(Number(e.target.value) / 100)} className="w-full mt-1" />
        </div>
        <button onClick={() => store?.unlockAll?.()} className="w-full bg-[#F2B138] text-[#24364A] font-bold py-3 rounded-xl flex items-center justify-center gap-2">
          <Unlock size={18} /> Открыть все уровни
        </button>
        <button onClick={() => { if (confirm('Сбросить весь прогресс?')) store?.resetProgress?.(); }}
          className="w-full bg-gray-200 text-gray-600 font-bold py-3 rounded-xl flex items-center justify-center gap-2">
          <RotateCcw size={18} /> Сбросить прогресс
        </button>
      </div>
    </div>
  );
}
