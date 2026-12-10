'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import {
  Clock,
  Apple,
  GlassWater,
  Dumbbell,
  Lock,
  User as UserIcon,
  Calendar,
  Wifi,
  Repeat,
} from 'lucide-react';
import Image from 'next/image';
import { LiquidCard } from '@/components/ui/liquid-glass';
import { money } from '@/components/finances/format';

interface CyclicMetricRingProps {
  current: number;
  target: number;
  /** Paleta de colores por vuelta: [vuelta 1 (claro), vuelta 2 (medio), vuelta 3 (oscuro), ...] */
  lapColors: string[];
  bgTintClass: string;
  textColorClass: string;
  children: React.ReactNode;
}

/**
 * CyclicMetricRing
 * Anillo circular cíclico de línea ancha sin punto blanco:
 * - Empieza con un tono más claro en la primera vuelta (`lapColors[0]`).
 * - Con cada vuelta adicional (> 100%, > 200%, ...), la vuelta anterior queda fija de fondo
 *   y la nueva vuelta se dibuja encima con el siguiente tono más oscuro de `lapColors`
 *   (o en rojo para Calorías al pasar de la primera vuelta).
 */
function CyclicMetricRing({
  current,
  target,
  lapColors,
  bgTintClass,
  textColorClass,
  children,
}: CyclicMetricRingProps) {
  const safeTarget = target > 0 ? target : 1;
  const ratio = Math.max(0, current / safeTarget);

  // Número de vueltas completas previas y fracción de la vuelta actual (0..1]
  const completedLaps = ratio <= 1 ? 0 : Math.ceil(ratio) - 1;
  const activeFraction = ratio === 0 ? 0 : ratio - completedLaps;

  const getColorForLap = (lapIdx: number) =>
    lapColors[Math.min(Math.max(0, lapIdx), lapColors.length - 1)];

  const activeColor = getColorForLap(completedLaps);
  const previousLapColor = completedLaps > 0 ? getColorForLap(completedLaps - 1) : lapColors[0];

  const size = 60;
  const center = size / 2;
  const strokeWidth = 6.5;
  const radius = (size - strokeWidth) / 2 - 1; // 25.75
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - activeFraction);

  return (
    <div className="relative w-[60px] h-[60px] flex items-center justify-center shrink-0">
      {/* Círculo interior suave con el icono */}
      <div
        className={`w-10 h-10 rounded-full ${bgTintClass} ${textColorClass} flex items-center justify-center transition-transform group-hover:scale-105`}
      >
        {children}
      </div>

      {/* SVG del anillo circular cíclico ancho */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 pointer-events-none"
      >
        {/* Pista base (en la primera vuelta) o el color completo de la vuelta anterior (en vueltas >= 2) */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={previousLapColor}
          strokeWidth={strokeWidth}
          strokeOpacity={completedLaps > 0 ? 1 : 0.18}
        />

        {/* Arco activo de la vuelta en curso */}
        {activeFraction > 0 && (
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={activeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
            style={{
              transition:
                'stroke-dashoffset 0.45s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease',
            }}
          />
        )}
      </svg>
    </div>
  );
}

interface DashboardCardItem {
  id: string;
  name: string;
  subtitle: string;
  balance: number;
  number: string;
  network: string;
  /** Gradiente translúcido Liquid Glass para la tarjeta frontal */
  glassTint: string;
  /** Borde luminoso perimetral */
  glassBorder: string;
  /** Sombra coloreada de contacto */
  glowShadow: string;
  /** Color de la tarjeta cuando se asoma por detrás en la pila */
  backPeekBg: string;
}

export default function DashboardView() {
  const {
    activeUser,
    authUser,
    accountBalances,
    banks,
    nextImmediateEvent,
    allDayReminders,
    weeklyWorkoutsCount,
    workoutGoalPerWeek,
    todayHabit,
    setCurrentTab,
    openCaptureSheet,
    triggerHaptic,
    theme,
  } = useApp();

  const isDark = theme === 'dark';
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [cardFlipTick, setCardFlipTick] = useState(0);
  const [greeting, setGreeting] = useState('BUENAS TARDES');

  React.useEffect(() => {
    try {
      const hour = new Date().getHours();
      if (hour < 12) setGreeting('BUENOS DÍAS');
      else if (hour < 19) setGreeting('BUENAS TARDES');
      else setGreeting('BUENAS NOCHES');
    } catch {
      // ignore
    }
  }, []);

  // Tarjetas con estética Liquid Glass adaptativa:
  // En día brilla con base clara y destellos blancos; en noche refleja más oscuro con acabado de vidrio ahumado/obsidiana.
  const walletCards = useMemo<DashboardCardItem[]>(() => {
    const efectivoCard: DashboardCardItem = {
      id: 'card-efectivo',
      name: 'Efectivo',
      subtitle: 'Liquidez inmediata',
      balance: accountBalances.Efectivo,
      number: '••••  ••••  ••••  CASH',
      network: 'Disponible',
      glassTint: isDark
        ? 'linear-gradient(135deg, rgba(6, 48, 38, 0.94) 0%, rgba(3, 30, 24, 0.96) 50%, rgba(2, 18, 14, 0.98) 100%)'
        : 'linear-gradient(135deg, rgba(110, 231, 183, 0.56) 0%, rgba(16, 185, 129, 0.72) 50%, rgba(4, 120, 87, 0.84) 100%)',
      glassBorder: isDark
        ? 'rgba(16, 185, 129, 0.25)'
        : 'rgba(167, 243, 208, 0.72)',
      glowShadow: isDark
        ? '0 20px 40px -12px rgba(0, 0, 0, 0.8), 0 0 18px -4px rgba(16, 185, 129, 0.18)'
        : '0 18px 36px -10px rgba(16, 185, 129, 0.38)',
      backPeekBg: isDark
        ? 'linear-gradient(135deg, rgba(10, 22, 18, 0.9) 0%, rgba(4, 12, 10, 0.96) 100%)'
        : 'linear-gradient(135deg, rgba(16, 185, 129, 0.85) 0%, rgba(4, 120, 87, 0.92) 100%)',
    };

    const bankCards: DashboardCardItem[] = banks.map((b, i) => {
      const bal = accountBalances.byAccount[b.id] ?? b.initialBalance;
      return {
        id: b.id,
        name: b.name,
        subtitle: b.kind === 'TC' ? 'Tarjeta Crédito' : 'Tarjeta Débito',
        balance: bal,
        number: `••••  ••••  ••••  ${1000 + i}`,
        network: b.kind === 'TC' ? 'Crédito' : 'Débito',
        glassTint: isDark
          ? `linear-gradient(135deg, color-mix(in srgb, ${b.color} 32%, #08080a 68%) 0%, color-mix(in srgb, ${b.color} 20%, #030304 80%) 55%, #010102 100%)`
          : `linear-gradient(135deg, color-mix(in srgb, ${b.color} 52%, rgba(255,255,255,0.65)) 0%, color-mix(in srgb, ${b.color} 76%, transparent) 55%, color-mix(in srgb, ${b.color} 86%, #000000 14%) 100%)`,
        glassBorder: isDark
          ? `color-mix(in srgb, ${b.color} 30%, rgba(255, 255, 255, 0.12))`
          : `color-mix(in srgb, ${b.color} 50%, #ffffff 50%)`,
        glowShadow: isDark
          ? `0 20px 40px -12px rgba(0, 0, 0, 0.8), 0 0 20px -6px color-mix(in srgb, ${b.color} 22%, transparent)`
          : `0 18px 36px -10px color-mix(in srgb, ${b.color} 45%, transparent)`,
        backPeekBg: isDark
          ? `linear-gradient(135deg, color-mix(in srgb, ${b.color} 22%, #070709 78%) 0%, #020203 100%)`
          : `linear-gradient(135deg, ${b.color} 0%, color-mix(in srgb, ${b.color} 80%, #000000 20%) 100%)`,
      };
    });

    return [efectivoCard, ...bankCards];
  }, [accountBalances, banks, isDark]);

  const safeIdx = walletCards.length > 0 ? activeCardIdx % walletCards.length : 0;
  const currentCard = walletCards[safeIdx] || walletCards[0];
  const nextCard = walletCards[(safeIdx + 1) % walletCards.length];

  const handleNextCard = () => {
    triggerHaptic(25);
    setActiveCardIdx((prev) => (prev + 1) % walletCards.length);
    setCardFlipTick((t) => t + 1);
  };

  // Métricas de Salud calculadas (cíclicas, sin tope en 100%)
  const caloriesConsumed = todayHabit.calories ?? 0;
  const caloriesTarget = 2200;
  const caloriesExceeded = caloriesConsumed > caloriesTarget;

  const waterLitersNum = todayHabit.waterMl > 0 ? todayHabit.waterMl / 1000 : 0;
  const waterLiters = waterLitersNum.toFixed(1);
  const waterTargetLiters = 2.5;

  const workoutGoal = workoutGoalPerWeek || 3;
  const workoutCurrent = weeklyWorkoutsCount || 0;

  return (
    <div className="space-y-5 pb-20">
      {/* ========================================================= */}
      {/* FILA 1: Icono de Usuario a la izquierda + Saludo           */}
      {/* ========================================================= */}
      <div className="flex items-center gap-3 pt-1">
        {/* Icono / Avatar HIG */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            triggerHaptic(20);
            setCurrentTab('settings');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              triggerHaptic(20);
              setCurrentTab('settings');
            }
          }}
          className="relative w-11 h-11 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/5 dark:border-white/10 shadow-sm flex items-center justify-center active:scale-95 transition-transform shrink-0 cursor-pointer overflow-hidden"
          title="Ajustes y Perfil"
        >
          {activeUser.avatarUrl ? (
            <Image
              src={activeUser.avatarUrl}
              alt={activeUser.displayName || 'Usuario'}
              width={44}
              height={44}
              className="w-full h-full rounded-xl object-cover relative z-10"
            />
          ) : (
            <UserIcon
              className="relative z-10 w-5 h-5 text-[color:var(--accent-warm)]"
              strokeWidth={2.2}
            />
          )}
        </div>

        {/* Saludo: BUENAS NOCHES / Usuario */}
        <div className="flex flex-col justify-center">
          <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase block leading-none">
            {greeting}
          </span>
          <h1 className="text-[26px] font-semibold text-[var(--mk-ink)] tracking-tight mt-1 leading-none">
            {activeUser.displayName || 'Alejandro'}
          </h1>
        </div>
      </div>

      {/* ========================================================= */}
      {/* FILA 2: Tarjetas Bancarias HIG + Switcher Lateral          */}
      {/* ========================================================= */}
      <section aria-label="Tarjetas bancarias" className="pt-0.5 overflow-hidden touch-pan-y">
        <div className="flex items-start gap-2.5 overflow-hidden">
          {/* Pila de Tarjetas (Izquierda) */}
          <div className="relative flex-1 min-w-0 pb-3.5 pr-3 overflow-hidden">
            {/* Tarjeta trasera (segunda tarjeta) asomándose abajo y a la derecha */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 bottom-3.5 right-3 translate-x-3 translate-y-3.5 rounded-2xl transition-all duration-300 z-0 shadow-sm"
              style={{
                background:
                  walletCards.length > 1
                    ? nextCard.backPeekBg
                    : isDark
                    ? 'linear-gradient(135deg, rgba(14, 22, 19, 0.85) 0%, rgba(6, 12, 10, 0.95) 100%)'
                    : 'linear-gradient(135deg, rgba(16, 185, 129, 0.45) 0%, rgba(4, 120, 87, 0.6) 100%)',
                border: isDark
                  ? '1px solid rgba(255, 255, 255, 0.08)'
                  : '1px solid rgba(255, 255, 255, 0.42)',
              }}
            />

            {/* Tarjeta frontal activa */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentCard.id}-${cardFlipTick}`}
                initial={{ opacity: 0, x: 20, scale: 0.96, rotateY: -6 }}
                animate={{ opacity: 1, x: 0, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, x: -20, scale: 0.96, rotateY: 6 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                role="button"
                tabIndex={0}
                onClick={() => {
                  triggerHaptic(20);
                  setCurrentTab('finances');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    triggerHaptic(20);
                    setCurrentTab('finances');
                  }
                }}
                className="relative z-10 rounded-2xl p-4 h-[154px] flex flex-col justify-between cursor-pointer select-none overflow-hidden shadow-sm active:scale-[0.985] transition-transform"
                style={{
                  background: isDark
                    ? `linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(0, 0, 0, 0.22) 38%, rgba(0, 0, 0, 0.52) 100%), ${currentCard.glassTint}`
                    : `linear-gradient(180deg, rgba(255, 255, 255, 0.30) 0%, rgba(255, 255, 255, 0.04) 42%, transparent 100%), ${currentCard.glassTint}`,
                  border: `1px solid ${currentCard.glassBorder}`,
                }}
                title="Toca para abrir Finanzas"
              >
                {currentCard.id === 'card-efectivo' ? (
                  <div className="relative z-10 h-full flex flex-col justify-between">
                    <span
                      className={`text-[15px] font-semibold tracking-tight leading-none ${
                        isDark ? 'text-white/90' : 'text-[#041827]'
                      }`}
                    >
                      Efectivo
                    </span>
                    <span
                      className={`text-[30px] font-semibold tracking-tight leading-none ${
                        isDark ? 'text-white' : 'text-[#041827]'
                      }`}
                    >
                      {money(currentCard.balance).replace('.00', '')}
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Fila superior: Nombre del banco + Saldo */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-lg backdrop-blur-md text-[14px] font-semibold tracking-tight leading-none transition-colors ${
                            isDark
                              ? 'bg-white/10 border border-white/15 text-white/95'
                              : 'bg-white/40 border border-white/50 text-[#041827]'
                          }`}
                        >
                          {currentCard.name}
                        </span>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-[20px] font-semibold tracking-tight leading-none transition-colors ${
                            isDark ? 'text-white' : 'text-[#041827]'
                          }`}
                        >
                          {money(currentCard.balance).replace('.00', '')}
                        </span>
                      </div>
                    </div>

                    {/* Fila central: Chip EMV + Contactless */}
                    <div className="relative z-10 flex items-center justify-start my-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-10 h-7 rounded-lg backdrop-blur-md border relative overflow-hidden flex items-center justify-center transition-colors ${
                            isDark
                              ? 'bg-gradient-to-br from-amber-300/35 via-amber-500/25 to-amber-700/35 border-amber-400/35'
                              : 'bg-gradient-to-br from-white/85 via-slate-200/80 to-slate-400/75 border-white/70'
                          }`}
                        >
                          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-slate-600/30 dark:bg-amber-200/30" />
                          <div className="absolute inset-y-0 left-1/3 w-[1px] bg-slate-600/30 dark:bg-amber-200/30" />
                          <div className="absolute inset-y-0 right-1/3 w-[1px] bg-slate-600/30 dark:bg-amber-200/30" />
                          <div className="w-3.5 h-3.5 rounded-[3px] border border-slate-600/30 dark:border-amber-300/30 bg-amber-200/30 dark:bg-amber-400/30" />
                        </div>
                        <Wifi
                          className={`w-4 h-4 rotate-90 transition-colors ${
                            isDark ? 'text-white/70' : 'text-[#041827]/70'
                          }`}
                          strokeWidth={2.3}
                        />
                      </div>
                    </div>

                    {/* Fila inferior: Tipo de tarjeta abajo en la esquina sin recuadro */}
                    <div className="relative z-10 flex items-end justify-end pt-0.5">
                      <span
                        className={`text-[12px] font-semibold tracking-wide leading-none transition-colors ${
                          isDark ? 'text-white/80' : 'text-[#041827]/85'
                        }`}
                      >
                        {currentCard.subtitle}
                      </span>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Botón Vertical para intercambiar tarjetas (HIG Squircle rounded-2xl + shadow-sm) */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleNextCard}
            aria-label="Intercambiar tarjeta bancaria"
            title={`Cambiar a ${nextCard.name}`}
            style={{ height: 170 }}
            className="relative z-20 w-[50px] h-[170px] min-h-[170px] shrink-0 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.04] dark:border-white/[0.08] shadow-sm p-2 flex flex-col items-center justify-between cursor-pointer group select-none"
          >
            {/* Indicadores verticales de las tarjetas en la pila */}
            <div className="flex flex-col items-center gap-1.5 pt-2">
              {walletCards.map((c, idx) => {
                const isActive = idx === safeIdx;
                return (
                  <span
                    key={`${c.id}-${idx}`}
                    className={`rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-2 h-5 bg-[color:var(--accent-warm)]'
                        : 'w-1.5 h-1.5 bg-gray-400/40 group-hover:bg-gray-500/70'
                    }`}
                  />
                );
              })}
            </div>

            {/* Botón interior con rounded-xl y shadow-sm */}
            <motion.div
              key={safeIdx}
              initial={{ rotate: -90, scale: 0.85 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="relative w-9 h-9 rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden"
            >
              <Repeat
                className="relative z-10 w-4 h-4 text-[var(--mk-ink)] opacity-80 group-hover:opacity-100 transition-opacity"
                strokeWidth={2.2}
              />
            </motion.div>
          </motion.button>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FILA 3: SALUD (Tarjeta bg-white rounded-2xl)              */}
      {/* ========================================================= */}
      <LiquidCard variant="frosted" cornerRadius={16} className="mt-7 p-4 space-y-2.5 bg-white dark:bg-[#1C1C1E] rounded-2xl">
        <span className="mk-label text-gray-500 font-semibold">Salud</span>

        <div className="grid grid-cols-3 gap-2.5">
          {/* Tarjeta 1: Calorías */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => openCaptureSheet('nutrition', false)}
            className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3 flex flex-col items-center justify-center gap-1.5 group relative overflow-hidden cursor-pointer active:scale-95 transition-transform"
          >
            <CyclicMetricRing
              current={caloriesConsumed}
              target={caloriesTarget}
              lapColors={['#34d399', '#ef4444', '#b91c1c', '#7f1d1d']}
              bgTintClass={caloriesExceeded ? 'bg-red-500/12' : 'bg-emerald-500/12'}
              textColorClass={
                caloriesExceeded
                  ? 'text-red-500 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }
            >
              <Apple className="w-5 h-5" strokeWidth={2.1} />
            </CyclicMetricRing>

            <span className="text-[11px] font-semibold text-[var(--mk-ink)] leading-none mt-0.5">
              Calorías
            </span>
            <span className="text-[10px] font-medium text-gray-500 leading-none">
              {caloriesConsumed.toLocaleString()}/{caloriesTarget.toLocaleString()} Cal
            </span>
          </div>

          {/* Tarjeta 2: Agua */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => openCaptureSheet('habits', false)}
            className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3 flex flex-col items-center justify-center gap-1.5 group relative overflow-hidden cursor-pointer active:scale-95 transition-transform"
          >
            <CyclicMetricRing
              current={waterLitersNum}
              target={waterTargetLiters}
              lapColors={['#7dd3fc', '#0ea5e9', '#0284c7', '#0369a1', '#1e3a8a']}
              bgTintClass="bg-sky-500/12"
              textColorClass="text-sky-500"
            >
              <GlassWater className="w-5 h-5" strokeWidth={2.1} />
            </CyclicMetricRing>

            <span className="text-[11px] font-semibold text-[var(--mk-ink)] leading-none mt-0.5">
              Agua
            </span>
            <span className="text-[10px] font-medium text-gray-500 leading-none">
              {waterLiters}/{waterTargetLiters} L
            </span>
          </div>

          {/* Tarjeta 3: Ejercicio */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setCurrentTab('workout')}
            className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3 flex flex-col items-center justify-center gap-1.5 group relative overflow-hidden cursor-pointer active:scale-95 transition-transform"
          >
            <CyclicMetricRing
              current={workoutCurrent}
              target={workoutGoal}
              lapColors={['#fcd34d', '#f59e0b', '#d97706', '#b45309', '#78350f']}
              bgTintClass="bg-amber-500/12"
              textColorClass="text-amber-500"
            >
              <Dumbbell className="w-5 h-5" strokeWidth={2.1} />
            </CyclicMetricRing>

            <span className="text-[11px] font-semibold text-[var(--mk-ink)] leading-none mt-0.5">
              Ejercicio
            </span>
            <span className="text-[10px] font-medium text-gray-500 leading-none">
              {workoutCurrent}/{workoutGoal} sem
            </span>
          </div>
        </div>
      </LiquidCard>

      {/* ========================================================= */}
      {/* FILA 4: AGENDA (Tarjeta bg-white rounded-2xl)             */}
      {/* ========================================================= */}
      <LiquidCard
        variant="frosted"
        cornerRadius={16}
        interactive
        onClick={() => {
          triggerHaptic(20);
          setCurrentTab('calendar');
        }}
        className="p-4 space-y-2.5 bg-white dark:bg-[#1C1C1E] rounded-2xl"
        title="Ir al Calendario"
      >
        <span className="mk-label text-gray-500 font-semibold">Agenda</span>

        {nextImmediateEvent ? (
          <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3.5 relative overflow-hidden flex items-center justify-between">
            <div className="min-w-0 pr-3 relative z-10">
              <h3 className="text-sm font-semibold text-[var(--mk-ink)] truncate flex items-center gap-1.5">
                {nextImmediateEvent.isRedacted && (
                  <Lock className="w-3.5 h-3.5 text-gray-500" />
                )}
                {nextImmediateEvent.title}
              </h3>

              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 font-medium">
                  <Clock className="w-3 h-3 text-[color:var(--accent-warm)]" />
                  {nextImmediateEvent.startTime}{' '}
                  {nextImmediateEvent.endTime ? `- ${nextImmediateEvent.endTime}` : ''}
                </span>

                <span
                  className="px-2 py-0.5 rounded-lg text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${nextImmediateEvent.color || '#d62725'}18`,
                    color: nextImmediateEvent.color || 'var(--accent-warm)',
                  }}
                >
                  {nextImmediateEvent.category}
                </span>
              </div>
            </div>

            <div
              className="w-1.5 self-stretch rounded-full shrink-0"
              style={{ backgroundColor: nextImmediateEvent.color || 'var(--accent-warm)' }}
            />
          </div>
        ) : (
          <div className="rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] p-3.5 flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#1C1C1E] shadow-sm flex items-center justify-center text-[color:var(--accent-warm)] shrink-0 group-hover:scale-105 transition-transform">
              <Calendar className="w-4 h-4" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--mk-ink)] leading-tight">
                Sin eventos programados para hoy
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Toca para abrir el calendario o usa el botón +
              </p>
            </div>
          </div>
        )}

        {/* Carrusel de chips compactos si existen recordatorios de "Todo el día" */}
        {allDayReminders.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            {allDayReminders.map((reminder) => (
              <div
                key={reminder.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentTab('calendar');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F2F7] dark:bg-[#2C2C2E] shadow-sm shrink-0 active:scale-95 transition-all cursor-pointer"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: reminder.color || 'var(--accent-warm)' }}
                />
                <span className="text-[11px] font-semibold text-[var(--mk-ink)] truncate max-w-[140px]">
                  {reminder.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </LiquidCard>
    </div>
  );
}
