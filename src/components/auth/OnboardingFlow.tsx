'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import LiquidSegmentedControl from '@/components/ui/liquid-glass/LiquidSegmentedControl';
import {
  User,
  Heart,
  Users,
  Sparkles,
  KeyRound,
  Copy,
  Check,
  Dumbbell,
  Landmark,
  Banknote,
  Target,
  Utensils,
  Layers,
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Sun,
  Moon,
} from 'lucide-react';

const SPACE_OPTIONS = [
  { id: 'Personal', label: 'Personal', desc: 'Tu espacio privado de enfoque y hábitos', icon: User },
  { id: 'Pareja', label: 'Pareja', desc: 'Finanzas, agenda y metas sincronizadas', icon: Heart },
  { id: 'Familia', label: 'Familia', desc: 'Organización compartida del hogar', icon: Users },
  { id: 'Amigos', label: 'Amigos', desc: 'Proyectos, planes y gastos en común', icon: Sparkles },
] as const;

const EQUIPMENT_OPTIONS = [
  'Barra de dominadas',
  'Mancuernas',
  'Tapete',
  'Paralelas',
  'Entreno en Gimnasio',
  'Nada',
] as const;

const BANK_OPTIONS = [
  { id: 'BBVA', name: 'BBVA', color: '#004481' },
  { id: 'NU', name: 'NU', color: '#820AD1' },
  { id: 'BANORTE', name: 'BANORTE', color: '#EB0029' },
  { id: 'SANTANDER', name: 'SANTANDER', color: '#EC0000' },
  { id: 'REVOLUT', name: 'REVOLUT', color: '#191C1F' },
  { id: 'MERCADO PAGO', name: 'MERCADO PAGO', color: '#009EE3' },
] as const;

interface BankDetailState {
  kind: 'TD' | 'TC';
  available: string;
  creditLimit: string;
  currentDebt: string;
}

const TICK_STEP_H = 12;
const TICK_STEP_W = 12;

const sanitizeDecimal = (val: string) =>
  val.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');

const IMPERCEPTIBLE_INPUT_STYLE: React.CSSProperties = {
  backgroundColor: 'transparent',
  border: 'none',
  boxShadow: 'none',
};

/**
 * Regla vertical minimalista (estilo ejemplo 3).
 * Mayor arriba, menor abajo. Sin caja de fondo, con línea roja horizontal.
 */
function VerticalRuler({
  min,
  max,
  step = 1,
  value,
  unit,
  onChange,
  onTick,
}: {
  min: number;
  max: number;
  step?: number;
  value: number;
  unit: string;
  onChange: (val: number) => void;
  onTick?: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isUserScrolling = useRef(false);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerH = 340;
  const halfPad = containerH / 2 - TICK_STEP_H / 2;

  // Mayor arriba, menor abajo
  const values = useMemo(() => {
    const arr: number[] = [];
    for (let v = max; v >= min; v -= step) {
      arr.push(v);
    }
    return arr;
  }, [min, max, step]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || isUserScrolling.current) return;
    const idx = Math.max(0, Math.min(values.length - 1, Math.round((max - value) / step)));
    const targetTop = idx * TICK_STEP_H;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      el.scrollTop = targetTop;
    }
  }, [value, max, step, values.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    isUserScrolling.current = true;
    const rawIdx = Math.round(el.scrollTop / TICK_STEP_H);
    const clampedIdx = Math.max(0, Math.min(values.length - 1, rawIdx));
    const nextVal = values[clampedIdx];
    if (nextVal !== value) {
      onChange(nextVal);
      onTick?.();
    }
    if (scrollTimer.current) clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      isUserScrolling.current = false;
    }, 120);
  };

  return (
    <div className="relative flex items-center w-full my-auto py-2" style={{ height: containerH }}>
      {/* Línea roja horizontal continua desde las marcas hasta debajo del número */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-10 top-1/2 -translate-y-1/2 h-[2px] bg-[#d62725] z-20"
      />

      {/* Área táctil completa desde las marcas hasta el otro lado de la pantalla */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar select-none touch-pan-y"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 15%, black 35%, black 65%, rgba(0,0,0,0.45) 85%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 15%, black 35%, black 65%, rgba(0,0,0,0.45) 85%, transparent 100%)',
        }}
      >
        <div style={{ height: halfPad }} aria-hidden="true" />
        {values.map((v, idx) => {
          const isMajor = v % (step * 10) === 0;
          const isMid = !isMajor && v % (step * 5) === 0;
          return (
            <div
              key={v}
              onClick={() => {
                scrollRef.current?.scrollTo({ top: idx * TICK_STEP_H, behavior: 'smooth' });
                onChange(v);
              }}
              style={{ height: TICK_STEP_H }}
              className="snap-center w-full flex items-center cursor-pointer"
            >
              <span
                className={`block rounded-full transition-colors ${
                  isMajor
                    ? 'w-12 h-[2px] bg-black/75 dark:bg-white/85'
                    : isMid
                      ? 'w-8 h-[1.5px] bg-black/45 dark:bg-white/50'
                      : 'w-6 h-[1px] bg-black/25 dark:bg-white/30'
                }`}
              />
            </div>
          );
        })}
        <div style={{ height: halfPad }} aria-hidden="true" />
      </div>

      {/* Número grande a la derecha, justo encima de la línea roja */}
      <div className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 flex flex-col items-end z-10">
        <span className="text-[64px] leading-none font-bold tracking-tight tabular-nums text-[var(--mk-ink)] -translate-y-7">
          {value}
        </span>
        <span className="text-[14px] font-medium text-gray-500 dark:text-white/55 tracking-wide -translate-y-2">
          {unit}
        </span>
      </div>
    </div>
  );
}

/**
 * Selector numérico horizontal (estilo ejemplo 2).
 * Menor a la izquierda, mayor a la derecha.
 */
function HorizontalNumberPicker({
  min,
  max,
  step = 1,
  value,
  unit,
  onChange,
  onTick,
}: {
  min: number;
  max: number;
  step?: number;
  value: number;
  unit: string;
  onChange: (val: number) => void;
  onTick?: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isUserScrolling = useRef(false);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const itemW = 68;

  const values = useMemo(() => {
    const arr: number[] = [];
    for (let v = min; v <= max; v += step) {
      arr.push(v);
    }
    return arr;
  }, [min, max, step]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || isUserScrolling.current) return;
    const idx = Math.max(0, Math.min(values.length - 1, Math.round((value - min) / step)));
    const targetLeft = idx * itemW;
    if (Math.abs(el.scrollLeft - targetLeft) > 2) {
      el.scrollLeft = targetLeft;
    }
  }, [value, min, step, values.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    isUserScrolling.current = true;
    const rawIdx = Math.round(el.scrollLeft / itemW);
    const clampedIdx = Math.max(0, Math.min(values.length - 1, rawIdx));
    const nextVal = values[clampedIdx];
    if (nextVal !== value) {
      onChange(nextVal);
      onTick?.();
    }
    if (scrollTimer.current) clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      isUserScrolling.current = false;
    }, 120);
  };

  return (
    <div className="w-full my-auto py-8 flex flex-col items-center">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="w-full overflow-x-scroll snap-x snap-mandatory no-scrollbar select-none flex items-center"
        style={{
          paddingLeft: `calc(50% - ${itemW / 2}px)`,
          paddingRight: `calc(50% - ${itemW / 2}px)`,
          maskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 15%, black 35%, black 65%, rgba(0,0,0,0.45) 85%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 15%, black 35%, black 65%, rgba(0,0,0,0.45) 85%, transparent 100%)',
        }}
      >
        {values.map((v, idx) => {
          const dist = Math.abs(v - value) / step;
          return (
            <button
              key={v}
              type="button"
              onClick={() => {
                scrollRef.current?.scrollTo({ left: idx * itemW, behavior: 'smooth' });
                onChange(v);
              }}
              style={{ width: itemW }}
              className="snap-center shrink-0 h-24 flex items-center justify-center tabular-nums transition-all duration-150"
            >
              <span
                className={
                  dist === 0
                    ? 'text-[58px] font-bold text-[var(--mk-ink)] leading-none'
                    : dist === 1
                      ? 'text-[34px] font-semibold text-[var(--mk-ink)] opacity-45 leading-none'
                      : 'text-[22px] font-medium text-[var(--mk-ink)] opacity-20 leading-none'
                }
              >
                {v}
              </span>
            </button>
          );
        })}
      </div>

      <span className="mt-3 text-[13px] font-semibold text-gray-500 dark:text-white/55 uppercase tracking-[0.16em]">
        {unit}
      </span>
    </div>
  );
}

/**
 * Regla horizontal minimalista (estilo ejemplo 4).
 * Menor a la izquierda, mayor a la derecha. Sin caja de fondo, con línea roja vertical.
 */
function HorizontalRuler({
  min,
  max,
  step = 1,
  value,
  unit,
  onChange,
  onTick,
}: {
  min: number;
  max: number;
  step?: number;
  value: number;
  unit: string;
  onChange: (val: number) => void;
  onTick?: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isUserScrolling = useRef(false);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const values = useMemo(() => {
    const arr: number[] = [];
    for (let v = min; v <= max; v += step) {
      arr.push(v);
    }
    return arr;
  }, [min, max, step]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || isUserScrolling.current) return;
    const idx = Math.max(0, Math.min(values.length - 1, Math.round((value - min) / step)));
    const targetLeft = idx * TICK_STEP_W;
    if (Math.abs(el.scrollLeft - targetLeft) > 2) {
      el.scrollLeft = targetLeft;
    }
  }, [value, min, step, values.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    isUserScrolling.current = true;
    const rawIdx = Math.round(el.scrollLeft / TICK_STEP_W);
    const clampedIdx = Math.max(0, Math.min(values.length - 1, rawIdx));
    const nextVal = values[clampedIdx];
    if (nextVal !== value) {
      onChange(nextVal);
      onTick?.();
    }
    if (scrollTimer.current) clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      isUserScrolling.current = false;
    }, 120);
  };

  return (
    <div className="relative w-full h-64 my-auto flex items-end">
      {/* Número grande arriba a la derecha de la línea roja central */}
      <div className="pointer-events-none absolute inset-x-0 top-4 flex items-start justify-center z-20">
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-1 h-[176px] w-[2.5px] bg-[#d62725]"
        />
        <div className="pl-20 flex flex-col items-start">
          <span className="text-[64px] leading-none font-bold tracking-tight tabular-nums text-[var(--mk-ink)]">
            {value}
          </span>
          <span className="mt-1 text-[14px] font-medium text-gray-500 dark:text-white/55 tracking-wide">
            {unit}
          </span>
        </div>
      </div>

      {/* Área táctil completa desde arriba del número hasta abajo de las marcas */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-x-scroll snap-x snap-mandatory no-scrollbar select-none touch-pan-x flex items-end pb-6"
        style={{
          paddingLeft: `calc(50% - ${TICK_STEP_W / 2}px)`,
          paddingRight: `calc(50% - ${TICK_STEP_W / 2}px)`,
          maskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 12%, black 30%, black 70%, rgba(0,0,0,0.45) 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 12%, black 30%, black 70%, rgba(0,0,0,0.45) 88%, transparent 100%)',
        }}
      >
        {values.map((v, idx) => {
          const isMajor = v % (step * 10) === 0;
          const isMid = !isMajor && v % (step * 5) === 0;
          return (
            <div
              key={v}
              onClick={() => {
                scrollRef.current?.scrollTo({ left: idx * TICK_STEP_W, behavior: 'smooth' });
                onChange(v);
              }}
              style={{ width: TICK_STEP_W }}
              className="snap-center shrink-0 h-full flex items-end justify-center cursor-pointer"
            >
              <span
                className={`block rounded-full transition-colors ${
                  isMajor
                    ? 'h-12 w-[2px] bg-black/75 dark:bg-white/85'
                    : isMid
                      ? 'h-9 w-[1.5px] bg-black/45 dark:bg-white/50'
                      : 'h-7 w-[1px] bg-black/25 dark:bg-white/30'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function OnboardingFlow() {
  const {
    authUser,
    updateProfile,
    generatePairingCode,
    activePairingCode,
    pairWithCode,
    skipPairingForNow,
    updateWorkoutProfile,
    addBank,
    addTransaction,
    addSavingsGoal,
    meals,
    addHobbyProject,
    triggerHaptic,
    theme,
    setTheme,
  } = useApp();

  // ---------------- FASE 1: CONEXIÓN E IDENTIDAD ----------------
  const [spaceType, setSpaceType] = useState<string>('Personal');
  const [inviteInput, setInviteInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [pairStatus, setPairStatus] = useState<string | null>(null);
  const [name, setName] = useState(authUser?.displayName || authUser?.name || '');

  // ---------------- FASE 2: MOTOR FÍSICO ----------------
  const [age, setAge] = useState(25);
  const [heightUnit, setHeightUnit] = useState<'cm' | 'in'>('cm');
  const [heightVal, setHeightVal] = useState(172);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const [weightVal, setWeightVal] = useState(70);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(['Nada']);
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [sessionMinutes, setSessionMinutes] = useState(30);

  // ---------------- FASE 3: MOTOR FINANCIERO ----------------
  const [selectedBanks, setSelectedBanks] = useState<string[]>([]);
  const [hasOtherBank, setHasOtherBank] = useState(false);
  const [otherBankName, setOtherBankName] = useState('');
  const [bankDetails, setBankDetails] = useState<Record<string, BankDetailState>>({});
  const [cashAmount, setCashAmount] = useState('');
  const [hasGoal, setHasGoal] = useState<boolean | null>(null);
  const [goalScope, setGoalScope] = useState<'Personal' | 'Compartida'>('Personal');
  const [goalConcept, setGoalConcept] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalSaved, setGoalSaved] = useState('');
  const [skippedFinance, setSkippedFinance] = useState(false);

  // ---------------- FASE 4: ESTILO DE VIDA Y CIERRE ----------------
  const [selectedMealIds, setSelectedMealIds] = useState<string[]>([]);
  const [passionTitle, setPassionTitle] = useState('');

  const breakfasts = useMemo(() => meals.filter((m) => m.type === 'BREAKFAST'), [meals]);
  const lunches = useMemo(() => meals.filter((m) => m.type === 'LUNCH'), [meals]);
  const dinners = useMemo(() => meals.filter((m) => m.type === 'DINNER'), [meals]);

  // Lista efectiva de bancos elegidos (incluyendo "Otro" si fue escrito)
  const effectiveBanks = useMemo(() => {
    const list = [...selectedBanks];
    if (hasOtherBank && otherBankName.trim()) {
      list.push(otherBankName.trim());
    }
    return list;
  }, [selectedBanks, hasOtherBank, otherBankName]);

  // Secuencia dinámica de pantallas
  const steps = useMemo(() => {
    const seq: string[] = ['theme', 'space'];
    if (spaceType !== 'Personal') seq.push('pairing');
    seq.push('name', 'age', 'height', 'weight', 'equipment', 'days', 'duration');
    if (!skippedFinance) {
      seq.push('banks');
      if (hasOtherBank) seq.push('other-bank');
      effectiveBanks.forEach((b) => seq.push(`bank:${b}`));
      seq.push('cash', 'goal');
    }
    seq.push('meals', 'passion', 'loading');
    return seq;
  }, [spaceType, skippedFinance, hasOtherBank, effectiveBanks]);

  const [stepIdx, setStepIdx] = useState(0);
  const currentStep = steps[Math.min(stepIdx, steps.length - 1)] || 'theme';
  const progressPercent = ((stepIdx + 1) / steps.length) * 100;

  const goNext = () => {
    triggerHaptic(18);
    setStepIdx((i) => Math.min(steps.length - 1, i + 1));
  };

  const goBack = () => {
    triggerHaptic(15);
    setStepIdx((i) => Math.max(0, i - 1));
  };

  const handleSkipFinance = () => {
    triggerHaptic(15);
    setSkippedFinance(true);
    // Ir directo a la primera pantalla de Fase 4 ("meals")
    const baseWithoutFinance: string[] = ['theme', 'space'];
    if (spaceType !== 'Personal') baseWithoutFinance.push('pairing');
    baseWithoutFinance.push('name', 'age', 'height', 'weight', 'equipment', 'days', 'duration');
    setStepIdx(baseWithoutFinance.length);
  };

  // Conversión automática de unidades de Estatura
  const switchHeightUnit = (next: 'cm' | 'in') => {
    if (next === heightUnit) return;
    triggerHaptic(12);
    if (next === 'in') {
      setHeightVal(Math.max(47, Math.min(87, Math.round(heightVal / 2.54))));
    } else {
      setHeightVal(Math.max(120, Math.min(220, Math.round(heightVal * 2.54))));
    }
    setHeightUnit(next);
  };

  // Conversión automática de unidades de Peso
  const switchWeightUnit = (next: 'kg' | 'lb') => {
    if (next === weightUnit) return;
    triggerHaptic(12);
    if (next === 'lb') {
      setWeightVal(Math.max(77, Math.min(352, Math.round(weightVal * 2.20462))));
    } else {
      setWeightVal(Math.max(35, Math.min(160, Math.round(weightVal / 2.20462))));
    }
    setWeightUnit(next);
  };

  // Lógica de selección múltiple de equipo
  const toggleEquipment = (item: string) => {
    triggerHaptic(15);
    if (item === 'Entreno en Gimnasio' || item === 'Nada') {
      setSelectedEquipment([item]);
      return;
    }
    setSelectedEquipment((prev) => {
      const cleaned = prev.filter((x) => x !== 'Entreno en Gimnasio' && x !== 'Nada');
      if (cleaned.includes(item)) {
        const next = cleaned.filter((x) => x !== item);
        return next.length === 0 ? ['Nada'] : next;
      }
      return [...cleaned, item];
    });
  };

  const toggleBank = (bankName: string) => {
    triggerHaptic(15);
    setSelectedBanks((prev) =>
      prev.includes(bankName) ? prev.filter((b) => b !== bankName) : [...prev, bankName]
    );
  };

  const getBankState = (bankName: string): BankDetailState =>
    bankDetails[bankName] || { kind: 'TD', available: '', creditLimit: '', currentDebt: '' };

  const updateBankState = (bankName: string, patch: Partial<BankDetailState>) => {
    setBankDetails((prev) => ({
      ...prev,
      [bankName]: { ...getBankState(bankName), ...patch },
    }));
  };

  const toggleMealSelection = (mealId: string) => {
    triggerHaptic(12);
    setSelectedMealIds((prev) =>
      prev.includes(mealId) ? prev.filter((id) => id !== mealId) : [...prev, mealId]
    );
  };

  const handleJoinCode = async () => {
    if (!/^\d{6}$/.test(inviteInput.trim())) {
      setPairStatus('Ingresa un código de 6 dígitos');
      return;
    }
    const res = await pairWithCode(inviteInput.trim());
    if (res.success) {
      setPairStatus('Espacio conectado');
      setTimeout(goNext, 450);
    } else {
      setPairStatus(res.error || 'Código no encontrado');
    }
  };

  // Guardar todo en la pantalla final de carga y entrar directo al Dashboard
  useEffect(() => {
    if (currentStep !== 'loading') return;

    if (name.trim()) {
      updateProfile({ name: name.trim(), displayName: name.trim() });
    }

    const finalHeightCm = heightUnit === 'cm' ? heightVal : Math.round(heightVal * 2.54);
    const finalWeightKg = weightUnit === 'kg' ? weightVal : Math.round(weightVal / 2.20462);

    try {
      localStorage.setItem(
        'sincro_onboarding_meta',
        JSON.stringify({
          spaceType,
          age,
          goalScope,
          selectedMealIds,
        })
      );
    } catch {
      // ignore
    }

    updateWorkoutProfile({
      heightCm: finalHeightCm,
      weightKg: finalWeightKg,
      equipment: selectedEquipment,
      daysPerWeek,
      durationPerSessionMin: sessionMinutes,
    });

    if (!skippedFinance) {
      effectiveBanks.forEach((bName) => {
        const detail = getBankState(bName);
        const preset = BANK_OPTIONS.find((p) => p.id === bName);
        const initialBalance =
          detail.kind === 'TD'
            ? parseFloat(detail.available.replace(/,/g, '')) || 0
            : -(parseFloat(detail.currentDebt.replace(/,/g, '')) || 0);

        addBank({
          name: bName,
          initialBalance,
          kind: detail.kind,
          color: preset?.color || '#d62725',
        });
      });

      const cashAmt = parseFloat(cashAmount.replace(/,/g, '')) || 0;
      if (cashAmt > 0) {
        addTransaction({
          type: 'INCOME',
          amount: cashAmt,
          account: 'Efectivo',
          concept: 'Saldo inicial en efectivo',
        });
      }

      if (hasGoal && goalConcept.trim() && goalTarget.trim()) {
        const targetAmt = parseFloat(goalTarget.replace(/,/g, '')) || 0;
        if (targetAmt > 0) {
          addSavingsGoal({
            name: goalConcept.trim(),
            targetAmount: targetAmt,
          });
        }
      }
    }

    if (passionTitle.trim()) {
      addHobbyProject({
        title: passionTitle.trim(),
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        milestones: ['Dar el primer paso', 'Primera sesión de práctica'],
        category: 'Hobby & Creatividad',
      });
    }

    const timer = setTimeout(() => {
      triggerHaptic([30, 50]);
      skipPairingForNow();
    }, 2400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  return (
    <div className="min-h-[100dvh] bg-[#F2F2F7] dark:bg-black text-[var(--mk-ink)] flex flex-col">
      {/* Barra de progreso lineal sutil en la parte superior */}
      {currentStep !== 'loading' && (
        <div className="fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top)]">
          <div className="w-full h-[3px] bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
            <motion.div
              className="h-full bg-[#d62725]"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            />
          </div>
        </div>
      )}

      <main className="flex-1 w-full max-w-md mx-auto px-6 pt-10 pb-10 flex flex-col justify-between">
        {/* Botón sutil para retroceder */}
        <div className="h-9 flex items-center -ml-2 mb-1">
          {stepIdx > 0 && currentStep !== 'loading' && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Regresar"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--mk-ink)] opacity-75 hover:opacity-100 active:scale-90 transition-all"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={2} />
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {/* ========================================================= */}
          {/* PANTALLA 0: FORMATO / MODO (DÍA O NOCHE)                  */}
          {/* ========================================================= */}
          {currentStep === 'theme' && (
            <motion.section
              key="step-theme"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Qué formato prefieres?
              </h1>

              <div className="grid grid-cols-2 gap-4 my-auto">
                <button
                  type="button"
                  aria-label="Modo Día"
                  onClick={() => {
                    triggerHaptic(15);
                    setTheme('light');
                  }}
                  className={`py-10 px-6 rounded-3xl bg-white dark:bg-[#1C1C1E] flex items-center justify-center transition-all active:scale-[0.97] ${
                    theme === 'light'
                      ? 'ring-2 ring-[#d62725] shadow-[0_12px_28px_rgba(214,39,37,0.14)]'
                      : 'shadow-[0_8px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
                      theme === 'light'
                        ? 'bg-[#d62725] text-white'
                        : 'bg-[#F2F2F7] dark:bg-white/[0.07] text-gray-500'
                    }`}
                  >
                    <Sun className="w-8 h-8" strokeWidth={1.9} />
                  </div>
                </button>

                <button
                  type="button"
                  aria-label="Modo Noche"
                  onClick={() => {
                    triggerHaptic(15);
                    setTheme('dark');
                  }}
                  className={`py-10 px-6 rounded-3xl bg-white dark:bg-[#1C1C1E] flex items-center justify-center transition-all active:scale-[0.97] ${
                    theme === 'dark'
                      ? 'ring-2 ring-[#d62725] shadow-[0_12px_28px_rgba(214,39,37,0.14)]'
                      : 'shadow-[0_8px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
                      theme === 'dark'
                        ? 'bg-[#d62725] text-white'
                        : 'bg-[#F2F2F7] dark:bg-white/[0.07] text-gray-500'
                    }`}
                  >
                    <Moon className="w-8 h-8" strokeWidth={1.9} />
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 1: TIPO DE ESPACIO                                */}
          {/* ========================================================= */}
          {currentStep === 'space' && (
            <motion.section
              key="step-space"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cómo usarás Hi! principalmente?
              </h1>

              <div className="space-y-3 my-auto">
                {SPACE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = spaceType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(15);
                        setSpaceType(opt.id);
                      }}
                      className={`w-full p-5 rounded-3xl bg-white dark:bg-[#1C1C1E] flex items-center gap-4 text-left transition-all active:scale-[0.98] ${
                        active
                          ? 'ring-2 ring-[#d62725] shadow-[0_12px_28px_rgba(214,39,37,0.14)]'
                          : 'shadow-[0_8px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
                      }`}
                    >
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                          active
                            ? 'bg-[#d62725] text-white'
                            : 'bg-[#F2F2F7] dark:bg-white/[0.07] text-gray-500'
                        }`}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.9} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-semibold">{opt.label}</p>
                        <p className="text-[12px] text-gray-500 mt-0.5">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 2: VINCULACIÓN (Condicional)                      */}
          {/* ========================================================= */}
          {currentStep === 'pairing' && (
            <motion.section
              key="step-pairing"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                Conecta tu espacio
              </h1>

              <div className="space-y-4 my-auto">
                <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(22);
                      generatePairingCode();
                    }}
                    className="w-full py-4 px-5 rounded-full bg-[#d62725] text-white font-semibold text-[15px] shadow-sm flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform"
                  >
                    <KeyRound className="w-4.5 h-4.5" strokeWidth={2} />
                    <span>Generar código</span>
                  </button>

                  {activePairingCode && (
                    <div className="flex items-center gap-2 px-3 py-2.5 rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.06]">
                      <input
                        type="text"
                        readOnly
                        aria-label="Código de invitación generado"
                        value={activePairingCode}
                        style={IMPERCEPTIBLE_INPUT_STYLE}
                        className="custom-input-surface flex-1 bg-transparent font-mono text-2xl font-bold tracking-[0.25em] text-center select-all focus:outline-none cursor-default"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(activePairingCode).catch(() => {});
                          setCopiedCode(true);
                          triggerHaptic(15);
                          setTimeout(() => setCopiedCode(false), 1800);
                        }}
                        className="px-3 py-1.5 rounded-full bg-white dark:bg-[#2C2C2E] text-xs font-semibold flex items-center gap-1.5 shadow-sm shrink-0"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] space-y-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={inviteInput}
                    onChange={(e) => {
                      setPairStatus(null);
                      setInviteInput(e.target.value.replace(/\D/g, ''));
                    }}
                    placeholder="Ingresar código"
                    style={IMPERCEPTIBLE_INPUT_STYLE}
                    className="custom-input-surface w-full px-4 py-3.5 rounded-2xl bg-transparent text-center text-[16px] font-semibold tracking-wider placeholder:tracking-normal placeholder:font-normal placeholder:text-gray-400 focus:outline-none"
                  />
                  {pairStatus && (
                    <p className="text-xs text-center font-medium text-[#d62725]">{pairStatus}</p>
                  )}
                  {inviteInput.length === 6 && (
                    <button
                      type="button"
                      onClick={handleJoinCode}
                      className="w-full py-3 rounded-full bg-[#d62725] text-white font-semibold text-xs"
                    >
                      Vincular ahora
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {activePairingCode && (
                  <button
                    type="button"
                    onClick={goNext}
                    className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
                  >
                    Continuar
                  </button>
                )}
                <button
                  type="button"
                  onClick={goNext}
                  className="w-full py-3 text-[14px] font-medium text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
                >
                  Hacerlo después
                </button>
              </div>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 3: IDENTIDAD (Nombre)                             */}
          {/* ========================================================= */}
          {currentStep === 'name' && (
            <motion.section
              key="step-name"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between"
            >
              <h1 className="text-[30px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cómo te llamas?
              </h1>

              <div className="my-auto py-10">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  style={{
                    backgroundColor: theme === 'light' ? '#FFFFFF' : '#000000',
                    color: theme === 'light' ? '#000000' : '#FFFFFF',
                    border: 'none',
                    boxShadow: 'none',
                  }}
                  className={`custom-input-surface w-full rounded-3xl px-6 py-5 text-center text-[28px] font-semibold tracking-tight border-0 focus:outline-none ${
                    theme === 'light'
                      ? 'bg-white text-black placeholder:text-black/35'
                      : 'bg-black text-white placeholder:text-white/35'
                  }`}
                />
              </div>

              <button
                type="button"
                disabled={!name.trim()}
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] disabled:opacity-40 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span>Continuar</span>
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 4: EDAD (Regla vertical)                          */}
          {/* ========================================================= */}
          {currentStep === 'age' && (
            <motion.section
              key="step-age"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cuántos años tienes?
              </h1>

              <HorizontalNumberPicker
                min={14}
                max={85}
                value={age}
                unit="EDAD"
                onChange={setAge}
                onTick={() => triggerHaptic(8)}
              />

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 5: ESTATURA (Toggle cm/in + Regla vertical)       */}
          {/* ========================================================= */}
          {currentStep === 'height' && (
            <motion.section
              key="step-height"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-5"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cuánto mides?
              </h1>

              <VerticalRuler
                min={heightUnit === 'cm' ? 120 : 47}
                max={heightUnit === 'cm' ? 220 : 87}
                value={heightVal}
                unit={heightUnit}
                onChange={setHeightVal}
                onTick={() => triggerHaptic(8)}
              />

              <div className="flex justify-center">
                <LiquidSegmentedControl<'cm' | 'in'>
                  size="sm"
                  fullWidth={false}
                  accentThumb={false}
                  className="onboarding-liquid-switch onboarding-compact"
                  value={heightUnit}
                  onChange={switchHeightUnit}
                  options={[
                    { id: 'cm', label: 'cm' },
                    { id: 'in', label: 'in' },
                  ]}
                />
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 6: PESO (Toggle kg/lb + Regla vertical)           */}
          {/* ========================================================= */}
          {currentStep === 'weight' && (
            <motion.section
              key="step-weight"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-5"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cuánto pesas?
              </h1>

              <HorizontalRuler
                min={weightUnit === 'kg' ? 35 : 77}
                max={weightUnit === 'kg' ? 160 : 352}
                value={weightVal}
                unit={weightUnit}
                onChange={setWeightVal}
                onTick={() => triggerHaptic(8)}
              />

              <div className="flex justify-center">
                <LiquidSegmentedControl<'kg' | 'lb'>
                  size="sm"
                  fullWidth={false}
                  accentThumb={false}
                  className="onboarding-liquid-switch onboarding-compact"
                  value={weightUnit}
                  onChange={switchWeightUnit}
                  options={[
                    { id: 'kg', label: 'kg' },
                    { id: 'lb', label: 'lb' },
                  ]}
                />
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 7: EQUIPO                                         */}
          {/* ========================================================= */}
          {currentStep === 'equipment' && (
            <motion.section
              key="step-equipment"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Con qué equipo cuentas?
              </h1>

              <div className="space-y-2.5 my-auto">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const active = selectedEquipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => toggleEquipment(eq)}
                      className={`w-full px-5 py-4 rounded-2xl flex items-center justify-between text-left transition-all active:scale-[0.98] ${
                        active
                          ? 'bg-[#d62725] text-white shadow-[0_10px_24px_rgba(214,39,37,0.25)]'
                          : 'bg-white dark:bg-[#1C1C1E] text-[var(--mk-ink)] shadow-[0_6px_18px_rgba(0,0,0,0.04)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Dumbbell className="w-4.5 h-4.5 opacity-85" strokeWidth={1.9} />
                        <span className="text-[15px] font-semibold">{eq}</span>
                      </div>
                      {active && <Check className="w-4.5 h-4.5" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 8: DÍAS A LA SEMANA (Regla vertical)              */}
          {/* ========================================================= */}
          {currentStep === 'days' && (
            <motion.section
              key="step-days"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cuántos días a la semana quieres entrenar?
              </h1>

              <HorizontalNumberPicker
                min={1}
                max={7}
                value={daysPerWeek}
                unit={daysPerWeek === 1 ? 'DÍA / SEMANA' : 'DÍAS / SEMANA'}
                onChange={setDaysPerWeek}
                onTick={() => triggerHaptic(10)}
              />

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 9: TIEMPO POR SESIÓN (Regla vertical)             */}
          {/* ========================================================= */}
          {currentStep === 'duration' && (
            <motion.section
              key="step-duration"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cuánto tiempo por sesión?
              </h1>

              <HorizontalRuler
                min={10}
                max={120}
                step={5}
                value={sessionMinutes}
                unit="min"
                onChange={setSessionMinutes}
                onTick={() => triggerHaptic(8)}
              />

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 10: SELECCIÓN DE BANCOS                           */}
          {/* ========================================================= */}
          {currentStep === 'banks' && (
            <motion.section
              key="step-banks"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-5"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Qué bancos utilizas?
              </h1>

              <div className="space-y-2.5 my-auto">
                {BANK_OPTIONS.map((bank) => {
                  const active = selectedBanks.includes(bank.id);
                  return (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => toggleBank(bank.id)}
                      className={`w-full px-5 py-4 rounded-2xl flex items-center justify-between text-left transition-all active:scale-[0.98] ${
                        active
                          ? 'bg-[#d62725] text-white shadow-[0_10px_24px_rgba(214,39,37,0.25)]'
                          : 'bg-white dark:bg-[#1C1C1E] text-[var(--mk-ink)] shadow-[0_6px_18px_rgba(0,0,0,0.04)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Landmark className="w-4.5 h-4.5 opacity-85" strokeWidth={1.9} />
                        <span className="text-[15px] font-semibold">{bank.name}</span>
                      </div>
                      {active && <Check className="w-4.5 h-4.5" strokeWidth={2.5} />}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(15);
                    setHasOtherBank((v) => !v);
                  }}
                  className={`w-full px-5 py-4 rounded-2xl flex items-center justify-between text-left transition-all active:scale-[0.98] ${
                    hasOtherBank
                      ? 'bg-[#d62725] text-white shadow-[0_10px_24px_rgba(214,39,37,0.25)]'
                      : 'bg-white dark:bg-[#1C1C1E] text-[var(--mk-ink)] shadow-[0_6px_18px_rgba(0,0,0,0.04)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Landmark className="w-4.5 h-4.5 opacity-85" strokeWidth={1.9} />
                    <span className="text-[15px] font-semibold">Otro banco</span>
                  </div>
                  {hasOtherBank && <Check className="w-4.5 h-4.5" strokeWidth={2.5} />}
                </button>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={goNext}
                  className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
                >
                  Continuar
                </button>
                <button
                  type="button"
                  onClick={handleSkipFinance}
                  className="w-full py-2.5 text-[14px] font-medium text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
                >
                  Llenar esta información más tarde
                </button>
              </div>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA 10B: NOMBRE DE OTRO BANCO (Condicional)          */}
          {/* ========================================================= */}
          {currentStep === 'other-bank' && (
            <motion.section
              key="step-other-bank"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between"
            >
              <h1 className="text-[30px] leading-tight font-semibold tracking-tight pt-1">
                ¿Cómo se llama tu otro banco?
              </h1>

              <div className="my-auto py-10">
                <input
                  type="text"
                  value={otherBankName}
                  onChange={(e) => setOtherBankName(e.target.value)}
                  placeholder="Nombre del banco"
                  style={{
                    backgroundColor: theme === 'light' ? '#FFFFFF' : '#000000',
                    color: theme === 'light' ? '#000000' : '#FFFFFF',
                    border: 'none',
                    boxShadow: 'none',
                  }}
                  className={`custom-input-surface w-full rounded-3xl px-6 py-5 text-center text-[28px] font-semibold tracking-tight border-0 focus:outline-none ${
                    theme === 'light'
                      ? 'bg-white text-black placeholder:text-black/35'
                      : 'bg-black text-white placeholder:text-white/35'
                  }`}
                />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={!otherBankName.trim()}
                  onClick={goNext}
                  className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] disabled:opacity-40 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <span>Continuar</span>
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
                <button
                  type="button"
                  onClick={handleSkipFinance}
                  className="w-full py-2.5 text-[14px] font-medium text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
                >
                  Llenar esta información más tarde
                </button>
              </div>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLAS 11..X: BUCLE POR CADA BANCO SELECCIONADO         */}
          {/* ========================================================= */}
          {currentStep.startsWith('bank:') && (() => {
            const bankName = currentStep.slice(5);
            const detail = getBankState(bankName);
            return (
              <motion.section
                key={`step-${currentStep}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.22 }}
                className="flex-1 flex flex-col justify-between gap-6"
              >
                <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                  ¿En {bankName} tienes Crédito o Débito?
                </h1>

                <div className="space-y-4 my-auto">
                  {/* Toggles seleccionables Débito / Crédito */}
                  <LiquidSegmentedControl<'TD' | 'TC'>
                    size="sm"
                    accentThumb={false}
                    className="onboarding-liquid-switch w-56 mx-auto"
                    value={detail.kind}
                    onChange={(val) => {
                      triggerHaptic(15);
                      updateBankState(bankName, { kind: val });
                    }}
                    options={[
                      { id: 'TD', label: 'Débito' },
                      { id: 'TC', label: 'Crédito' },
                    ]}
                  />

                  <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] space-y-4">
                    {detail.kind === 'TC' ? (
                      <>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                            <CreditCard className="w-4 h-4 text-[#d62725]" />
                            ¿De cuánto es tu límite de crédito?
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={detail.creditLimit}
                            onChange={(e) => updateBankState(bankName, { creditLimit: sanitizeDecimal(e.target.value) })}
                            placeholder="$ 0.00"
                            style={IMPERCEPTIBLE_INPUT_STYLE}
                            className="custom-input-surface w-full px-1 py-2.5 bg-transparent text-[22px] font-semibold text-[var(--mk-ink)] placeholder:text-gray-400/70 focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-gray-500">
                            ¿Cuánto de eso es deuda actual?
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={detail.currentDebt}
                            onChange={(e) => updateBankState(bankName, { currentDebt: sanitizeDecimal(e.target.value) })}
                            placeholder="$ 0.00"
                            style={IMPERCEPTIBLE_INPUT_STYLE}
                            className="custom-input-surface w-full px-1 py-2.5 bg-transparent text-[22px] font-semibold text-[var(--mk-ink)] placeholder:text-gray-400/70 focus:outline-none"
                          />
                        </div>
                      </>
                    ) : (
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                          <Landmark className="w-4 h-4 text-[#d62725]" />
                          ¿Cuánto dinero tienes disponible?
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={detail.available}
                          onChange={(e) => updateBankState(bankName, { available: sanitizeDecimal(e.target.value) })}
                          placeholder="$ 0.00"
                          style={IMPERCEPTIBLE_INPUT_STYLE}
                          className="custom-input-surface w-full px-1 py-2.5 bg-transparent text-[24px] font-semibold text-[var(--mk-ink)] placeholder:text-gray-400/70 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={goNext}
                    className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
                  >
                    Continuar
                  </button>
                  <button
                    type="button"
                    onClick={handleSkipFinance}
                    className="w-full py-2.5 text-[14px] font-medium text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
                  >
                    Llenar esta información más tarde
                  </button>
                </div>
              </motion.section>
            );
          })()}

          {/* ========================================================= */}
          {/* PANTALLA FINAL BANCOS: EFECTIVO                            */}
          {/* ========================================================= */}
          {currentStep === 'cash' && (
            <motion.section
              key="step-cash"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Tienes dinero en efectivo actual?
              </h1>

              <div className="my-auto rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] space-y-3">
                <div className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-white/[0.07] flex items-center justify-center text-[#d62725]">
                  <Banknote className="w-5 h-5" strokeWidth={1.9} />
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(sanitizeDecimal(e.target.value))}
                  placeholder="$ 0.00"
                  style={IMPERCEPTIBLE_INPUT_STYLE}
                  className="custom-input-surface w-full bg-transparent py-2 text-[32px] font-semibold text-[var(--mk-ink)] placeholder:text-gray-400/70 focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={goNext}
                  className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
                >
                  Continuar
                </button>
                <button
                  type="button"
                  onClick={handleSkipFinance}
                  className="w-full py-2.5 text-[14px] font-medium text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
                >
                  Llenar esta información más tarde
                </button>
              </div>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* PANTALLA DE META DE AHORRO                                 */}
          {/* ========================================================= */}
          {currentStep === 'goal' && (
            <motion.section
              key="step-goal"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-5"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                ¿Tienes alguna meta de ahorro en este momento?
              </h1>

              <div className="space-y-4 my-auto">
                {/* Sí / No */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { val: true, label: 'Sí' },
                    { val: false, label: 'No' },
                  ].map((opt) => {
                    const active = hasGoal === opt.val;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          triggerHaptic(15);
                          setHasGoal(opt.val);
                        }}
                        className={`py-4 rounded-2xl text-[15px] font-semibold transition-all active:scale-95 ${
                          active
                            ? 'bg-[#d62725] text-white shadow-[0_10px_24px_rgba(214,39,37,0.25)]'
                            : 'bg-white dark:bg-[#1C1C1E] text-[var(--mk-ink)] shadow-sm'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {hasGoal === true && (
                  <div className="space-y-3">
                    <LiquidSegmentedControl<'Personal' | 'Compartida'>
                      size="sm"
                      accentThumb={false}
                      className="onboarding-liquid-switch w-56 mx-auto"
                      value={goalScope}
                      onChange={(val) => {
                        triggerHaptic(12);
                        setGoalScope(val);
                      }}
                      options={[
                        { id: 'Personal', label: 'Personal' },
                        { id: 'Compartida', label: 'Compartida' },
                      ]}
                    />

                    <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-5 shadow-sm space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                          <Target className="w-3.5 h-3.5 text-[#d62725]" />
                          ¿Qué es?
                        </label>
                        <input
                          type="text"
                          value={goalConcept}
                          onChange={(e) => setGoalConcept(e.target.value)}
                          placeholder="Ej. Fondo de emergencia, Viaje..."
                          style={IMPERCEPTIBLE_INPUT_STYLE}
                          className="custom-input-surface w-full px-1 py-2 bg-transparent text-sm font-medium text-[var(--mk-ink)] placeholder:text-gray-400/70 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">
                          ¿Cuál es la meta total?
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={goalTarget}
                          onChange={(e) => setGoalTarget(sanitizeDecimal(e.target.value))}
                          placeholder="$ 0.00"
                          style={IMPERCEPTIBLE_INPUT_STYLE}
                          className="custom-input-surface w-full px-1 py-2 bg-transparent text-base font-semibold text-[var(--mk-ink)] placeholder:text-gray-400/70 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-500">
                          ¿Cuánto llevas ahorrado?
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={goalSaved}
                          onChange={(e) => setGoalSaved(sanitizeDecimal(e.target.value))}
                          placeholder="$ 0.00"
                          style={IMPERCEPTIBLE_INPUT_STYLE}
                          className="custom-input-surface w-full px-1 py-2 bg-transparent text-base font-semibold text-[var(--mk-ink)] placeholder:text-gray-400/70 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={goNext}
                  className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
                >
                  Continuar
                </button>
                <button
                  type="button"
                  onClick={handleSkipFinance}
                  className="w-full py-2.5 text-[14px] font-medium text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
                >
                  Llenar esta información más tarde
                </button>
              </div>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* FASE 4: COMIDAS                                            */}
          {/* ========================================================= */}
          {currentStep === 'meals' && (
            <motion.section
              key="step-meals"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-5"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight pt-1">
                Iniciemos tu recetario
              </h1>

              <div className="space-y-4 my-auto">
                {[
                  { title: 'Desayunos', list: breakfasts },
                  { title: 'Comidas', list: lunches },
                  { title: 'Cenas', list: dinners },
                ].map((row) => (
                  <div key={row.title} className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      {row.title}
                    </p>
                    <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                      {row.list.slice(0, 5).map((meal) => {
                        const selected = selectedMealIds.includes(meal.id);
                        return (
                          <button
                            key={meal.id}
                            type="button"
                            onClick={() => toggleMealSelection(meal.id)}
                            className={`w-28 shrink-0 rounded-2xl bg-white dark:bg-[#1C1C1E] overflow-hidden text-left transition-all active:scale-95 ${
                              selected
                                ? 'ring-2 ring-[#d62725]'
                                : 'shadow-[0_6px_18px_rgba(0,0,0,0.04)]'
                            }`}
                          >
                            <div className="h-16 w-full bg-neutral-200 dark:bg-white/[0.07] flex items-center justify-center overflow-hidden">
                              {meal.imageUrl ? (
                                <img
                                  src={meal.imageUrl}
                                  alt={meal.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Utensils className="w-5 h-5 text-gray-400" strokeWidth={1.6} />
                              )}
                            </div>
                            <p className="p-2 text-[11px] font-semibold truncate">{meal.name}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={goNext}
                  className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
                >
                  Guardar selección
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="w-full py-2.5 text-[14px] font-medium text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
                >
                  Omitir por ahora
                </button>
              </div>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* FASE 4: PASIONES                                           */}
          {/* ========================================================= */}
          {currentStep === 'passion' && (
            <motion.section
              key="step-passion"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22 }}
              className="flex-1 flex flex-col justify-between gap-6"
            >
              <div className="space-y-2 pt-1">
                <h1 className="text-[28px] leading-tight font-semibold tracking-tight">
                  ¿Hay algún proyecto que quieras impulsar?
                </h1>
                <p className="text-[14px] text-gray-500">
                  Nosotros te ayudaremos a darle seguimiento sin presión
                </p>
              </div>

              <div className="my-auto rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] space-y-3">
                <div className="w-10 h-10 rounded-full bg-[#F2F2F7] dark:bg-white/[0.07] flex items-center justify-center text-[#d62725]">
                  <Layers className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <input
                  type="text"
                  value={passionTitle}
                  onChange={(e) => setPassionTitle(e.target.value)}
                  placeholder="Ej. Aprender a pintar"
                  style={IMPERCEPTIBLE_INPUT_STYLE}
                  className="custom-input-surface w-full bg-transparent py-2 text-[20px] font-semibold text-[var(--mk-ink)] placeholder:text-gray-400 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full py-4 rounded-full bg-[#d62725] text-white font-semibold text-[16px] shadow-[0_12px_28px_rgba(214,39,37,0.28)] active:scale-[0.98] transition-all"
              >
                Continuar
              </button>
            </motion.section>
          )}

          {/* ========================================================= */}
          {/* CIERRE: PANTALLA DE CARGA CON LOGOTIPO HI! PALPITANDO       */}
          {/* ========================================================= */}
          {currentStep === 'loading' && (
            <motion.section
              key="step-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col items-center justify-center"
            >
              <motion.div
                animate={{
                  scale: [1, 1.14, 1, 1.08, 1],
                }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-24 h-24 rounded-3xl bg-white shadow-[0_16px_40px_rgba(214,39,37,0.18)] flex items-center justify-center p-4"
              >
                <Image
                  src="/logo-red.png"
                  alt="Hi!"
                  width={68}
                  height={68}
                  priority
                  className="w-full h-full object-contain"
                />
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
