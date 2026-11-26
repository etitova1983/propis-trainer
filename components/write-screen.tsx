'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Eraser, Lightbulb, Volume2, VolumeX, Check, ChevronDown } from 'lucide-react';
import { useGameStore } from '@/lib/game-state';
import { getLevelItems, LevelType, descenders, ascenders } from '@/lib/curriculum';
import { getStartDot, getStartDotForSyllable } from '@/lib/start-dots';
import { getAnimalForIndex } from '@/lib/animals';
import { AnimalAvatar } from '@/components/animals-svg';
import { playSuccessChime } from '@/lib/audio';
import { checkWritingCoverage } from '@/lib/check-writing';

export default function WriteScreen() {
  const router = useRouter();
  const store = useGameStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const templateRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [showPraise, setShowPraise] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ w: 350, h: 300 });
  const [glyphBox, setGlyphBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const level = (store?.currentLevel ?? 1) as LevelType;
  const idx = store?.currentItemIndex ?? 0;
  const upper = store?.isUppercase ?? true;
  const soundOn = store?.soundOn ?? true;
  const thickness = store?.lineThickness ?? 4;
  const tolerance = store?.difficultyTolerance ?? 0.65;
  const items = getLevelItems(level, upper);
  const currentItem = items?.[idx] ?? items?.at(0) ?? 'А';
  const animal = getAnimalForIndex(store?.currentAnimalIndex ?? 0);
  const dot = level <= 2 ? getStartDot(currentItem) : getStartDotForSyllable(currentItem);
  const isUpper = currentItem === currentItem?.toUpperCase?.() && currentItem !== currentItem?.toLowerCase?.();
  const hasDesc = [...(currentItem ?? '')].some((c: string) => descenders.has(c));
  const hasAsc = isUpper || [...(currentItem ?? '')].some((c: string) => ascenders.has(c));

  const upperHelper = 0.16;
  const upperMain = 0.36;
  const lowerMain = 0.64;
  const lowerHelper = 0.84;

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries: ResizeObserverEntry[]) => {
      const e = entries.at(0);
      if (e) {
        setCanvasSize({
          w: Math.max(200, Math.floor(e.contentRect.width)),
          h: Math.max(200, Math.floor(e.contentRect.height)),
        });
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [mounted]);
  useEffect(() => {
    if (!mounted) return;
    const tpl = templateRef.current;
    if (!tpl) return;

    const w = canvasSize.w;
    const h = canvasSize.h;
    tpl.width = w;
    tpl.height = h;

    const measureGlyph = () => {
      const tCtx = tpl.getContext('2d');
      if (!tCtx) return;

      tCtx.clearRect(0, 0, w, h);
      const xHeightPx = (lowerMain - upperMain) * h;

      let fontSize = Math.round(xHeightPx * 1.15);
      if (level === 2) fontSize = Math.round(xHeightPx * 1.0);
      if (level === 3) fontSize = Math.round(xHeightPx * 1.1);
      if (level === 4) fontSize = Math.round(xHeightPx * 0.95);

      const fontSpec = `${fontSize}px "PropisiSchool", cursive`;
      tCtx.font = fontSpec;

      const measured = tCtx.measureText(currentItem);
      const maxWidth = w * 0.82;
      if (measured.width > maxWidth && measured.width > 0) {
        fontSize = Math.floor(fontSize * (maxWidth / measured.width));
      }

      const finalFont = `${fontSize}px "PropisiSchool", cursive`;
      const centerX = w * 0.54;
      const baselineY = lowerMain * h;

      tCtx.font = finalFont;
      tCtx.fillStyle = 'rgba(0,0,0,0.95)';
      tCtx.textAlign = 'center';
      tCtx.textBaseline = 'alphabetic';
      tCtx.fillText(currentItem, centerX, baselineY);

      try {
        const imgData = tCtx.getImageData(0, 0, w, h).data;
        let minX = w, minY = h, maxX = 0, maxY = 0;
        let found = false;
        for (let y = 0; y < h; y += 2) {
          for (let x = 0; x < w; x += 2) {
            const alpha = imgData[(y * w + x) * 4 + 3];
            if (alpha > 40) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              found = true;
            }
          }
        }
        if (found && maxX > minX && maxY > minY) {
          setGlyphBox({
            left: minX,
            top: minY,
            width: maxX - minX,
            height: maxY - minY,
          });
          return;
        }
      } catch {}

      const estTop = hasAsc ? upperHelper * h : upperMain * h;
      const estBottom = hasDesc ? lowerHelper * h : lowerMain * h;
      setGlyphBox({
        left: centerX - Math.min(measured.width, maxWidth) / 2,
        top: estTop,
        width: Math.min(measured.width, maxWidth),
        height: estBottom - estTop,
      });
    };

    measureGlyph();
    document.fonts?.ready?.then?.(measureGlyph);
    const t = setTimeout(measureGlyph, 300);
    return () => clearTimeout(t);
  }, [currentItem, canvasSize, mounted, level, hasAsc, hasDesc]);

  const clearCanvas = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx?.clearRect(0, 0, c.width, c.height);
  }, []);

  const getPos = (e: React.PointerEvent): { x: number; y: number } => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return { x: e.clientX - (rect?.left ?? 0), y: e.clientY - (rect?.top ?? 0) };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' && e.isPrimary === false) return;
    e.preventDefault();
    setDrawing(true);
    const pos = getPos(e);
    lastPoint.current = pos;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, thickness / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#24364A';
    ctx.fill();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawing) return;
    e.preventDefault();
    const pos = getPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !lastPoint.current) return;
    ctx.beginPath();
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = '#24364A';
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPoint.current = pos;
  };

  const onPointerUp = () => { setDrawing(false); lastPoint.current = null; };
  const doCheck = () => {
    const result = checkWritingCoverage(templateRef.current, canvasRef.current, tolerance);
    if (result.passed) {
      if (soundOn) playSuccessChime();
      store?.completeItem?.(`${level}-${upper ? 'U' : 'L'}-${currentItem}`, Math.round(result.coverage * 100));
      setShowPraise(true);
      setTimeout(() => {
        setShowPraise(false);
        clearCanvas();
        const nextIdx = idx + 1;
        if (nextIdx < (items?.length ?? 0)) {
          store?.setItemIndex?.(nextIdx);
        } else {
          store?.setItemIndex?.(0);
        }
      }, 1200);
    } else {
      setShowHint(true);
      setTimeout(() => setShowHint(false), 2000);
    }
  };

  const toggleCase = () => {
    clearCanvas();
    store?.toggleCase?.();
  };

  if (!mounted) return <div className="min-h-screen bg-[#FBF7EE]" />;

  const dotLeftPx = glyphBox ? glyphBox.left + (dot?.x ?? 0.2) * glyphBox.width : canvasSize.w * 0.45;
  const dotTopPx = glyphBox ? glyphBox.top + (dot?.y ?? 0.2) * glyphBox.height : canvasSize.h * 0.45;

  return (
    <div className="min-h-screen bg-[#FBF7EE] flex flex-col max-w-lg mx-auto">
      <div className="flex items-center gap-1 px-2 py-2 bg-white shadow-sm">
        <button onClick={() => router.push('/')} className="p-2 rounded-lg" aria-label="Назад">
          <ArrowLeft size={22} className="text-[#24364A]" />
        </button>
        <div className="relative">
          <button
            onClick={() => setShowPicker(!showPicker)}
            className="flex items-center gap-1 bg-[#FBF7EE] rounded-lg px-3 py-1.5 font-bold text-[#24364A]"
            style={{ fontFamily: "'PropisiSchool', cursive" }}
          >
            <span className="text-2xl leading-none">{currentItem}</span>
            <ChevronDown size={14} />
          </button>
          {showPicker && (
            <div className="absolute top-full left-0 mt-1 bg-white rounded-xl shadow-lg p-2 z-50 max-h-60 overflow-y-auto w-56 grid grid-cols-6 gap-1">
              {(items ?? []).map((item: string, i: number) => (
                <button
                  key={i}
                  onClick={() => { store?.setItemIndex?.(i); setShowPicker(false); clearCanvas(); }}
                  className={`p-1.5 rounded text-center text-base font-semibold ${i === idx ? 'bg-[#2F8F83] text-white' : 'bg-[#FBF7EE] text-[#24364A]'}`}
                  style={{ fontFamily: "'PropisiSchool', cursive" }}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
        {level <= 2 && (
          <button onClick={toggleCase} className="bg-[#F2B138] text-[#24364A] font-bold px-3 py-1.5 rounded-lg text-sm">
            {upper ? 'А → а' : 'а → А'}
          </button>
        )}
        <div className="flex-1" />
        <button onClick={clearCanvas} className="p-2 rounded-lg bg-[#FBF7EE]" aria-label="Стереть">
          <Eraser size={20} className="text-[#24364A]" />
        </button>
        <button onClick={() => { setShowHint(true); setTimeout(() => setShowHint(false), 2000); }} className="p-2 rounded-lg bg-[#FBF7EE]" aria-label="Подсказка">
          <Lightbulb size={20} className="text-[#F2B138]" />
        </button>
        <button onClick={() => store?.toggleSound?.()} className="p-2 rounded-lg" aria-label="Звук">
          {soundOn ? <Volume2 size={20} className="text-[#2F8F83]" /> : <VolumeX size={20} className="text-gray-400" />}
        </button>
      </div>

      <div ref={containerRef} className="flex-1 relative mx-2 my-2 rounded-xl overflow-hidden shadow-inner" style={{ backgroundColor: '#FBF7EE', minHeight: 280 }}>
        <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}>
          <line x1={canvasSize.w * 0.08} y1={0} x2={canvasSize.w * 0.08} y2={canvasSize.h} stroke="#F5A0A0" strokeWidth="1.5" opacity="0.5" />
          <line x1={0} y1={canvasSize.h * upperHelper} x2={canvasSize.w} y2={canvasSize.h * upperHelper} stroke="#7EB3D9" strokeWidth="0.9" strokeDasharray="4 3" opacity="0.65" />
          <line x1={0} y1={canvasSize.h * upperMain} x2={canvasSize.w} y2={canvasSize.h * upperMain} stroke="#4A90D9" strokeWidth="1.4" opacity="0.8" />
          <line x1={0} y1={canvasSize.h * lowerMain} x2={canvasSize.w} y2={canvasSize.h * lowerMain} stroke="#4A90D9" strokeWidth="1.4" opacity="0.8" />
          <line x1={0} y1={canvasSize.h * lowerHelper} x2={canvasSize.w} y2={canvasSize.h * lowerHelper} stroke="#7EB3D9" strokeWidth="0.9" strokeDasharray="4 3" opacity="0.65" />
          {Array.from({ length: Math.ceil(canvasSize.w / 30) }).map((_, i) => {
            const x = i * 30;
            const dy = canvasSize.h * (lowerHelper - upperHelper);
            const dx = dy / Math.tan((65 * Math.PI) / 180);
            return <line key={i} x1={x} y1={canvasSize.h * lowerHelper} x2={x + dx} y2={canvasSize.h * upperHelper} stroke="#7EB3D9" strokeWidth="0.5" opacity="0.3" />;
          })}
        </svg>

        <div
          className={`absolute inset-x-0 flex items-center justify-center pointer-events-none select-none transition-opacity duration-300 ${showHint ? 'opacity-65' : 'opacity-25'}`}
          style={{
            top: `${upperHelper * 100}%`,
            height: `${(lowerHelper - upperHelper) * 100}%`,
            paddingLeft: '8%',
          }}
        >
          <span
            style={{
              fontFamily: "'PropisiSchool', cursive",
              fontSize: `${Math.round((lowerMain - upperMain) * canvasSize.h * 1.45)}px`,
              lineHeight: 1,
              color: '#24364A',
              transform: 'translateY(-4%)',
            }}
          >
            {currentItem}
          </span>
        </div>

        <canvas ref={templateRef} className="absolute inset-0 pointer-events-none" style={{ opacity: 0 }} width={canvasSize.w} height={canvasSize.h} />

        <canvas
          ref={canvasRef}
          width={canvasSize.w}
          height={canvasSize.h}
          className="absolute inset-0 w-full h-full cursor-crosshair"
          style={{ touchAction: 'none' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onPointerCancel={onPointerUp}
        />

        <div
          className="absolute pointer-events-none animate-pulse-dot"
          style={{
            left: `${dotLeftPx}px`,
            top: `${dotTopPx}px`,
            transform: 'translate(-50%, -50%)',
            zIndex: 20,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="5.5" fill="#E53935" opacity="0.95" />
            <line
              x1="12"
              y1="12"
              x2={12 + 8 * Math.cos(((dot?.angle ?? 90) * Math.PI) / 180)}
              y2={12 + 8 * Math.sin(((dot?.angle ?? 90) * Math.PI) / 180)}
              stroke="#E53935"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <polygon
              points={`${12 + 10 * Math.cos(((dot?.angle ?? 90) * Math.PI) / 180)},${12 + 10 * Math.sin(((dot?.angle ?? 90) * Math.PI) / 180)} ${12 + 6 * Math.cos(((dot?.angle ?? 90) * Math.PI) / 180 - 0.5)},${12 + 6 * Math.sin(((dot?.angle ?? 90) * Math.PI) / 180 - 0.5)} ${12 + 6 * Math.cos(((dot?.angle ?? 90) * Math.PI) / 180 + 0.5)},${12 + 6 * Math.sin(((dot?.angle ?? 90) * Math.PI) / 180 + 0.5)}`}
              fill="#E53935"
            />
          </svg>
        </div>
      </div>

      <div className="px-3 pb-3 pt-1 flex items-center gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <AnimalAvatar type={animal?.type ?? 'cat'} size={36} bodyColor={animal?.bodyColor} earColor={animal?.earColor} noseColor={animal?.noseColor} />
          <span className="text-sm font-semibold text-[#24364A] truncate">{animal?.name}</span>
        </div>
        <button onClick={doCheck} className="bg-[#2F8F83] text-white font-bold px-6 py-3 rounded-xl text-base flex items-center gap-2 active:scale-95 transition-transform shadow">
          <Check size={20} /> Готово
        </button>
      </div>

      <AnimatePresence>
        {showPraise && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/30">
            <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="bg-white rounded-3xl p-8 flex flex-col items-center shadow-2xl">
              <AnimalAvatar type={animal?.type ?? 'cat'} size={80} bodyColor={animal?.bodyColor} earColor={animal?.earColor} noseColor={animal?.noseColor} />
              <p className="text-2xl font-bold text-[#2F8F83] mt-3">Молодец! ⭐</p>
              <div className="flex gap-1 mt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <motion.span key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.15 }} className="text-3xl">
                    ⭐
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
