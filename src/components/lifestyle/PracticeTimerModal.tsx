'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { Play, Pause, RotateCcw, Check, X, Clock, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import LiquidGlassSheet from '@/components/ui/LiquidGlassSheet';

export default function PracticeTimerModal() {
  const {
    activePracticeHobby,
    closePracticeTimer,
    addPracticeTime,
    triggerHaptic,
  } = useApp();

  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (activePracticeHobby) {
      setSeconds(0);
      setIsRunning(true);
    } else {
      setIsRunning(false);
      setSeconds(0);
    }
  }, [activePracticeHobby]);

  useEffect(() => {
    if (isRunning && activePracticeHobby) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, activePracticeHobby]);

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleToggle = () => {
    triggerHaptic(25);
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    triggerHaptic(20);
    setIsRunning(false);
    setSeconds(0);
  };

  const handleSaveAndClose = () => {
    if (!activePracticeHobby) return;
    triggerHaptic([30, 50, 70]);
    const minutesToAdd = Math.max(1, Math.round(seconds / 60));
    addPracticeTime(activePracticeHobby.id, minutesToAdd);
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#d62725', '#f67f00', '#fcbf48', '#ebe2b7'],
    });
    closePracticeTimer();
  };

  return (
    <LiquidGlassSheet
      isOpen={Boolean(activePracticeHobby)}
      onClose={closePracticeTimer}
      layoutId={activePracticeHobby ? `shared-practice-timer-${activePracticeHobby.id}` : undefined}
      isCenter={true}
      maxWidth="max-w-sm"
      className="p-6 space-y-6"
    >
      {activePracticeHobby && (
        <>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#d62725]/12 text-[#d62725] dark:text-[#fcbf48] flex items-center justify-center shrink-0">
                <Clock className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 block">
                  Sesión de enfoque
                </span>
                <h3 className="text-[15px] font-semibold text-[var(--mk-ink)] truncate">
                  {activePracticeHobby.title}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(18);
                closePracticeTimer();
              }}
              aria-label="Cerrar cronómetro"
              className="w-8 h-8 rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-gray-500 hover:text-[var(--mk-ink)] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Stopwatch display */}
          <div className="text-center py-5 bg-black/[0.04] dark:bg-white/[0.05] rounded-3xl border border-[var(--mk-field-border)]">
            <span className="text-5xl font-semibold tracking-tight font-mono text-[var(--mk-ink)]">
              {formatTime(seconds)}
            </span>
            <div className="flex items-center justify-center gap-1.5 mt-2 text-xs font-semibold text-[#f67f00]">
              <Flame className="w-3.5 h-3.5 fill-[#f67f00]" />
              <span>
                {activePracticeHobby.practiceMinutesToday > 0
                  ? `${activePracticeHobby.practiceMinutesToday} min acumulados`
                  : 'Sumando tiempo sin prisas'}
              </span>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="w-12 h-12 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-gray-500 hover:text-[var(--mk-ink)] flex items-center justify-center transition-transform active:scale-90"
              title="Reiniciar cronómetro"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleToggle}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-[#d62725] to-[#f67f00] flex items-center justify-center text-white shadow-[0_10px_22px_rgba(214,39,37,0.3),inset_0_1px_2px_rgba(255,255,255,0.4)] transition-transform active:scale-95"
              title={isRunning ? 'Pausar' : 'Iniciar'}
            >
              {isRunning ? <Pause className="w-7 h-7 fill-white" /> : <Play className="w-7 h-7 fill-white ml-1" />}
            </button>

            <button
              type="button"
              onClick={handleSaveAndClose}
              className="w-12 h-12 rounded-full bg-emerald-600 text-white hover:bg-emerald-500 flex items-center justify-center transition-transform active:scale-90 shadow-sm"
              title="Guardar tiempo y cerrar"
            >
              <Check className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          <p className="text-[11px] text-center text-gray-500">
            Toca el botón verde para sumar este tiempo a tu proyecto.
          </p>
        </>
      )}
    </LiquidGlassSheet>
  );
}
